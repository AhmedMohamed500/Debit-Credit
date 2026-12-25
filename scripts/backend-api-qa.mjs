import assert from "node:assert/strict";
import pg from "pg";
const base = "http://localhost:3110",
  pool = new pg.Pool({
    connectionString:
      "postgresql://postgres:local-test-only@127.0.0.1:55432/app_phase1_test",
  });
// Destructive fixture cleanup is restricted to this dedicated localhost test database.
const target = new URL(pool.options.connectionString);
assert.equal(target.hostname, "127.0.0.1");
assert.equal(target.pathname, "/app_phase1_test");
await pool.query("DELETE FROM app_user");
await pool.query("DELETE FROM auth_rate_limit");
await pool.query("DELETE FROM competition_match");
let passed = 0;
const check = (name, condition) => {
  assert.ok(condition, name);
  passed++;
  console.log("PASS", name);
};
class Client {
  cookies = new Map();
  async call(path, method = "GET", data) {
    const r = await fetch(base + path, {
      method,
      headers: {
        Origin: base,
        ...(data ? { "Content-Type": "application/json" } : {}),
        Cookie: [...this.cookies].map(([k, v]) => k + "=" + v).join("; "),
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    for (const raw of r.headers.getSetCookie()) {
      const pair = raw.split(";")[0],
        i = pair.indexOf("=");
      this.cookies.set(pair.slice(0, i), pair.slice(i + 1));
    }
    const text = await r.text();
    let value;
    try {
      value = JSON.parse(text);
    } catch {
      value = { html: true };
    }
    return { status: r.status, value, headers: r.headers };
  }
}
const a = new Client(),
  b = new Client(),
  guest = new Client(),
  password = "Phase1-test-pass!123";
check(
  "guest private API denied",
  (await guest.call("/api/v1/me")).status === 401,
);
check(
  "signup role forgery rejected",
  (
    await guest.call("/api/auth/sign-up/email", "POST", {
      name: "Forged",
      email: "forged@phase1.test",
      password,
      role: "ADMIN",
    })
  ).status === 400,
);
check(
  "Ahmed signup",
  (
    await a.call("/api/auth/sign-up/email", "POST", {
      name: "Ahmed",
      email: "qa-a@phase1.test",
      password,
    })
  ).status === 200,
);
check(
  "Mohamed signup",
  (
    await b.call("/api/auth/sign-up/email", "POST", {
      name: "Mohamed",
      email: "qa-b@phase1.test",
      password,
    })
  ).status === 200,
);
check(
  "signup requires separate sign-in",
  (await a.call("/api/v1/me")).status === 401 &&
    (await b.call("/api/v1/me")).status === 401,
);
for (const [client, email] of [
  [a, "qa-a@phase1.test"],
  [b, "qa-b@phase1.test"],
])
  check(
    "separate email sign-in",
    (await client.call("/api/auth/sign-in/email", "POST", { email, password }))
      .status === 200,
  );
const meA = (await a.call("/api/v1/me")).value,
  meB = (await b.call("/api/v1/me")).value;
check(
  "separate stable user IDs",
  meA.user.id !== meB.user.id && /^[a-f0-9-]{36}$/.test(meA.user.id),
);
check(
  "unverified owner allowlist cannot grant ADMIN",
  meA.user.role === "USER",
);
check(
  "normal user cannot access admin",
  (await b.call("/api/v1/admin/overview")).status === 403,
);
check(
  "wrong password denied",
  (
    await guest.call("/api/auth/sign-in/email", "POST", {
      email: "qa-b@phase1.test",
      password: "incorrect-password",
    })
  ).status === 401,
);
check(
  "invalid session denied",
  (
    await fetch(base + "/api/v1/me", {
      headers: { Cookie: "app.session_token=invalid" },
    })
  ).status === 401,
);
check(
  "CSRF origin denied",
  (
    await fetch(base + "/api/v1/me/activity", {
      method: "POST",
      headers: {
        Origin: "https://attacker.invalid",
        "Content-Type": "application/json",
        Cookie: [...a.cookies].map(([k, v]) => k + "=" + v).join("; "),
      },
      body: "{}",
    })
  ).status === 403,
);
check(
  "forged ownership rejected",
  (
    await a.call("/api/v1/me/profile", "PUT", {
      ...meA.profile,
      revision: meA.profile.updatedAt,
      userId: meB.user.id,
    })
  ).status === 400,
);
// Local test-only verified-owner fixture; no Google or email verification is claimed.
await pool.query('UPDATE app_user SET "emailVerified"=true WHERE id=$1', [
  meA.user.id,
]);
check(
  "verified allowlisted owner promoted",
  (await a.call("/api/v1/me")).value.user.role === "ADMIN",
);
check(
  "database total users is exactly two",
  (await a.call("/api/v1/admin/overview")).value.total === 2,
);
const first = (await a.call("/api/v1/admin/users?take=1")).value;
check(
  "admin pagination",
  first.rows.length === 1 &&
    !!first.nextCursor &&
    (await a.call("/api/v1/admin/users?take=1&cursor=" + first.nextCursor))
      .value.rows.length === 1,
);
check(
  "admin private email search",
  (await a.call("/api/v1/admin/users?search=qa-b")).value.rows.length === 1,
);
check(
  "optional reset correctly unavailable",
  (
    await a.call("/api/auth/request-password-reset", "POST", {
      email: "qa-a@phase1.test",
    })
  ).status === 503,
);
const profilePayload = {
  displayName: "Ahmed Cloud",
  handle: "ahmed-cloud-test",
  avatar: "blue",
  locale: "ar",
  persona: "graduate",
  targetRoleId: "junior-accountant",
  revision: meA.profile.updatedAt,
};
check(
  "cloud profile update",
  (await a.call("/api/v1/me/profile", "PUT", profilePayload)).status === 200,
);
check(
  "profile isolation",
  (await b.call("/api/v1/me/profile")).value.displayName === "Mohamed",
);
check(
  "stale profile revision rejected",
  (await a.call("/api/v1/me/profile", "PUT", profilePayload)).status === 409,
);
const fresh = new Client();
check(
  "email signin",
  (
    await fresh.call("/api/auth/sign-in/email", "POST", {
      email: "qa-a@phase1.test",
      password,
    })
  ).status === 200,
);
check(
  "fresh client restores profile",
  (await fresh.call("/api/v1/me/profile")).value.displayName === "Ahmed Cloud",
);
const excelInitial = await a.call("/api/v1/me/excel-foundations");
check(
  "Excel Foundations starts private with no fabricated completion",
  excelInitial.status === 200 &&
    excelInitial.value.revision === 0 &&
    excelInitial.value.data.completedSteps.length === 0 &&
    excelInitial.value.data.publicOptIn === false,
);
check(
  "Excel Foundations rejects client score and XP forgery",
  (
    await a.call("/api/v1/me/excel-foundations", "POST", {
      commandId: crypto.randomUUID(), revision: 0, type: "submit", step: 1,
      cells: excelInitial.value.data.draft, answers: { cell: "B2", concept: "cell" },
      score: 100, xp: 999999,
    })
  ).status === 400,
);
check(
  "Excel Foundations rejects stage skipping",
  (
    await a.call("/api/v1/me/excel-foundations", "POST", {
      commandId: crypto.randomUUID(), revision: 0, type: "submit", step: 5,
      cells: {}, answers: {},
    })
  ).status === 409,
);
const wrongExcelCommand = {
  commandId: crypto.randomUUID(), revision: 0, type: "submit", step: 1,
  cells: excelInitial.value.data.draft, answers: { cell: "A2", concept: "row" },
};
const wrongExcel = await a.call("/api/v1/me/excel-foundations", "POST", wrongExcelCommand);
check(
  "failed Excel assessment is recorded without completion",
  wrongExcel.status === 200 && wrongExcel.value.correct === false &&
    wrongExcel.value.data.completedSteps.length === 0 && wrongExcel.value.revision === 1,
);
const wrongReplay = await a.call("/api/v1/me/excel-foundations", "POST", wrongExcelCommand);
check(
  "replayed Excel command is idempotent",
  wrongReplay.status === 200 && wrongReplay.value.replayed === true && wrongReplay.value.revision === 1,
);
let excelRevision = wrongExcel.value.revision;
let excelResult = await a.call("/api/v1/me/excel-foundations", "POST", {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "submit", step: 1,
  cells: excelInitial.value.data.draft, answers: { cell: "B2", concept: "cell" },
});
check("server validates Excel step 1", excelResult.status === 200 && excelResult.value.correct === true);
excelRevision = excelResult.value.revision;
excelResult = await a.call("/api/v1/me/excel-foundations", "POST", {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "submit", step: 2,
  cells: { C8: "liability", C9: "liability", C10: "equity" },
  answers: { loan: "liability", equation: "assets=liabilities+equity" },
});
check("server validates accounting classifications", excelResult.status === 200 && excelResult.value.correct === true);
excelRevision = excelResult.value.revision;
excelResult = await a.call("/api/v1/me/excel-foundations", "POST", {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "submit", step: 3,
  cells: { B8: "70000", B9: "30000", B10: "100000" }, answers: {},
});
check("server validates source amounts", excelResult.status === 200 && excelResult.value.correct === true);
excelRevision = excelResult.value.revision;
excelResult = await a.call("/api/v1/me/excel-foundations", "POST", {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "submit", step: 4,
  cells: { B6: "=SUM(B2:B5)", B11: "=SUM(B8:B10)" }, answers: {},
});
check("server evaluates SUM formulas", excelResult.status === 200 && excelResult.value.correct === true);
excelRevision = excelResult.value.revision;
const finalExcelCommand = {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "submit", step: 5,
  cells: { C8: "liability", B6: "=SUM(B2:B5)", B11: "=SUM(B8:B10)" },
  answers: { loan: "liability", equation: "assets=liabilities+equity", equipment: "asset-exchange", balance: "not-proof" },
};
excelResult = await a.call("/api/v1/me/excel-foundations", "POST", finalExcelCommand);
check(
  "server completes the independent variant challenge once",
  excelResult.status === 200 && excelResult.value.correct === true &&
    excelResult.value.data.completedSteps.join(",") === "1,2,3,4,5" &&
    excelResult.value.data.finalScore === 100,
);
excelRevision = excelResult.value.revision;
check(
  "private completion stays out of the Arena",
  (await a.call("/api/v1/competition/excel-foundations?scope=overall")).value.entries.length === 0,
);
const optedIn = await a.call("/api/v1/me/excel-foundations", "POST", {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "privacy",
  publicOptIn: true, nickname: "Ahmed QA",
});
check("competition opt-in is explicit", optedIn.status === 200 && optedIn.value.data.publicOptIn === true);
excelRevision = optedIn.value.revision;
const excelBoard = (await a.call("/api/v1/competition/excel-foundations?scope=overall")).value;
check(
  "Arena uses only accepted real outcomes and hides email",
  excelBoard.entries.length === 1 && excelBoard.entries[0].nickname === "Ahmed QA" &&
    excelBoard.entries[0].xp === 380 && excelBoard.ownRank === 1 &&
    !JSON.stringify(excelBoard).includes("@phase1.test"),
);
check(
  "final challenge replay cannot duplicate XP or accepted outcome",
  (await a.call("/api/v1/me/excel-foundations", "POST", finalExcelCommand)).value.replayed === true &&
    (await pool.query("SELECT count(*)::int n FROM accepted_outcome WHERE domain='excel-foundations' AND \"userId\"=$1", [meA.user.id])).rows[0].n === 1,
);
const optedOut = await a.call("/api/v1/me/excel-foundations", "POST", {
  commandId: crypto.randomUUID(), revision: excelRevision, type: "privacy",
  publicOptIn: false, nickname: "Ahmed QA",
});
check(
  "withdrawing leaderboard consent removes the participant",
  optedOut.status === 200 &&
    (await a.call("/api/v1/competition/excel-foundations?scope=overall")).value.entries.length === 0,
);
const foundation = {
  commandId: crypto.randomUUID(),
  missionId: "business-world",
  taskId: "investment-flow",
  revision: 0,
  response: ["move"],
};
const catalog = (await pool.query("SELECT COUNT(*) FROM mission_attempt")).rows;
void catalog;
check(
  "fake score rejected",
  (
    await a.call("/api/v1/me/progress", "POST", {
      ...foundation,
      score: 100,
      verified: true,
    })
  ).status === 400,
);
let revision = 0;
const command = {
  commandId: crypto.randomUUID(),
  missionId: "business-world",
  taskId: "transfer",
  revision,
  response: ["move"],
};
const step = await a.call("/api/v1/me/progress", "POST", command);
check(
  "foundation engine accepts real answer",
  step.status === 200 && step.value.correct === true,
);
revision = step.value.revision;
check(
  "foundation command replay is idempotent",
  (await a.call("/api/v1/me/progress", "POST", command)).value.replayed ===
    true,
);
check(
  "command ID cannot be reused for different answers",
  (
    await a.call("/api/v1/me/progress", "POST", {
      ...command,
      response: ["wrong"],
    })
  ).status === 409,
);
const affected = await a.call("/api/v1/me/progress", "POST", {
  commandId: crypto.randomUUID(),
  missionId: "business-world",
  taskId: "affected",
  revision,
  response: ["cash", "capital"],
});
check(
  "foundation second answer accepted",
  affected.status === 200 && affected.value.correct,
);
const completed = await a.call("/api/v1/me/progress", "POST", {
  commandId: crypto.randomUUID(),
  missionId: "business-world",
  taskId: "@complete",
  revision: affected.value.revision,
  response: [],
});
check(
  "foundation completion comes from server",
  completed.status === 200 &&
    completed.value.data.completedMissionIds.includes("business-world"),
);
check(
  "completed foundation reward cannot duplicate",
  (
    await pool.query(
      "SELECT count(*)::int n FROM accepted_outcome WHERE domain='foundations'",
    )
  ).rows[0].n === 1,
);
check(
  "fresh session restores supported progress",
  (
    await fresh.call("/api/v1/me/progress")
  ).value.foundations.data.completedMissionIds.includes("business-world"),
);
const bank = {
  commandId: crypto.randomUUID(),
  matches: { "s-receipt": "b-receipt", "s-supplier": "b-supplier" },
  classifications: {
    "s-fee": "book-adjustment",
    "s-direct": "book-adjustment",
    "b-transit": "timing",
    "b-cheque": "timing",
  },
  journals: [
    { itemId: "s-fee", debit: "bank-charges", credit: "bank", amount: 250 },
    {
      itemId: "s-direct",
      debit: "bank",
      credit: "accounts-receivable",
      amount: 4000,
    },
  ],
};
check(
  "bank engine calculates accepted workpaper",
  (await a.call("/api/v1/me/bank", "POST", bank)).value.work.completedAt,
);
check(
  "bank replay cannot duplicate accepted postings",
  (await a.call("/api/v1/me/bank", "POST", bank)).value.replayed === true,
);
check(
  "bank posting uniqueness",
  (
    await pool.query(
      "SELECT count(*)::int n FROM accepted_outcome WHERE domain='bank-reconciliation'",
    )
  ).rows[0].n === 1,
);
check(
  "server bank evidence is not Verified",
  (await a.call("/api/v1/me/progress")).value.evidence.every(
    (e) =>
      e.strength !== "verified" &&
      e.data.assessmentIntegrity !== "verified_server",
  ),
);
const importBody = {
  // The migration snapshot is intentional legacy data, not injected cloud completion.
  version: 1,
  deviceId: crypto.randomUUID(),
  mode: "merge",
  domains: {
    "debit-credit-career-profile-v1": {
      fullName: "Legacy local name",
      version: 1,
    },
  },
};
check(
  "partial legacy import",
  (await a.call("/api/v1/migration/legacy", "POST", importBody)).status === 200,
);
check(
  "legacy import idempotent",
  (await a.call("/api/v1/migration/legacy", "POST", importBody)).value
    .replayed === true,
);
check(
  "legacy import isolated",
  (await b.call("/api/v1/me/progress")).value.domains.length === 0,
);
// A browser snapshot can be edited by its owner, so it must never become official.
const forger = new Client(),
  forgerLogin = { email: "qa-forger@phase1.test", password };
await forger.call("/api/auth/sign-up/email", "POST", {
  name: "Forger",
  ...forgerLogin,
});
await forger.call("/api/auth/sign-in/email", "POST", forgerLogin);
const forgerId = (await forger.call("/api/v1/me")).value.user.id;
check(
  "browser snapshot import accepted as practice",
  (
    await forger.call("/api/v1/migration/legacy", "POST", {
      version: 1,
      deviceId: crypto.randomUUID(),
      mode: "merge",
      domains: {
        "debit-credit-career-profile-v1": { fullName: "Forger", version: 1 },
        "debit-credit-bootcamp-v1": {
          version: 2,
          interactionProgress: { "business-world": ["transfer", "affected"] },
          completedMissionIds: [],
        },
        "debit-credit-skill-evidence-v1": [1, 2, 3].map((n) => ({
          version: 1,
          evidenceId: "forged-" + n,
          activityId: "case/" + n,
          completedAt: "2026-01-01T00:00:00.000Z",
          skillId: "journal-entries",
          source: "mission",
          assessmentIntegrity: "demonstrated",
          roleRelevance: ["junior-accountant"],
          titleAr: "x",
          titleEn: "x",
          difficulty: 3,
          score: 100,
          accuracy: 100,
          attempts: 1,
          hintsUsed: 0,
          criticalErrors: 0,
          firstAttemptCorrect: true,
          independentCompletion: true,
        })),
      },
    })
  ).status === 200,
);
const importedState = (await forger.call("/api/v1/me/progress")).value
  .foundations;
const importedCompletion = await forger.call("/api/v1/me/progress", "POST", {
  commandId: crypto.randomUUID(),
  missionId: "business-world",
  taskId: "@complete",
  revision: importedState.revision,
  response: [],
});
check(
  "imported steps keep the learner's place",
  importedCompletion.status === 200 &&
    importedCompletion.value.data.completedMissionIds.includes(
      "business-world",
    ),
);
check(
  "imported steps never create an accepted outcome",
  (
    await pool.query(
      'SELECT count(*)::int n FROM accepted_outcome WHERE "userId"=$1',
      [forgerId],
    )
  ).rows[0].n === 0,
);
const forgedSkill = (
  await forger.call("/api/v1/me/cv")
).value.data.passport.find((row) => row.skillId === "journal-entries");
check(
  "imported evidence never becomes a demonstrated skill",
  forgedSkill.status === "practiced" && forgedSkill.successfulActivities === 0,
);
const lobby = (await a.call("/api/v1/competition/lobby")).value;
check(
  "no hidden challenge answers",
  !Object.hasOwn(lobby.challenge, "debit") &&
    !Object.hasOwn(lobby.challenge, "credit") &&
    !Object.hasOwn(lobby.challenge, "amount"),
);
check(
  "no private email in lobby",
  !JSON.stringify(lobby).includes("@phase1.test"),
);
// Only the dedicated test DB is mutated: incompatible queued versions must not match.
for (const [challengeVersion, scoringVersion] of [
  [lobby.challenge.version + 1, 1],
  [lobby.challenge.version, 99],
]) {
  await pool.query(
    'INSERT INTO competition_queue (id,"userId",league,"challengeId","challengeVersion","scoringVersion","updatedAt") VALUES ($1,$2,$3,$4,$5,$6,NOW())',
    [
      crypto.randomUUID(),
      meA.user.id,
      lobby.challenge.league,
      lobby.challenge.id,
      challengeVersion,
      scoringVersion,
    ],
  );
  check(
    "incompatible challenge/scoring version cannot match",
    (await b.call("/api/v1/competition/matchmake", "POST", {})).value.status ===
      "WAITING" &&
      (await pool.query("SELECT count(*)::int n FROM competition_match"))
        .rows[0].n === 0,
  );
  await pool.query(
    "UPDATE competition_queue SET status='CANCELLED' WHERE status='WAITING'",
  );
}
const joins = await Promise.all([
  a.call("/api/v1/competition/matchmake", "POST", {}),
  a.call("/api/v1/competition/matchmake", "POST", {}),
  b.call("/api/v1/competition/matchmake", "POST", {}),
  b.call("/api/v1/competition/matchmake", "POST", {}),
]);
check(
  "all concurrent joins succeed",
  joins.every((x) => x.status === 200),
);
const matches = (await pool.query("SELECT id FROM competition_match")).rows;
check("exactly one match", matches.length === 1);
const id = matches[0].id,
  match = (await a.call("/api/v1/competition/matches/" + id)).value;
check(
  "cannot match self",
  match.players.length === 2 &&
    match.players[0].userId !== match.players[1].userId,
);
check(
  "same match for both accounts",
  (await b.call("/api/v1/competition/matches/" + id)).value.id === id,
);
check(
  "match never exposes private emails",
  !JSON.stringify(match).includes("@phase1.test"),
);
check(
  "forged winner/score rejected",
  (
    await a.call("/api/v1/competition/matches/" + id + "/submit", "POST", {
      kind: "submit",
      action: "post",
      debit: "cash",
      credit: "bank",
      amount: 0,
      winner: meA.user.id,
      score: 100,
    })
  ).status === 400,
);
for (const c of [a, b])
  for (const doc of match.challenge.documents)
    check(
      "server records inspection",
      (
        await c.call("/api/v1/competition/matches/" + id + "/submit", "POST", {
          kind: "inspect",
          documentId: doc.id,
        })
      ).status === 200,
    );
const answer = {
  kind: "submit",
  action: "hold",
  debit: "cash",
  credit: "bank",
  amount: 0,
};
const sealed = (
  await a.call("/api/v1/competition/matches/" + id + "/submit", "POST", answer)
).value;
check(
  "scores sealed before opponent finishes",
  sealed.players.every((p) => p.score === null),
);
check(
  "leaderboard cannot leak sealed score",
  (await b.call("/api/v1/competition/leaderboard")).value.rows.length === 0,
);
const result =
  // Leaderboard must not disclose a sealed score through another endpoint.
  (
    await b.call(
      "/api/v1/competition/matches/" + id + "/submit",
      "POST",
      answer,
    )
  ).value;
check(
  "completed server match supports tie",
  result.status === "COMPLETED" &&
    result.winnerUserId === null &&
    result.players.every((p) => typeof p.score === "number"),
);
await a.call("/api/v1/competition/matches/" + id + "/submit", "POST", answer);
check(
  "official attempt uniqueness",
  (await pool.query("SELECT count(*)::int n FROM competition_attempt")).rows[0]
    .n === 2,
);
check(
  "official replay becomes practice only",
  (await a.call("/api/v1/competition/matchmake", "POST", {})).value.status ===
    "PRACTICE_ONLY",
);
const leaderboard = (await b.call("/api/v1/competition/leaderboard")).value;
check("real two-user leaderboard", leaderboard.rows.length === 2);
check(
  "leaderboard privacy",
  !JSON.stringify(leaderboard).includes("@phase1.test"),
);
// Players must never stay locked to a match their opponent abandoned.
const idle = new Client(),
  idleLogin = { email: "qa-idle@phase1.test", password };
await idle.call("/api/auth/sign-up/email", "POST", {
  name: "Idle",
  ...idleLogin,
});
await idle.call("/api/auth/sign-in/email", "POST", idleLogin);
const pair = async () => {
  await forger.call("/api/v1/competition/matchmake", "POST", {});
  return (await idle.call("/api/v1/competition/matchmake", "POST", {})).value
    .matchId;
};
const age = (matchId) =>
  pool.query(
    `UPDATE competition_match SET "createdAt" = (NOW() AT TIME ZONE 'UTC') - INTERVAL '25 hours' WHERE id=$1`,
    [matchId],
  );
const idleMatch = await pair();
check(
  "outsider cannot leave someone else's match",
  (
    await a.call("/api/v1/competition/matches/" + idleMatch + "/leave", "POST", {})
  ).status === 404,
);
check(
  "active match survives before its deadline",
  (await forger.call("/api/v1/competition/lobby")).value.activeMatchId ===
    idleMatch,
);
await age(idleMatch);
const released = await Promise.all([
  forger.call("/api/v1/competition/lobby"),
  idle.call("/api/v1/competition/lobby"),
]);
check(
  "expired unanswered match releases both players",
  released.every((r) => r.status === 200 && r.value.activeMatchId === null) &&
    (await forger.call("/api/v1/competition/matches/" + idleMatch)).value
      .status === "CANCELLED",
);
const leftMatch = await pair();
check("released players can match again", !!leftMatch && leftMatch !== idleMatch);
check(
  "leaving an unanswered match cancels it",
  (
    await idle.call(
      "/api/v1/competition/matches/" + leftMatch + "/leave",
      "POST",
      {},
    )
  ).value.status === "CANCELLED",
);
const forfeited = await pair();
await forger.call(
  "/api/v1/competition/matches/" + forfeited + "/submit",
  "POST",
  answer,
);
check(
  "a player who answered cannot leave",
  (
    await forger.call(
      "/api/v1/competition/matches/" + forfeited + "/leave",
      "POST",
      {},
    )
  ).status === 409,
);
await age(forfeited);
check(
  "late answer to an expired match is refused",
  (
    await idle.call(
      "/api/v1/competition/matches/" + forfeited + "/submit",
      "POST",
      answer,
    )
  ).status === 409,
);
const settled = (
  await forger.call("/api/v1/competition/matches/" + forfeited)
).value;
check(
  "the only player who answered wins at the deadline",
  settled.status === "COMPLETED" && settled.winnerUserId === forgerId,
);
check(
  "the forfeited result counts on the leaderboard",
  (await b.call("/api/v1/competition/leaderboard")).value.rows.length === 3,
);
// Employers reach candidates only after an admin approves the company.
const company = {
  name: "QA Company",
  recruiter: "QA Recruiter",
  industry: "Accounting",
  location: "Cairo",
  website: "https://fixture.example",
};
check(
  "new company starts pending",
  (await b.call("/api/v1/employer/company", "PUT", company)).value.company
    .status === "pending",
);
check(
  "pending company cannot search candidates",
  (await b.call("/api/v1/employer/candidates")).value.error?.code ===
    "COMPANY_NOT_APPROVED",
);
const requests = (await a.call("/api/v1/admin/companies")).value.items;
const decision = {
  company: requests[0].id,
  revision: requests[0].revision,
  decision: "approved",
};
check(
  "normal user cannot list or approve companies",
  (await b.call("/api/v1/admin/companies")).status === 403 &&
    (await b.call("/api/v1/admin/companies", "PUT", decision)).status === 403,
);
check(
  "admin approves the reviewed company",
  requests.length === 1 &&
    (await a.call("/api/v1/admin/companies", "PUT", decision)).status === 200,
);
const consent = {
  enabled: true,
  photo: false,
  location: false,
  education: false,
  languages: false,
  socials: false,
  courses: false,
  certificates: false,
  cv: true,
  contactRequests: false,
};
check(
  "candidate opts in",
  (
    await forger.call("/api/v1/me/discovery", "PUT", {
      revision: 0,
      preferences: consent,
    })
  ).status === 200,
);
const found = await b.call("/api/v1/employer/candidates");
check(
  "approved company sees opted-in candidates without imported skills",
  found.status === 200 &&
    found.value.items.length === 1 &&
    found.value.items[0].skills.length === 0,
);
await b.call("/api/v1/employer/company", "PUT", {
  ...company,
  name: "Renamed Company",
});
check(
  "renamed company loses access until reviewed again",
  (await b.call("/api/v1/employer/candidates")).status === 403,
);
check(
  "heartbeat",
  (await b.call("/api/v1/me/activity", "POST", {})).status === 200,
);
const account = (
  await pool.query('SELECT password FROM auth_account WHERE "userId"=$1', [
    meA.user.id,
  ])
).rows[0];
check("password is hashed", account.password && account.password !== password);
await assert.rejects(
  pool.query(
    'INSERT INTO auth_account (id,"accountId","providerId","userId","updatedAt") SELECT $1,"accountId","providerId","userId",NOW() FROM auth_account WHERE "userId"=$2 LIMIT 1',
    [crypto.randomUUID(), meA.user.id],
  ),
  (e) => e.code === "23505",
);
check("database auth identity uniqueness", true);
await assert.rejects(
  pool.query('UPDATE player_profile SET "userId"=$1 WHERE "userId"=$2', [
    crypto.randomUUID(),
    meA.user.id,
  ]),
  (e) => e.code === "23503",
);
check("database rejects orphan profile ownership", true);
// Roll back this delete so the two fixture accounts remain usable for further inspection.
const tx = await pool.connect();
try {
  await tx.query("BEGIN");
  await tx.query('UPDATE competition_match SET "winnerUserId"=$1 WHERE id=$2', [
    meA.user.id,
    id,
  ]);
  await tx.query("DELETE FROM app_user WHERE id=$1", [meA.user.id]);
  for (const table of [
    "auth_account",
    "auth_session",
    "player_profile",
    "cloud_progress",
    "case_attempt",
    "accepted_outcome",
    "competition_attempt",
  ])
    check(
      "user deletion cascades " + table,
      (
        await tx.query(
          `SELECT count(*)::int n FROM ${table} WHERE "userId"=$1`,
          [meA.user.id],
        )
      ).rows[0].n === 0,
    );
  check(
    "match winner becomes null on user deletion",
    (
      await tx.query(
        'SELECT "winnerUserId" FROM competition_match WHERE id=$1',
        [id],
      )
    ).rows[0].winnerUserId === null,
  );
  check(
    "case events cascade with their attempt",
    (await tx.query("SELECT count(*)::int n FROM case_event")).rows[0].n === 0,
  );
} finally {
  await tx.query("ROLLBACK");
  tx.release();
}
await pool.end();
console.log(
  "API QA checks:",
  passed,
  "— local PostgreSQL only; Google/Resend not tested.",
);
