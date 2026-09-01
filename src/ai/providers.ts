import { getItem } from "@/src/lib/storage";
import { STORAGE_KEYS } from "@/src/constants/storageKeys";

export type AIProviderName = "gemini" | "anthropic" | "openai" | "xai";
export type ChatMessage = { role: "system" | "user" | "assistant" | "tool"; content: string; name?: string; toolCallId?: string; toolCalls?: ToolCall[] };
export type ToolCall = { id: string; name: string; arguments: Record<string, unknown> };
export type ProviderResponse = { text: string; toolCalls: ToolCall[] };
export type ProviderRequest = { messages: ChatMessage[]; tools: unknown[]; model?: string };

const keyByProvider: Record<AIProviderName, string> = { gemini: STORAGE_KEYS.AI_API_KEY_GEMINI, anthropic: STORAGE_KEYS.AI_API_KEY_ANTHROPIC, openai: STORAGE_KEYS.AI_API_KEY_OPENAI, xai: STORAGE_KEYS.AI_API_KEY_XAI };
const defaultModels: Record<AIProviderName, string> = { gemini: "gemini-3.7-flash", anthropic: "claude-sonnet-5", openai: "gpt-5.6-luna", xai: "grok-4.6" };

// ─── Provider-specific tool schema normalizers ───────────────────────────────
// Each AI provider expects a slightly different JSON schema dialect for function
// parameters. The canonical OmniFinance tool definitions (in tools.ts) use
// standard JSON Schema including `additionalProperties`. These normalizers
// strip or adapt fields that specific providers do not support.

/**
 * Strip `additionalProperties` recursively from a schema object.
 * Gemini's functionDeclarations endpoint rejects this keyword entirely.
 * xAI implicitly defaults it to false and can fail if it's explicitly provided.
 */
function stripAdditionalProperties(schema: any): any {
  if (!schema || typeof schema !== "object") return schema;
  if (Array.isArray(schema)) return schema.map(stripAdditionalProperties);
  const result: any = {};
  for (const key of Object.keys(schema)) {
    if (key === "additionalProperties") continue;
    result[key] = stripAdditionalProperties(schema[key]);
  }
  return result;
}

/**
 * Normalize a tool schema for the Gemini REST API (v1beta generateContent).
 * Gemini function declarations accept: type, properties, required, description, enum, items, nullable.
 * They do NOT accept: additionalProperties, default, $schema, $ref, oneOf, anyOf, allOf, not,
 * pattern, format, minLength, maxLength, minimum, maximum, minItems, maxItems, uniqueItems.
 */
function uppercaseTypes(schema: any): any {
  if (!schema || typeof schema !== "object") return schema;
  if (Array.isArray(schema)) return schema.map(uppercaseTypes);
  const result: any = {};
  for (const key of Object.keys(schema)) {
    if (key === "type" && typeof schema[key] === "string") {
      result[key] = schema[key].toUpperCase();
    } else {
      result[key] = uppercaseTypes(schema[key]);
    }
  }
  return result;
}

const GEMINI_UNSUPPORTED = new Set(["additionalProperties", "$schema", "$id", "$ref", "$defs", "definitions", "oneOf", "anyOf", "allOf", "not", "patternProperties", "dependencies", "dependentRequired", "dependentSchemas", "const", "uniqueItems"]);

function stripGeminiUnsupported(schema: any): any {
  if (!schema || typeof schema !== "object") return schema;
  if (Array.isArray(schema)) return schema.map(stripGeminiUnsupported);
  const result: any = {};
  for (const key of Object.keys(schema)) {
    if (GEMINI_UNSUPPORTED.has(key)) continue;
    result[key] = stripGeminiUnsupported(schema[key]);
  }
  return result;
}

function normalizeForGemini(tool: any): { name: string; description: string; parameters?: any } {
  const decl: any = { name: tool.name, description: tool.description || "" };
  if (tool.parameters) {
    decl.parameters = uppercaseTypes(stripGeminiUnsupported(tool.parameters));
  }
  return decl;
}

/**
 * Normalize a tool schema for the OpenAI Chat Completions API.
 * OpenAI tools use: { type: "function", function: { name, description, parameters, strict? } }
 * In non-strict mode, additionalProperties is optional.
 * We keep additionalProperties for correctness but do NOT enable strict mode,
 * which would require all properties to be in required.
 */
