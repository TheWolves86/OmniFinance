import { db } from "../db";
import { getAccountById, updateBalance } from "../db/repository/account";
import { getBillById, setBillPaid } from "../db/repository/bills";
import { createTransaction } from "../db/repository/transaction";
import { refreshScheduledFinancialNotifications } from "./notificationScheduler";

export async function payBill(billId: string, accountId: string, categoryId: string) {
  try {
    if (!billId || !accountId || !categoryId) throw new Error("Bill payment details are incomplete");

    await db.withExclusiveTransactionAsync(async () => {
      const bill = await getBillById(billId);
      if (!bill) throw new Error("Bill not found");
      if (Boolean(bill.isPaid)) throw new Error("Bill has already been paid");

      const account = await getAccountById(accountId);
      if (!account) throw new Error("Account not found");

      const changed = await setBillPaid(billId, Date.now());
      if (!changed) throw new Error("Bill has already been paid");

      await createTransaction({
        title: `Bill: ${bill.title}`,
        amount: bill.amount,
        type: "expense",
        categoryId,
        accountId,
        note: `Payment for ${bill.title}`,
        transactionDate: Date.now(),
      });
      await updateBalance(account.id, account.balance - bill.amount);

      // Clear any unread in-app notifications for this specific bill
      await db.runAsync(`UPDATE app_notifications SET is_read = 1 WHERE category = 'bills' AND action_params LIKE ?`, `%${billId}%`);
    });

    // Re-build the native push notification schedule now that this bill is paid
    await refreshScheduledFinancialNotifications();
  } catch (error) {
    console.error("Error paying bill: " + String(error));
    throw error;
  }
}
