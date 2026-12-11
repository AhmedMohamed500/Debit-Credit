import { words } from "./account-content-assurance";

const lessons = [
  ["journal-entry-masterclass/expenses-accruals", "insurance", words("Separate cash payment from expense recognition.", "افصل دفع النقدية عن إثبات المصروف.")],
  ["journal-entry-masterclass/fixed-assets-depreciation", "ppe", words("Start allocating cost when the equipment is available for use.", "ابدأ توزيع التكلفة عند جاهزية المعدات للاستخدام.")],
  ["customers-suppliers/customer-cycle", "customer", words("Trace the invoice and the receipt as separate events.", "تتبّع الفاتورة والتحصيل كحركتين منفصلتين.")],
  ["customers-suppliers/supplier-cycle", "supplier", words("Match the delivery and settle the supported balance.", "طابق الاستلام وسدّد الرصيد المؤيد.")],
  ["treasury-banking/cash-control", "petty-cash", words("Reconcile cash and receipts to the authorized float.", "طابق النقدية والإيصالات مع مبلغ العهدة المعتمد.")],
  ["journal-entry-masterclass/adjusting-entries", "accrued-service", words("Recognize completed work in its reporting period.", "أثبت العمل المكتمل في فترته المحاسبية.")],
] as const;

export const academyPracticeLessons = new Map<string, { cycle: string; introduction: ReturnType<typeof words> }>(
  lessons.map(([path, cycle, introduction]) => [path, { cycle, introduction }]),
);
