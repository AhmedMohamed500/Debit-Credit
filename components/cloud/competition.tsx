"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Medal, Trophy } from "lucide-react";
import {
  CorporateMatch,
  CompetitionIdentitySetting,
  type MatchShowcase,
} from "./company-competition-identity";
import "@/app/company-v12.css";
import { useCloudIdentity } from "./session-boundary";
import { requestJSON, CloudFailure } from "@/lib/cloud/runtime";
import type { CompetitionView } from "./competition-section";
import type { Locale } from "@/types";
type Identity = { displayName: string; handle: string; avatar: string };
type Challenge = {
  id: string;
  version: number;
  league: string;
  title: Record<Locale, string>;
  context: Record<Locale, string>;
  documents: {
    id: string;
    title: Record<Locale, string>;
    summary: Record<Locale, string>;
  }[];
  accountOptions: string[];
};
type Match = {
  id: string;
  status: string;
  challenge: Challenge;
  players: {
    userId: string;
    profile: Identity;
    submitted: boolean;
    score: number | null;
    showcase?: MatchShowcase | null;
  }[];
  winnerUserId: string | null;
  inspected: string[];
};
type Lobby = {
  challenge: Challenge;
  queueId: string | null;
  activeMatchId: string | null;
  practiceOnly: boolean;
  waiting: { id: string; profile: Identity }[];
  recent: { id: string; status: string }[];
};
type Standings = {
  rows: { profile?: Identity; points: number; challenges: number }[];
};
export function CloudCompetition({
  locale,
  view,
}: {
  locale: Locale;
  view: CompetitionView;
}) {
  const identity = useCloudIdentity();
  const ar = locale === "ar",
    say = (en: string, a: string) => (ar ? a : en),
    [lobby, setLobby] = useState<Lobby | null>(null),
    [selectedId, setSelectedId] = useState<string>(),
    [match, setMatch] = useState<Match | null>(null),
    [standings, setStandings] = useState<Standings | null>(null),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  const requestId = useRef(0);
  const load = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const l = await requestJSON<Lobby>("competition/lobby");

      const visibleMatchId =
        (view === "results" && selectedId) ||
        l.activeMatchId ||
        l.recent[0]?.id;
      const [m, s] = await Promise.all([
        visibleMatchId
          ? requestJSON<Match>("competition/matches/" + visibleMatchId)
          : Promise.resolve(null),
        requestJSON<Standings>(
          "competition/leaderboard?league=" + l.challenge.league,
        ),
      ]);
      if (id !== requestId.current) return;
      setLobby(l);
      setMatch(m);
      setStandings(s);
      setError("");
    } catch (e) {
      if (id !== requestId.current) return;
      setMatch(null);
      setError(
        e instanceof CloudFailure && e.status === 401
          ? ar
            ? "سجّل الدخول للوصول للمنافسة."
            : "Sign in to compete."
          : ar
            ? "الاتصال غير متاح. المنافسة الرسمية لا تعمل دون اتصال."
            : "Connection unavailable. Official competition requires the server.",
      );
    }
  }, [ar, selectedId, view]);
  useEffect(() => {
    void load();
    const interval = setInterval(() => {
      if (!document.hidden) void load();
    }, 20000);
    const pendingRequests = requestId;
    return () => {
      pendingRequests.current++;
      clearInterval(interval);
    };
  }, [load]);
  async function action(path: string, data: unknown) {
    if (pending) return;
    setPending(true);
    try {
      await requestJSON(path, "POST", data);
      await load();
    } catch {
      setError(
        say(
          "Action was not confirmed. Retry without changing the answer.",
          "لم يتم تأكيد العملية. حاول ثانية دون تغيير الإجابة.",
        ),
      );
    } finally {
      setPending(false);
    }
  }
  const accountNames: Record<string, string> = {
    equipment: "المعدات",
    suppliers: "الموردون",
    bank: "البنك",
    customers: "العملاء",
    officeExpense: "مصروفات المكتب",
    cash: "النقدية",
    "bank-charges": "المصروفات البنكية",
  };
  const activeMatch = match?.id === lobby?.activeMatchId ? match : null;
  const challenge = activeMatch?.challenge ?? lobby?.challenge;
  const ranked = (standings?.rows ?? []).flatMap((row, index, rows) => {
    if (!row.profile) return [];
    return [
      {
        ...row,
        profile: row.profile,
        rank: rows.findIndex((entry) => entry.points === row.points) + 1,
        order: index + 1,
      },
    ];
  });
  if (view === "practice" || view === "overview") return null;
  return (
    <div className="ag-official-competition" dir={ar ? "rtl" : "ltr"}>
      {error && (
        <div className="cloud-warning" role="alert">
          {error}
          <button onClick={() => void load()}>
            {say("Retry", "حاول ثانية")}
          </button>
        </div>
      )}
      {!lobby && !error && (
        <p role="status">{say("Loading lobby…", "جارٍ تحميل الساحة…")}</p>
      )}
      {challenge && view === "official" && (
        <section className="cloud-card v12-official-work">
          {!activeMatch && (
            <>
              <small>
                {say("MY LEAGUE", "دوري")}: {challenge.league}
              </small>
              <h2>{challenge.title[locale]}</h2>
              <p>{challenge.context[locale]}</p>
            </>
          )}
          {!activeMatch && (
            <button
              disabled={pending || !!lobby?.queueId || lobby?.practiceOnly}
              onClick={() => void action("competition/matchmake", {})}
            >
              {lobby?.practiceOnly
                ? say(
                    "Official attempt recorded — practise locally",
                    "تم حفظ المحاولة الرسمية — تدرب محليًا",
                  )
                : lobby?.queueId
                  ? say("Waiting for opponent…", "في انتظار منافس…")
                  : say("Find opponent", "ابحث عن منافس")}
            </button>
          )}
          {lobby?.practiceOnly && (
            <p>
              <Link href={`/${locale}/competition?view=practice`}>
                {say(
                  "Practice simulations — no extra official points",
                  "محاكاة للتدريب — دون نقاط رسمية إضافية",
                )}
              </Link>
            </p>
          )}
          {match && (
            <>
              <CorporateMatch
                locale={locale}
                players={match.players}
                viewer={identity?.user.id}
                finished={match.status === "COMPLETED"}
                winner={match.winnerUserId}
              />
              <p role="status">
                {match.status === "COMPLETED"
                  ? match.winnerUserId
                    ? say("Winner: ", "الفائز: ") +
                      match.players.find((p) => p.userId === match.winnerUserId)
                        ?.profile.displayName
                    : say("Draw", "تعادل")
                  : say(
                      "Scores stay hidden until both finish.",
                      "الدرجات مخفية حتى ينهي الطرفان.",
                    )}
              </p>
              {activeMatch && (
                <div className="v12-case-heading">
                  <h2>{challenge.title[locale]}</h2>
                  <p>{challenge.context[locale]}</p>
                </div>
              )}
              {activeMatch &&
                match.status === "PLAYING" &&
                !match.players.find((p) => p.userId === identity?.user.id)
                  ?.submitted && (
                  <div className="v12-match-workbench dc-match-desk">
                    <div className="cloud-documents v124-dossier">
                      <h3 className="v124-dossier-title">{say("Case file", "ملف الحالة")}</h3>
                      {challenge.documents.map((doc, index) => (
                        <article className="cloud-card" data-inspected={match.inspected.includes(doc.id)} key={doc.id}>
                          <span className="v124-dossier-number" aria-hidden>{String(index+1).padStart(2,"0")}</span>
                          <h3>{doc.title[locale]}</h3>
                          <p>{doc.summary[locale]}</p>
                          <button
                            disabled={
                              pending || match.inspected.includes(doc.id)
                            }
                            onClick={() =>
                              void action(
                                "competition/matches/" + match.id + "/submit",
                                { kind: "inspect", documentId: doc.id },
                              )
                            }
                          >
                            {match.inspected.includes(doc.id)
                              ? say("Inspected", "تم الفحص")
                              : say("Inspect evidence", "افحص المستند")}
                          </button>
                        </article>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const f = new FormData(e.currentTarget);
                        void action(
                          "competition/matches/" + match.id + "/submit",
                          {
                            kind: "submit",
                            action: String(f.get("action")),
                            debit: String(f.get("debit")),
                            credit: String(f.get("credit")),
                            amount: Number(f.get("amount")),
                          },
                        );
                      }}
                    >
                      <h3 className="dc-match-form-title">{say("Your decision", "قرارك المحاسبي")}</h3>
                      <label>
                        {say("Decision", "القرار")}
                        <select name="action">
                          <option value="post">{say("Post", "تسجيل")}</option>
                          <option value="hold">{say("Hold", "تعليق")}</option>
                          <option value="investigate">
                            {say("Investigate", "تحقيق")}
                          </option>
                        </select>
                      </label>
                      {["debit", "credit"].map((side) => (
                        <label key={side}>
                          {side === "debit"
                            ? say("Debit", "مدين")
                            : say("Credit", "دائن")}
                          <select name={side} required>
                            <option value="">—</option>
                            {challenge.accountOptions.map((a) => (
                              <option key={a} value={a}>
                                {ar ? accountNames[a] : a}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                      <label>
                        {say("Amount EGP", "المبلغ جنيه")}
                        <input
                          name="amount"
                          type="number"
                          required
                          min={0}
                          max={1e9}
                        />
                      </label>
                      <button disabled={pending}>
                        {say("Seal my official answer", "إرسال إجابتي الرسمية")}
                      </button>
                    </form>
                    <aside className="v12-match-status">
                      <h3>{say("Match status", "حالة المواجهة")}</h3>
                      {match.players.map((p) => (
                        <p key={p.userId} data-submitted={p.submitted}>
                          <bdi>{p.profile.displayName}</bdi>
                          <span>{p.submitted
                            ? say("Submitted", "تم التسليم")
                            : say("Working", "قيد الحل")}</span>
                        </p>
                      ))}
                      <small>
                        {say(
                          "Scores stay hidden until both finish.",
                          "تظهر النتيجة بعد تسليم الطرفين.",
                        )}
                      </small>
                    </aside>
                  </div>
                )}
            </>
          )}
          {identity && (
            <CompetitionIdentitySetting
              key={identity.user.id}
              owner={identity.user.id}
              locale={locale}
            />
          )}
        </section>
      )}
      {view === "official" && !activeMatch && (
        <section className="cloud-card">
          <h2>{say("Waiting players", "اللاعبون المنتظرون")}</h2>
          {lobby?.waiting.length ? (
            lobby.waiting.map((p) => (
              <p key={p.id}>
                {p.profile.displayName} · @{p.profile.handle}
              </p>
            ))
          ) : (
            <p>{say("No waiting players.", "لا يوجد لاعبون منتظرون.")}</p>
          )}
        </section>
      )}
      {view === "leaderboard" && standings && (
        <section className="ag-competition-pane">
          <header>
            <h2>
              <Trophy aria-hidden />{" "}
              {say("Weekly standings", "الترتيب الأسبوعي")}
            </h2>
            <p>
              {say("League", "الدوري")} · <bdi>{lobby?.challenge.league}</bdi>
            </p>
          </header>
          {ranked.length === 0 ? (
            <p>
              {say(
                "No recorded official results yet. Practise while you prepare to compete.",
                "لم تُسجل نتائج رسمية حتى الآن. ابدأ التدريب واستعد للمنافسة.",
              )}
            </p>
          ) : (
            <>
              {ranked.length >= 3 && (
                <ol
                  className="ag-competition-podium"
                  aria-label={say(
                    "Top three participants",
                    "أول ثلاثة مشاركين",
                  )}
                >
                  {ranked.slice(0, 3).map(({ profile, rank, points }) => (
                    <li key={profile.handle} data-rank={Math.min(rank, 3)}>
                      <Medal aria-hidden />
                      <bdi>{rank}</bdi>
                      <b dir="auto">{profile.displayName}</b>
                      <strong>
                        <bdi>{points.toLocaleString(locale)}</bdi>
                      </strong>
                    </li>
                  ))}
                </ol>
              )}
              <ol
                className="ag-ranking"
                aria-label={say("Ranked participants", "ترتيب المشاركين")}
              >
                {ranked.map(({ profile, rank, points, challenges, order }) => (
                  <li key={profile.handle} value={order}>
                    <bdi className="ag-rank">{rank}</bdi>
                    <span className="ag-rank-avatar" aria-hidden>
                      {profile.displayName.slice(0, 1)}
                    </span>
                    <div>
                      <b dir="auto">{profile.displayName}</b>
                      <small>
                        <bdi>{challenges}</bdi>{" "}
                        {say(
                          "completed ranked challenges",
                          "تحديات رسمية مكتملة",
                        )}
                      </small>
                    </div>
                    <strong>
                      <bdi>{points.toLocaleString(locale)}</bdi>
                      <small>{say("points", "نقطة")}</small>
                    </strong>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}
      {view === "results" && (
        <section className="cloud-card">
          <h2>{say("Recent matches", "آخر المباريات")}</h2>
          {lobby?.recent.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                if (selectedId === m.id) void load();
                else {
                  setMatch(null);
                  setSelectedId(m.id);
                }
              }}
            >
              {m.id === match?.id && identity ? (
                <>
                  {m.status} · {say("My score", "درجتي")}{" "}
                  <bdi>
                    {match.players.find(
                      (player) => player.userId === identity.user.id,
                    )?.score ?? "—"}
                  </bdi>
                </>
              ) : (
                m.status
              )}
            </button>
          ))}
          {match && lobby?.recent.some((m) => m.id === match.id) && (
            <CorporateMatch
              locale={locale}
              players={match.players}
              viewer={identity?.user.id}
              finished={match.status === "COMPLETED"}
              winner={match.winnerUserId}
            />
          )}
          {!lobby?.recent.length && (
            <p>{say("No matches yet.", "لا مباريات بعد.")}</p>
          )}
        </section>
      )}
    </div>
  );
}
