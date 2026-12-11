import { GuestEmployerDemo } from "@/components/employer/guest-employer-demo";
import type { Locale } from "@/types";

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  return <GuestEmployerDemo locale={(await params).locale} />;
}
