// Projection only. It never writes learning or employer records.
export type ShareLocale = "ar" | "en";
export type ShareText = Record<ShareLocale, string>;
export type AchievementCard = {
  kind: "mission" | "building" | "skill" | "season";
  title: ShareText;
  authority: "account-training" | "local-practice";
  detail?: ShareText;
  earned?: number;
  total?: number;
  sprite?: { col: number; row: number };
  stageFrame?: number;
};
export const publicLanding =
  "https://debit-credit-accounting-reality.vercel.app";
export function shareLandingUrl(locale: ShareLocale) {
  return `${publicLanding}/landing/${locale}/?utm_source=achievement&utm_medium=social&utm_campaign=build-your-company`;
}
export function sharePercent(achievement: AchievementCard) {
  const { earned, total } = achievement;
  if (
    !Number.isSafeInteger(earned) ||
    !Number.isSafeInteger(total) ||
    total! <= 0 ||
    earned! < 0 ||
    earned! > total!
  )
    return null;
  return Math.round((100 * earned!) / total!);
}
export function safeDisplayName(value: string) {
  return Array.from(
    value
      .replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "")
      .trim(),
  )
    .slice(0, 48)
    .join("");
}
export function shareCaption(
  achievement: AchievementCard,
  locale: ShareLocale,
) {
  const percent = sharePercent(achievement);
  const badge =
    locale === "ar"
      ? achievement.authority === "local-practice"
        ? "تدريب محلي"
        : "إنجاز تدريبي"
      : achievement.authority === "local-practice"
        ? "Local practice"
        : "Training achievement";
  return locale === "ar"
    ? `كل مهمة تبني مستقبلي! ${badge}: ${achievement.title.ar}${percent === null ? "" : ` — ${percent}%`}. انضم لرحلتي على Debit & Credit by Money Coder.\n${shareLandingUrl(locale)}`
    : `Every mission builds my future! ${badge}: ${achievement.title.en}${percent === null ? "" : ` — ${percent}%`}. Start your journey with Debit & Credit by Money Coder.\n${shareLandingUrl(locale)}`;
}