function normalizeForOpenAI(tool: any): any {
  return { type: "function", function: { name: tool.name, description: tool.description || "", parameters: tool.parameters } };
}

/**
 * Normalize a tool schema for xAI/Grok (OpenAI-compatible).
 * xAI implicitly enforces additionalProperties: false.
 * Explicitly passing it or "strict: true" can trigger schema validation errors.
 * We strip both to avoid issues.
 */
function normalizeForXAI(tool: any): any {
  return { type: "function", function: { name: tool.name, description: tool.description || "", parameters: stripAdditionalProperties(tool.parameters) } };
}

/**
 * Normalize a tool schema for the Anthropic Messages API.
 * Anthropic uses: { name, description, input_schema }
 * Anthropic supports standard JSON Schema in input_schema including additionalProperties.
 */
function normalizeForAnthropic(tool: any): any {
  return { name: tool.name, description: tool.description || "", input_schema: tool.parameters };
}

// ─── HTTP request helper ─────────────────────────────────────────────────────

async function request(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const body = await response.text();
    let parsed: any = null;
    try { parsed = body ? JSON.parse(body) : null; } catch { /* provider returned non-JSON */ }
    if (!response.ok) {
      console.error("[PROVIDER ERROR] url: " + url + " status: " + response.status);
      throw new Error(parsed?.error?.message || parsed?.message || "Provider request failed (" + response.status + ")");
    }
    return parsed;
  } catch (error: any) {
    if (error?.name === "AbortError" || error?.message?.includes("aborted") || error?.message?.includes("canceled")) {
      console.error("[FETCH TIMEOUT/CANCELED]", { url });
      throw new Error("The AI provider did not respond in time. Please try again.");
    }
    console.error("[FETCH ERROR] url: " + url + " error: " + String(error));
    throw error;
  } finally { clearTimeout(timer); }
}

// ─── OpenAI-compatible provider (OpenAI + xAI) ──────────────────────────────

function parseOpenAI(data: any): ProviderResponse {
  const message = data?.choices?.[0]?.message ?? {};
  return {
    text: message.content || "",
    toolCalls: (message.tool_calls || []).map((call: any) => ({
      id: call.id || call.function.name,
      name: call.function.name,
      arguments: JSON.parse(call.function.arguments || "{}")
    }))
  };
}

async function openAICompatible(provider: "openai" | "xai", input: ProviderRequest, key: string): Promise<ProviderResponse> {
  const base = provider === "openai" ? "https://api.openai.com/v1/chat/completions" : "https://api.x.ai/v1/chat/completions";

  // Format messages with proper tool call serialization
  const formattedMessages = input.messages.map((item) => {
    if (item.role === "tool") {
      return { role: "tool", content: item.content, tool_call_id: item.toolCallId || item.name || "call_default" };
    }
    if (item.role === "assistant" && item.toolCalls && item.toolCalls.length > 0) {
      return {
        role: "assistant",
        content: item.content || null,
        tool_calls: item.toolCalls.map((call) => ({
          id: call.id,
          type: "function",
          function: { name: call.name, arguments: JSON.stringify(call.arguments || {}) }
        }))
      };
    }
    return { role: item.role, content: item.content };
  });

  // Use provider-specific tool normalization
  const normalizedTools = input.tools.map((tool) =>
    provider === "xai" ? normalizeForXAI(tool) : normalizeForOpenAI(tool)
  );

  const data = await request(base, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({
      model: input.model || defaultModels[provider],
      messages: formattedMessages,
      tools: normalizedTools,
      tool_choice: "auto",
      temperature: 0.2
    })
  });
  return parseOpenAI(data);
}

// ─── Anthropic provider ──────────────────────────────────────────────────────

