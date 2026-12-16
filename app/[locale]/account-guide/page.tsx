import { AccountCity } from "@/components/academy/account-city";
import { AccountCityGaming } from "@/components/academy/account-city-gaming";
import { getAccountView } from "@/lib/accounting/account-city-navigation";
import type { Locale } from "@/types";

export default async function Page({ params, searchParams }: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  return query.view === "city" ? <AccountCity locale={locale} /> : <AccountCityGaming locale={locale} initial={getAccountView(query)} />;
}
