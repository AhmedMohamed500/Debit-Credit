import { cityAccount } from "@/lib/account-city";

const aliases: Record<string, string> = {
  cash: "1100", bank: "1110", "accounts-receivable": "1120", "accounts-payable": "2100",
  equipment: "1300", "office-expense": "5120", capital: "3100", revenue: "4100",
  "supplier-invoice": "2100", "customer-receipt": "1110",
};

export type OpenView = { code: string; stage: number; transaction: number | null; focused: boolean; returnTo: string | null };
export function getAccountView(query: Record<string, string | string[] | undefined>): OpenView {
  const one = (key: string) => typeof query[key] === "string" ? query[key] : undefined;
  const requested = one("account");
  const code = requested ? aliases[requested.toLowerCase()] ?? requested : (one("document") === "office-expense" ? "1100" : aliases[one("document") ?? ""]) ?? "2100";
  const transaction = Number(one("case") ?? 0) - 1;
  const selectedCode = cityAccount(code)?.code ?? "2100";
  const stage = Number(one("focus") ?? (selectedCode === "2100" ? 3 : 1)) - 1;
  return {
    code: selectedCode,
    stage: Number.isInteger(stage) && stage >= 0 && stage < 6 ? stage : 2,
    transaction: Number.isInteger(transaction) && transaction >= 0 && transaction <= 2 ? transaction : null,
    focused: one("view") === "simulation", returnTo: one("return") ?? null,
  };
}
