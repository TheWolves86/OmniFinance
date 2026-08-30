## JULES REVIEW REPORT
Date: 2026-08-30
Project: OmniFinance
Files Reviewed: 15

---

### 🔴 CRITICAL SECURITY ISSUES (0)
None found this session. Verified `gemini.tsx` and `storage.ts` using `expo-secure-store` for the Gemini API key instead of plaintext `AsyncStorage`. No HTTP requests or raw `console.log` leaks found in recent modifications.

---

### 🟠 BUGS & ERROR HANDLING (9)
File: src/services/resetService.ts
Line: 13, 44
Issue: Unhandled promise rejections missing `try/catch` in async functions `resetFinancialData()` and `resetEverything()`.
Why it's dangerous: Async functions interacting with local database missing try-catch can throw unhandled exceptions crashing the application state or leaking promises.
Fix:
```typescript
<<<<<<< SEARCH
export async function resetFinancialData() {
  await db.withExclusiveTransactionAsync(async () => {
=======
export async function resetFinancialData() {
  try {
    await db.withExclusiveTransactionAsync(async () => {
>>>>>>> REPLACE
```

File: src/services/transactionService.ts
Line: 9
Issue: Unhandled promise rejection missing `try/catch` in async function `addTransactionInTransaction()`.
Why it's dangerous: Async functions interacting with local database missing try-catch can throw unhandled exceptions crashing the application state or leaking promises.
Fix:
```typescript
<<<<<<< SEARCH
export async function addTransactionInTransaction(data:AddTransactionData) {
  const account = await getAccountById(data.accountId);
=======
export async function addTransactionInTransaction(data:AddTransactionData) {
  try {
    const account = await getAccountById(data.accountId);
>>>>>>> REPLACE
```

File: src/services/notificationService.ts
Line: 8, 14, 23
Issue: Unhandled promise rejections missing `try/catch` in async functions `configureNotifications()`, `requestNotificationPermission()`, and `publishNotification()`.
Why it's dangerous: Async functions missing try-catch can throw unhandled exceptions crashing the application state or leaking promises.
Fix:
```typescript
<<<<<<< SEARCH
export async function configureNotifications() {
  if (configured) return;
=======
export async function configureNotifications() {
  try {
    if (configured) return;
>>>>>>> REPLACE
```

File: src/services/goalService.ts
Line: 5
Issue: Unhandled promise rejection missing `try/catch` in async function `createGoalService()`.
Why it's dangerous: Async functions missing try-catch can throw unhandled exceptions crashing the application state or leaking promises.
Fix:
```typescript
<<<<<<< SEARCH
export async function createGoalService(data:CreateGoalData){return createGoal(data);}
=======
export async function createGoalService(data:CreateGoalData){try{return await createGoal(data);}catch(error){throw new Error(`Unable to create goal: ${String(error)}`);}}
>>>>>>> REPLACE
```

File: src/services/billService.ts
Line: 7
Issue: Unhandled promise rejection missing `try/catch` in async function `payBill()`.
Why it's dangerous: Async functions interacting with local database missing try-catch can throw unhandled exceptions crashing the application state or leaking promises.
Fix:
```typescript
<<<<<<< SEARCH
export async function payBill(billId: string, accountId: string, categoryId: string) {
  if (!billId || !accountId || !categoryId) throw new Error("Bill payment details are incomplete");
=======
export async function payBill(billId: string, accountId: string, categoryId: string) {
  try {
    if (!billId || !accountId || !categoryId) throw new Error("Bill payment details are incomplete");
>>>>>>> REPLACE
```

File: src/services/detectedTransactionService.ts
Line: 12, 20, 52, 53
Issue: Unhandled promise rejections missing `try/catch` in async functions `ingestDetectedTransaction()`, `approveDetectedTransaction()`, `setDetectedStatus()`, and `editDetectedTransaction()`.
Why it's dangerous: Async functions interacting with local database missing try-catch can throw unhandled exceptions crashing the application state or leaking promises.
Fix:
```typescript
<<<<<<< SEARCH
export async function setDetectedStatus(id: string, status: "paused" | "deleted" | "pending") { await updateDetectedTransaction(id, { status }); emitTransactionChanged(); }
=======
export async function setDetectedStatus(id: string, status: "paused" | "deleted" | "pending") {
  try {
    await updateDetectedTransaction(id, { status });
    emitTransactionChanged();
  } catch (error) {
    console.error("Error setting detected status: " + String(error));
    throw error;
  }
}
>>>>>>> REPLACE
```

File: src/services/recurringService.ts
Line: 68
Issue: Unsafe error logging with `console.error(..., error)` which passes raw error object.
Why it's dangerous: Logging raw error objects can accidentally leak sensitive internal state or credentials, and also violates the codebase formatting standards.
Fix:
```typescript
<<<<<<< SEARCH
    console.error("Failed to process recurring transactions:", error);
=======
    console.error("Failed to process recurring transactions: " + String(error));
>>>>>>> REPLACE
```

File: src/ai/providers.ts
Line: 126
Issue: Unsafe error logging with `console.error(..., error)` which passes raw error object.
Why it's dangerous: Logging raw error objects can accidentally leak sensitive internal state or credentials, and also violates the codebase formatting standards.
Fix:
```typescript
<<<<<<< SEARCH
    console.error("[FETCH ERROR]", { url, error });
=======
    console.error("[FETCH ERROR] URL: " + url + " Error: " + String(error));
>>>>>>> REPLACE
```

File: src/ai/coachService.ts
Line: 43
Issue: Unsafe error logging with `console.error(..., error)` which passes raw error object.
Why it's dangerous: Logging raw error objects can accidentally leak sensitive internal state or credentials, and also violates the codebase formatting standards.
Fix:
```typescript
<<<<<<< SEARCH
        console.error("[AI TOOL ERROR]", { tool: call.name, arguments: call.arguments, error: toolError });
=======
        console.error("[AI TOOL ERROR] Tool: " + call.name + " Error: " + String(toolError));
>>>>>>> REPLACE
```

---

### 🟡 PERFORMANCE ISSUES (0)
None found this session. Verified that recently modified files use `FlatList` optimally and database queries leverage atomic `withExclusiveTransactionAsync`.

---

### 🔵 CODE QUALITY (0)
None found this session. Code follows formatting, typing, and standard naming conventions.

---

### ✅ FIXES APPLIED
- Added missing `try/catch` block for unhandled promises in `src/services/resetService.ts`
- Added missing `try/catch` block for unhandled promises in `src/services/transactionService.ts`
- Added missing `try/catch` block for unhandled promises in `src/services/notificationService.ts`
- Added missing `try/catch` block for unhandled promises in `src/services/goalService.ts`
- Added missing `try/catch` block for unhandled promises in `src/services/billService.ts`
- Added missing `try/catch` block for unhandled promises in `src/services/detectedTransactionService.ts`
- Fixed raw `console.error` logs in `src/services/recurringService.ts`
- Fixed raw `console.error` logs in `src/ai/providers.ts`
- Fixed raw `console.error` logs in `src/ai/coachService.ts`

---

### 📋 WHAT TO WATCH NEXT SESSION
- Monitor for any other unhandled promises across newly created `src/services/*` functions.
- Continue checking `.tsx` UI components to ensure we're strictly rendering `String(error)` and not exposing raw error structures in alerts or console logs.
- Watch `detectedTransactionService.ts` for AI inference payload sizing and caching as features grow.