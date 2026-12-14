import { caseEvent } from "./lifecycle-cases";
import { words } from "./account-content-assurance";
import { gradeWorkbench, ledgerImpact, type Line } from "./workbench";

export const supplierOpening: Line[] = [
  { code: "1110", side: "debit", amount: 20000 },
  { code: "3100", side: "credit", amount: 20000 },
];

export const supplierTransactions = [
  caseEvent("credit-purchase", ["1200", "2100"], "inventory",
    ["Buy inventory on credit", "اشترِ بضاعة بالأجل"],
    ["The company receives and controls resale goods for EGP 15,000, payable later.",
      "الشركة استلمت بضاعة للبيع بقيمة ١٥٬٠٠٠ جنيه وانتقلت لها السيطرة. الدفع للمورد لاحقًا."],
    ["Purchase order PO-101, goods receipt GRN-101 and supplier invoice INV-101 agree on EGP 15,000.",
      "أمر الشراء PO-101 وإذن الاستلام GRN-101 وفاتورة المورد INV-101 متطابقة بقيمة ١٥٬٠٠٠ جنيه."],
    ["Inventory increases on the debit side. The unpaid balance increases Trade Payables on the credit side.",
      "المخزون يزيد في المدين. والمبلغ اللي لسه ما اتدفعش يزيد التزام المورد في الدائن."],
    [["1200", 15000, "2100"]]),
  caseEvent("bank-payment", ["2100", "1110"], "financial",
    ["Pay the supplier from the bank", "سدّد للمورد من البنك"],
    ["The bank transfers EGP 5,000 against the balance already booked on invoice INV-101.",
      "البنك حوّل ٥٬٠٠٠ جنيه من رصيد فاتورة INV-101 المثبتة في الدفاتر."],
    ["Bank debit advice BN-505 and the supplier’s remittance confirmation identify invoice INV-101.",
      "إشعار الخصم BN-505 وتأكيد المورد يربطوا التحويل بفاتورة INV-101."],
    ["Debit Trade Payables to settle part of the liability. Credit Bank for the cash outflow.",
      "الموردون مدين لتخفيض جزء من الالتزام، والبنك دائن بالمبلغ اللي خرج."],
    [["2100", 5000, "1110"]]),
  caseEvent("purchase-return", ["2100", "1200"], "inventory",
    ["Return goods to the supplier", "رُد بضاعة للمورد"],
    ["Goods costing EGP 3,000 are still in stock. The supplier accepts the return and offsets it against the outstanding invoice.",
      "بضاعة تكلفتها ٣٬٠٠٠ جنيه لسه في المخزون. المورد قبل المرتجع وخصم قيمته من الرصيد المستحق."],
    ["Return dispatch note RT-301 and supplier credit note CN-301 confirm the quantity, original cost and offset.",
      "إذن خروج المرتجع RT-301 وإشعار المورد الدائن CN-301 يؤكدوا الكمية والتكلفة الأصلية وخصمها من الالتزام."],
    ["Debit Trade Payables to reduce what is owed. Credit Inventory at the returned goods’ carrying amount.",
      "الموردون مدين لتخفيض المبلغ المستحق، والمخزون دائن بالقيمة الدفترية للبضاعة المرتجعة."],
    [["2100", 3000, "1200"]]),
] as const;

export const supplierVariation = caseEvent("advance-before-delivery", ["1131", "1110"], "framework",
  ["Pay an advance before delivery", "ادفع مقدمًا قبل الاستلام"],
  ["Under a separate contract the company advances EGP 4,000 by bank. The goods have not arrived, control has not transferred and the payment is a recoverable supplier advance applied to future delivery.",
    "بعقد منفصل الشركة حوّلت ٤٬٠٠٠ جنيه مقدمًا. البضاعة ماوصلتش والسيطرة لسه ما انتقلتش. الدفعة سلفة مورد قابلة للاسترداد وتتسوى مع الاستلام."],
  ["Review the signed advance clause and the bank transfer. There is no goods receipt.",
    "راجع بند الدفعة المقدمة في العقد وإشعار التحويل. مفيش إذن استلام."],
  ["Debit the supplier advance until delivery, and credit Bank. There is no inventory receipt or trade payable to settle yet.",
    "أثبت الدفعة المقدمة للمورد في المدين لحد الاستلام، والبنك في الدائن. مفيش مخزون مستلم أو رصيد مورد واجب التسوية."],
  [["1131", 4000, "1110"]]);

export const supplierTip = words(
  "Paying a supplier settles a liability already recorded. It does not create a new expense. The example assumes perpetual inventory, no taxes or discounts, and available bank funds.",
  "سداد المورد بيسوّي التزام سبق إثباته. مش مصروف جديد. الحالة بتفترض الجرد المستمر، ومن غير ضرائب أو خصومات، ورصيد متاح في البنك.",
);

export function supplierProjection(postedCount: number) {
  return ledgerImpact(supplierOpening, supplierTransactions.slice(0, postedCount).flatMap((item) => item.entries));
}

export function submitSupplierTransaction(postedCount: number, index: number, answer: Line[]) {
  const transaction = supplierTransactions[index];
  if (!transaction || index !== postedCount) return { postedCount, result: "order" as const };
  const result = gradeWorkbench(transaction, "post", answer);
  return { postedCount: result === "correct" ? postedCount + 1 : postedCount, result };
}
