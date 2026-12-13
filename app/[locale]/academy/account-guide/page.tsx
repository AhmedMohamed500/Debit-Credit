import { redirect } from "next/navigation";
import type { Locale } from "@/types";
import { activityLocation } from "@/lib/platform/student-navigation";
export default async function Page({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale } = await params;
  const search = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["account", "document", "return"]) {
    const value = search[key];
    if (typeof value === "string") query.set(key, value);
  }
  redirect(activityLocation(`/${locale}/account-guide`, query, locale));
}
