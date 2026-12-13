import { PlatformNav } from "@/components/platform/platform-nav";
import type { Locale } from "@/types";

export function SiteHeader({ locale }: { locale: Locale }) {
  return <PlatformNav locale={locale} />;
}
