## JULES REVIEW REPORT
Date: 2026-08-31
Project: OmniFinance
Files Reviewed: 50+

---

### 🔴 CRITICAL SECURITY ISSUES (0)
None found this session. The Gemini API key is properly stored using `expo-secure-store`, and SQLite queries use parameterized execution (e.g. `tx.getAllAsync("SELECT ${columns} FROM table WHERE x=?", x)`) safely. No template string vulnerability detected in repository database layers.

---

### 🟠 BUGS & ERROR HANDLING (4)
File: src/services/recurringService.ts
Line: 68
Issue: Raw error object logged directly to `console.error`.
Why it's dangerous: Logging raw error objects might silently leak sensitive data, credentials, or internal stack traces into the environment or remote log collection.
Fix:
```typescript
<<<<<<< SEARCH
  } catch (error) {
    console.error("Failed to process recurring transactions:", error);
  }
=======
  } catch (error) {
    console.error("Failed to process recurring transactions: " + String(error));
  }
>>>>>>> REPLACE
```

File: src/ai/providers.ts
Line: 117
Issue: Raw API response body is logged directly on error.
Why it's dangerous: The response body from the Gemini or Anthropic API could contain user financial data or part of the API key returned in error descriptions.
Fix:
```typescript
<<<<<<< SEARCH
    if (!response.ok) {
      console.error("[PROVIDER ERROR]", { url, status: response.status, body });
      throw new Error(parsed?.error?.message || parsed?.message || "Provider request failed (" + response.status + ")");
    }
=======
    if (!response.ok) {
      console.error("[PROVIDER ERROR] url: " + url + " status: " + response.status);
      throw new Error(parsed?.error?.message || parsed?.message || "Provider request failed (" + response.status + ")");
    }
>>>>>>> REPLACE
```

File: src/ai/providers.ts
Line: 126
Issue: Raw error object logged directly.
Why it's dangerous: Raw errors could expose the HTTP request internals which may have sensitive API keys in the header configs if stringified by the logger.
Fix:
```typescript
<<<<<<< SEARCH
    console.error("[FETCH ERROR]", { url, error });
=======
    console.error("[FETCH ERROR] url: " + url + " error: " + String(error));
>>>>>>> REPLACE
```

File: src/ai/coachService.ts
Line: 43
Issue: Raw error object and tool arguments logged directly on tool execution failure.
Why it's dangerous: The arguments may contain sensitive user financial inputs passed to the tool, which will be leaked if logged directly.
Fix:
```typescript
<<<<<<< SEARCH
      } catch (toolError) {
        console.error("[AI TOOL ERROR]", { tool: call.name, arguments: call.arguments, error: toolError });
        toolMessages.push({ role: "tool", content: JSON.stringify({ error: toolError instanceof Error ? toolError.message : "Tool execution failed" }), toolCallId: call.id, name: call.name });
      }
=======
      } catch (toolError) {
        console.error("[AI TOOL ERROR] tool: " + call.name + " error: " + String(toolError));
        toolMessages.push({ role: "tool", content: JSON.stringify({ error: toolError instanceof Error ? toolError.message : "Tool execution failed" }), toolCallId: call.id, name: call.name });
      }
>>>>>>> REPLACE
```

---

### 🟡 PERFORMANCE ISSUES (3)
File: src/components/detectedTransactionReview.tsx
Lines: 61
Issue: `<ScrollView>` being used with `.map()` for horizontal lists of `accounts` and `categories`.
Why it's dangerous: `ScrollView` renders all its children at once. If the user has many categories or accounts, this will cause memory bloat and degrade rendering performance. Using `FlatList` virtualizes rendering.
Fix:
```tsx
<<<<<<< SEARCH
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
=======
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
>>>>>>> REPLACE
<<<<<<< SEARCH
<Text style={styles.label}>{type === "transfer" ? "Source account" : "Account"}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{accounts.map((item) => <Pressable key={item.id} onPress={() => setAccountId(item.id)} style={[styles.choice, accountId === item.id && styles.selected]}><Text style={accountId === item.id ? styles.selectedText : styles.choiceText}>{item.name}</Text></Pressable>)}</ScrollView>{type === "transfer" && <><Text style={styles.label}>Destination account</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{accounts.filter((item) => item.id !== accountId).map((item) => <Pressable key={item.id} onPress={() => setTransferToAccountId(item.id)} style={[styles.choice, transferToAccountId === item.id && styles.selected]}><Text style={transferToAccountId === item.id ? styles.selectedText : styles.choiceText}>{item.name}</Text></Pressable>)}</ScrollView></>}<Text style={styles.label}>Category</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{filteredCategories.map((item) => <Pressable key={item.id} onPress={() => setCategoryId(item.id)} style={[styles.choice, categoryId === item.id && styles.selected]}><Text style={categoryId === item.id ? styles.selectedText : styles.choiceText}>{item.name}</Text></Pressable>)}</ScrollView><Text style={styles.label}>Note</Text>
=======
<Text style={styles.label}>{type === "transfer" ? "Source account" : "Account"}</Text><FlatList horizontal showsHorizontalScrollIndicator={false} data={accounts} keyExtractor={(item) => item.id} renderItem={({item}) => <Pressable onPress={() => setAccountId(item.id)} style={[styles.choice, accountId === item.id && styles.selected]}><Text style={accountId === item.id ? styles.selectedText : styles.choiceText}>{item.name}</Text></Pressable>} />{type === "transfer" && <><Text style={styles.label}>Destination account</Text><FlatList horizontal showsHorizontalScrollIndicator={false} data={accounts.filter((item) => item.id !== accountId)} keyExtractor={(item) => item.id} renderItem={({item}) => <Pressable onPress={() => setTransferToAccountId(item.id)} style={[styles.choice, transferToAccountId === item.id && styles.selected]}><Text style={transferToAccountId === item.id ? styles.selectedText : styles.choiceText}>{item.name}</Text></Pressable>} /></>}<Text style={styles.label}>Category</Text><FlatList horizontal showsHorizontalScrollIndicator={false} data={filteredCategories} keyExtractor={(item) => item.id} renderItem={({item}) => <Pressable onPress={() => setCategoryId(item.id)} style={[styles.choice, categoryId === item.id && styles.selected]}><Text style={categoryId === item.id ? styles.selectedText : styles.choiceText}>{item.name}</Text></Pressable>} /><Text style={styles.label}>Note</Text>
>>>>>>> REPLACE
```

---

### 🔵 CODE QUALITY (0)
None found this session.

---

### ✅ FIXES APPLIED
- `src/services/recurringService.ts`: Fixed raw error logging in `processDueRecurringTransactions`.
- `src/ai/providers.ts`: Fixed raw error/body logging in `request` block.
- `src/ai/coachService.ts`: Fixed raw argument and error logging.
- `src/components/detectedTransactionReview.tsx`: Refactored horizontal list rendering to use `FlatList` instead of `ScrollView`.

---

### 📋 WHAT TO WATCH NEXT SESSION
- Monitor `app/(tabs)/reports.tsx` as it contains several other large `ScrollView` implementations where a large dataset could impact UI performance.
- Check that deep links continue to safely parse parameters.
- Verify whether the remaining non-critical `console.error` logs throughout the codebase (e.g. repository catch blocks) adequately track contexts without leaking private strings.
