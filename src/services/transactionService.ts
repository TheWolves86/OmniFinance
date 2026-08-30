import { db } from "../db";
import { createTransaction, getTransactionById, updateTransaction, deleteTransaction, type TransactionInput } from "../db/repository/transaction";
import { getAccountById, updateBalance } from "../db/repository/account";

export type AddTransactionData = TransactionInput;
const balanceAfter = (balance:number, type:string, amount:number) => balance + (type === "income" ? amount : -amount);
const reverseBalance = (balance:number, type:string, amount:number) => balance + (type === "income" ? -amount : amount);

export async function addTransactionInTransaction(data:AddTransactionData) {
  try {
    const account = await getAccountById(data.accountId);
    if (!account) throw new Error("Account not found");
    if (!Number.isFinite(data.amount) || data.amount <= 0) throw new Error("Amount must be greater than zero");
    if (data.type !== "income" && data.type !== "expense") throw new Error("Invalid transaction type");
    await createTransaction(data);
    await updateBalance(account.id, balanceAfter(account.balance, data.type, data.amount));
  } catch (error) {
    console.error("Error in addTransactionInTransaction: " + String(error));
    throw error;
  }
}
export async function addTransaction(data:AddTransactionData) {
  try {
    await db.withExclusiveTransactionAsync(async () => {
      await addTransactionInTransaction(data);
    });
  } catch (error) {
    throw new Error(`Unable to add transaction: ${String(error)}`);
  }
}
export async function deleteTransactionService(transactionId:string) {
  try {
    await db.withExclusiveTransactionAsync(async () => {
      const transaction = await getTransactionById(transactionId);
      if (!transaction) throw new Error("Transaction not found");
      const account = await getAccountById(transaction.accountId);
      if (!account) throw new Error("Account not found");
      await deleteTransaction(transactionId);
      await updateBalance(account.id, reverseBalance(account.balance, transaction.type, transaction.amount));
    });
  } catch (error) {
    throw new Error(`Unable to delete transaction: ${String(error)}`);
  }
}
export async function editTransactionService(transactionId:string,data:AddTransactionData) {
  try {
    await db.withExclusiveTransactionAsync(async () => {
      const oldTransaction = await getTransactionById(transactionId);
      if (!oldTransaction) throw new Error("Transaction not found");
      const oldAccount = await getAccountById(oldTransaction.accountId);
      if (!oldAccount) throw new Error("Old account not found");
      const newAccount = await getAccountById(data.accountId);
      if (!newAccount) throw new Error("New account not found");
      await updateTransaction(transactionId, data);
      if (oldAccount.id === newAccount.id) {
        const restored = reverseBalance(oldAccount.balance, oldTransaction.type, oldTransaction.amount);
        await updateBalance(oldAccount.id, balanceAfter(restored, data.type, data.amount));
      } else {
        await updateBalance(oldAccount.id, reverseBalance(oldAccount.balance, oldTransaction.type, oldTransaction.amount));
        await updateBalance(newAccount.id, balanceAfter(newAccount.balance, data.type, data.amount));
      }
    });
  } catch (error) {
    throw new Error(`Unable to edit transaction: ${String(error)}`);
  }
}