async function anthropic(input: ProviderRequest, key: string): Promise<ProviderResponse> {
  const system = input.messages.find((item) => item.role === "system")?.content;
  const messages = input.messages.filter((item) => item.role !== "system").map((item) => {
    if (item.role === "tool") {
      return { role: "user", content: [{ type: "tool_result", tool_use_id: item.toolCallId || "tool_default", content: item.content }] };
    }
    if (item.role === "assistant" && item.toolCalls && item.toolCalls.length > 0) {
      const content: any[] = [];
      if (item.content) content.push({ type: "text", text: item.content });
      content.push(...item.toolCalls.map((call) => ({
        type: "tool_use",
        id: call.id,
        name: call.name,
        input: call.arguments || {}
      })));
      return { role: "assistant", content };
    }
    return { role: item.role, content: item.content };
  });
  // Merge consecutive user messages (from multiple tool results) into single turns
  const mergedMessages: typeof messages = [];
  for (const entry of messages) {
    const prev = mergedMessages[mergedMessages.length - 1];
    if (prev && prev.role === "user" && entry.role === "user" && Array.isArray(prev.content) && Array.isArray(entry.content)) {
      (prev.content as any[]).push(...(entry.content as any[]));
    } else {
      mergedMessages.push(entry);
    }
  }

  const data = await request("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: input.model || defaultModels.anthropic,
      max_tokens: 1200,
      system,
      messages: mergedMessages,
      tools: input.tools.map((tool) => normalizeForAnthropic(tool))
    })
  });

  return {
    text: (data?.content || []).filter((part: any) => part.type === "text").map((part: any) => part.text).join(""),
    toolCalls: (data?.content || []).filter((part: any) => part.type === "tool_use").map((part: any) => ({
      id: part.id,
      name: part.name,
      arguments: part.input || {}
    }))
  };
}

// ─── Gemini provider ─────────────────────────────────────────────────────────

async function gemini(input: ProviderRequest, key: string): Promise<ProviderResponse> {
  const system = input.messages.find((item) => item.role === "system")?.content;
  const contents = input.messages.filter((item) => item.role !== "system").map((item) => {
    if (item.role === "tool") {
      let responseObj: any = { content: item.content };
      try { 
        const parsed = JSON.parse(item.content); 
        if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
          responseObj = parsed;
        } else {
          responseObj = { result: parsed };
        }
      } catch { /* text fallback */ }
      return { role: "user", parts: [{ functionResponse: { name: item.name || "tool", response: responseObj } }] };
    }
    if (item.role === "assistant") {
      if (item.toolCalls && item.toolCalls.length > 0) {
        const parts: any[] = [];
        if (item.content) parts.push({ text: item.content });
        parts.push(...item.toolCalls.map((call) => ({
          functionCall: { name: call.name, args: call.arguments || {} }
        })));
        return { role: "model", parts };
      }
      return { role: "model", parts: [{ text: item.content }] };
    }
    return { role: "user", parts: [{ text: item.content }] };
  });

  // Merge consecutive user messages (multiple tool results) into single turns
  const mergedContents: Array<{ role: string; parts: any[] }> = [];
  for (const entry of contents) {
    const prev = mergedContents[mergedContents.length - 1];
    if (prev && prev.role === "user" && entry.role === "user") {
      prev.parts.push(...(entry.parts as any[]));
    } else {
      mergedContents.push({ role: entry.role, parts: [...entry.parts] });
    }
  }

  // Normalize tools for Gemini: strip additionalProperties from all declarations
  const functionDeclarations = input.tools.map((tool) => normalizeForGemini(tool));

  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + (input.model || defaultModels.gemini) + ":generateContent";
  const data = await request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents: mergedContents,
      tools: [{ functionDeclarations }]
    })
  });

  const parts = data?.candidates?.[0]?.content?.parts || [];
  return {
    text: parts.filter((part: any) => part.text).map((part: any) => part.text).join(""),
    toolCalls: parts.filter((part: any) => part.functionCall).map((part: any, index: number) => ({
      id: "gemini-" + index,
      name: part.functionCall.name,
      arguments: part.functionCall.args || {}
    }))
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function getProvider(name: AIProviderName) {
  const key = await getItem(keyByProvider[name]) || (name === "gemini" ? await getItem(STORAGE_KEYS.API_KEY) : null);
  if (!key) throw new Error("No API key configured for " + name + ". Add one in AI settings.");
  return { name, key };
}

export async function sendToProvider(name: AIProviderName, input: ProviderRequest) {
  const configured = await getProvider(name);
  if (name === "gemini") return gemini(input, configured.key);
  if (name === "anthropic") return anthropic(input, configured.key);
  return openAICompatible(name, input, configured.key);
}
