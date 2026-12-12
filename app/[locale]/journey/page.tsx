import { GameHub } from "@/components/platform/game-hub";
import { GuestJourney } from "@/components/student/guest-journey";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/server/auth/guards";
import { personalFor } from "@/lib/server/profiles/personal";
import { HttpError } from "@/lib/server/security/http";
import type { Locale } from "@/types";

export default async function JourneyPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const route = `/${locale}/journey`;
  let user;
  try {
    user = await requireUser(await headers());
  } catch (error) {
    if (error instanceof HttpError && [401, 503].includes(error.status))
      return <GuestJourney locale={locale} />;
    throw error;
  }
  const personal = await personalFor(user.id);
  if (!personal.data)
    redirect(`/${locale}/student-profile?next=${encodeURIComponent(route)}`);
  return <GameHub locale={locale} showJourney />;
}
