import { safeNext } from "@/lib/auth/safe-next";
import type { Locale } from "@/types";

export const primarySections = [
  { id: "journey", path: "/journey", label: { ar: "شركتي", en: "My company" } },
  { id: "competition", path: "/competition", label: { ar: "المنافسات", en: "Competition" } },
  { id: "career", path: "/career-profile/skills", label: { ar: "ملفي المهني", en: "Career Profile" } },
] as const;

export const firstMission = "/bootcamp?mission=business-world&practice=free";

export function sectionFor(pathname: string) {
  const route = pathname.replace(/^\/(ar|en)(?=\/|$)/, "").replace(/\/$/, "");
  if (route === "/game") return "journey";
  if (/^\/(competition|challenges|leaderboard|accounting-arena)(\/|$)/.test(route)) return "competition";
  if (/^\/(career|career-profile|career-league)(\/|$)/.test(route)) return "career";
  if (/^\/(journey|student|bootcamp|game\/(student|first-shift))(\/|$)/.test(route) &&
      route !== "/bootcamp/excel-foundations") return "journey";
  if (/^\/(academy|account-guide|bootcamp\/excel-foundations|game|arena|campaign|detective|money-flow|journal|ledger|trial-balance|financial-statements)(\/|$)/.test(route))
    return "journey";
  return null;
}

const activityKeys = ["mission", "focus", "scenario", "case", "account", "document", "view"] as const;
const activityValue = /^[a-z0-9][a-z0-9_-]{0,79}$/i;
const viewAnchors = /^#(features|journey|employer-discovery|free-practice|decision-lab|account-lifecycle|lessons|practical-work|work|learning-competition)$/;
const missionPaths = /^\/(ar|en)\/(bootcamp(?:\/financial-statements)?|game\/(student|first-shift|bank-reconciliation)|campaign\/desk)\/?$/;

export function missionReturn(value: string | null, locale: Locale): string | null {
  if (!value) return null;
  const target = new URL(safeNext(value, locale), "https://internal.invalid");
  if (!missionPaths.test(target.pathname)) return null;
  return activityLocation(target.pathname, target.searchParams, locale);
}

export function activityLocation(path: string, params: Pick<URLSearchParams, "get">, locale: Locale, hash = "") {
  const pathname = path.replace(/^\/(ar|en)(?=\/|$)/, `/${locale}`);
  const query = new URLSearchParams();
  for (const key of activityKeys) {
    const value = params.get(key);
    if (value && activityValue.test(value)) query.set(key, value);
  }
  if (params.get("practice") === "free") query.set("practice", "free");
  if (params.get("journey") === "1" && query.has("practice")) query.set("journey", "1");
  if (params.get("drill") === "1" && query.has("practice")) query.set("drill", "1");
  const returnTo = params.get("return");
  if (pathname.endsWith("/account-guide")) {
    const target = returnTo === "first-day" || returnTo === "arena" ? returnTo : missionReturn(returnTo, locale);
    if (target) query.set("return", target);
  }
  return pathname + (query.size ? `?${query}` : "") + (viewAnchors.test(hash) ? hash : "");
}
