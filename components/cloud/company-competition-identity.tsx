"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, ShieldCheck, UserRound } from "lucide-react";
import { requestJSON, cloudUser } from "@/lib/cloud/runtime";
import type { Locale } from "@/types";
import type { SkillStatus } from "@/lib/career/model";
export type MatchShowcase = {
  photo: string | null;
  buildings: number;
  skills: { label: Record<Locale, string>; status: SkillStatus }[];
};
export type MatchIdentity = {
  userId: string;
  profile: { displayName: string; handle: string; avatar: string };
  submitted: boolean;
  score: number | null;
  showcase?: MatchShowcase | null;
};
export function CompetitionIdentitySetting({
  locale,
  owner,
}: {
  locale: Locale;
  owner: string;
}) {
  const t = (a: string, e: string) => (locale === "ar" ? a : e);
  const [saved, setSaved] = useState<{
    owner: string;
    enabled: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    let live = true;
    void requestJSON<{ enabled: boolean }>("me/competition-identity")
      .then((r) => {
        if (live && cloudUser() === owner) setSaved({ owner, ...r });
      })
      .catch(() => {
        if (live)
          setMessage(
            locale === "ar"
              ? "تعذر تحميل الإعداد."
              : "Could not load preference.",
          );
      });
    return () => {
      live = false;
    };
  }, [owner, locale]);
  async function update(enabled: boolean) {
    if (busy || cloudUser() !== owner) return;
    setBusy(true);
    setMessage("");
    try {
      const next = await requestJSON<{ enabled: boolean }>(
        "me/competition-identity",
        "PUT",
        { enabled },
      );
      if (cloudUser() === owner) {
        setSaved({ owner, ...next });
        setMessage(t("تم الحفظ.", "Saved."));
      }
    } catch {
      setMessage(t("تعذر الحفظ. حاول مرة أخرى.", "Could not save. Retry."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="v12-competition-consent">
      <ShieldCheck aria-hidden />
      <div>
        <h3>{t("هويتك في المواجهة", "Match identity")}</h3>
        <label>
          <input
            type="checkbox"
            disabled={busy || saved?.owner !== owner}
            checked={saved?.owner === owner && saved.enabled}
            onChange={(e) => void update(e.target.checked)}
          />{" "}
          {t(
            "أوافق على إظهار صورتي وإنجازاتي التدريبية لمنافسي في مبارياتنا فقط.",
            "I agree to show my photo and training achievements only to my match opponents.",
          )}
        </label>
        <small>
          {t(
            "اختياري. لا يشارك ملفك المهني أو بيانات اتصالك. يمكنك إلغاءه في أي وقت.",
            "Optional. Does not share your CV or contact details. Revoke at any time.",
          )}{" "}
          <Link href={`/${locale}/career-profile`}>
            {t("تعديل صورتي", "Edit my photo")}
          </Link>
        </small>
        <p role="status">{message}</p>
      </div>
    </section>
  );
}
export function CorporateMatch({
  locale,
  players,
  viewer,
  finished,
  winner,
}: {
  locale: Locale;
  players: MatchIdentity[];
  viewer?: string;
  finished: boolean;
  winner?: string | null;
}) {
  const t = (a: string, e: string) => (locale === "ar" ? a : e);
  const [expanded, setExpanded] = useState<string | null>(null);
  const ordered = [...players].sort(
    (a, b) => Number(b.userId === viewer) - Number(a.userId === viewer),
  );
  const statuses: Record<SkillStatus, Record<Locale, string>> = {
    unassessed: { ar: "غير مقيّم", en: "Unassessed" },
    practiced: { ar: "تم التدريب", en: "Practiced" },
    demonstrated: { ar: "تم الإثبات", en: "Demonstrated" },
    verified: { ar: "موثقة", en: "Verified" },
  };
  return (
    <section
      className="v12-corporate-match dc-match-stage"
      aria-label={t("شركة ضد شركة", "Company vs company")}
    >
      <h2>{t("شركة ضد شركة", "Company vs company")}</h2>
      <div className="v12-match-row">
        {ordered.slice(0, 2).map((player, index) => (
          <article
            className="v12-player-card"
            data-side={index}
            data-has-showcase={Boolean(player.showcase)}
            data-submitted={player.submitted}
            key={player.userId}
          >
            <div className="v12-player-identity">
              {player.showcase?.photo?.startsWith("data:image/webp;base64,") ? (
                <Image
                  src={player.showcase.photo}
                  width={180}
                  height={180}
                  unoptimized
                  alt=""
                  className="v12-player-photo"
                />
              ) : (
                <div className="v12-player-placeholder">
                  <UserRound aria-hidden />
                </div>
              )}
              <div>
                <small>
                  {player.userId === viewer
                    ? t("شركتك", "Your company")
                    : t("شركة المنافس", "Opponent company")}
                </small>
                <h3 dir="auto">{player.profile.displayName}</h3>
                <span dir="ltr">@{player.profile.handle}</span>
                <p>
                  {player.submitted
                    ? t("تم تسليم الحل", "Submitted")
                    : t("قيد الحل", "Working")}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="v122-player-details"
              aria-expanded={expanded === player.userId}
              onClick={() =>
                setExpanded(expanded === player.userId ? null : player.userId)
              }
            >
              {t("التفاصيل", "Details")}
            </button>
            {player.showcase ? (
              <div className="v12-player-achievements">
                <strong>
                  <Building2 size={18} />
                  {player.showcase.buildings}{" "}
                  {t("مبانٍ من التقدم المحفوظ", "server-progress buildings")}
                </strong>
                {player.showcase.skills.length ? (
                  <ul>
                    {player.showcase.skills.map((skill) => (
                      <li key={skill.label.en}>
                        <ShieldCheck size={15} />
                        <span>
                          {skill.label[locale]}
                          <small>{statuses[skill.status][locale]}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    {t(
                      "لا توجد أدلة مهارات مقبولة بعد",
                      "No accepted skill evidence yet",
                    )}
                  </p>
                )}
                <small>
                  {t(
                    "إنجازات تدريبية وليست اعتمادًا مهنيًا",
                    "Training achievements, not credentials",
                  )}
                </small>
              </div>
            ) : (
              <p className="v12-private-note">
                {t(
                  "الصورة والإنجازات غير مشتركة",
                  "Photo and achievements not shared",
                )}
              </p>
            )}
            {finished && player.score !== null && (
              <strong className="v12-match-score">
                {player.score}/100{" "}
                {winner === player.userId ? t(" · الفائز", " · Winner") : ""}
              </strong>
            )}
          </article>
        ))}
        <div className="v12-versus">
          <strong>VS</strong>
          <span>
            {finished
              ? t("النتيجة الرسمية", "Official result")
              : t("حالة محاسبية مباشرة", "Live accounting case")}
          </span>
        </div>
      </div>
    </section>
  );
}
