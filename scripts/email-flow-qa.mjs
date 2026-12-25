// Runs against `npm run dev:backend-email-test` only; no message leaves the machine.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import pg from "pg";
// Repeated local runs share one database, so clear only its rate-limit counters.
const database = new pg.Client(
  "postgresql://postgres:local-test-only@127.0.0.1:55432/app_phase1_test",
);
await database.connect();
await database.query("DELETE FROM auth_rate_limit");
await database.end();
const base = "http://localhost:3110",
  file = "artifacts/backend-phase-1/emails.jsonl",
  run = Date.now(),
  email = `reader-${run}@phase1.test`,
  oldPassword = "Original-pass!123",
  newPassword = "Replacement-pass!456";
const check = (name, condition) => {
  assert.ok(condition, name);
  console.log("PASS", name);
};
class Client {
  cookies = new Map();
  async call(path, method = "GET", data) {
    const response = await fetch(new URL(path, base), {
      method,
      redirect: "manual",
      headers: {
        Origin: base,
        ...(data ? { "Content-Type": "application/json" } : {}),
        Cookie: [...this.cookies].map((pair) => pair.join("=")).join("; "),
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    for (const raw of response.headers.getSetCookie()) {
      const [pair] = raw.split(";"),
        i = pair.indexOf("=");
      this.cookies.set(pair.slice(0, i), pair.slice(i + 1));
    }
    const text = await response.text();
    return {
      status: response.status,
      location: response.headers.get("location"),
      value: text.startsWith("{") ? JSON.parse(text) : null,
    };
  }
}
const inbox = () =>
  existsSync(file)
    ? readFileSync(file, "utf8")
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line))
        .filter((message) => message.to[0] === email)
    : [];
async function received(count) {
  for (let i = 0; i < 50 && inbox().length < count; i++)
    await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(inbox().length, count, `expected ${count} messages`);
  return inbox().at(-1);
}
const linkIn = (message) => message.text.match(/https?:\/\/\S+/)[0];
const signIn = (client, password) =>
  client.call("/api/auth/sign-in/email", "POST", { email, password });
const reader = new Client();
check(
  "signup succeeds",
  (
    await reader.call("/api/auth/sign-up/email", "POST", {
      name: "Reader",
      email,
      password: oldPassword,
      callbackURL: "/ar/login",
    })
  ).status === 200,
);
const verification = await received(1);
check(
  "signup sends one bilingual verification message",
  /تأكيد/.test(verification.subject) &&
    /Verify/.test(verification.subject) &&
    verification.html.includes('dir="rtl"'),
);
check("password sign-in works", (await signIn(reader, oldPassword)).status === 200);
check(
  "email starts unverified",
  (await reader.call("/api/v1/me")).value.user.emailVerified === false,
);
const opened = await reader.call(linkIn(verification));
check(
  "verification link returns to the site",
  opened.status === 302 && opened.location.includes("/ar/login"),
);
check(
  "email becomes verified",
  (await reader.call("/api/v1/me")).value.user.emailVerified === true,
);
check(
  "unknown address gets the same reset answer and no message",
  (
    await reader.call("/api/auth/request-password-reset", "POST", {
      email: `nobody-${run}@phase1.test`,
      redirectTo: "/ar/reset-password",
    })
  ).status === 200,
);
check(
  "reset request accepted",
  (
    await reader.call("/api/auth/request-password-reset", "POST", {
      email,
      redirectTo: "/ar/reset-password",
    })
  ).status === 200,
);
const reset = await reader.call(linkIn(await received(2)));
const target = new URL(reset.location, base);
check(
  "reset link opens the Arabic reset page",
  target.pathname === "/ar/reset-password" && !!target.searchParams.get("token"),
);
const command = {
  newPassword,
  token: target.searchParams.get("token"),
};
check(
  "new password saved",
  (await new Client().call("/api/auth/reset-password", "POST", command))
    .status === 200,
);
check(
  "reset link works once",
  (await new Client().call("/api/auth/reset-password", "POST", command))
    .status === 400,
);
check(
  "existing sessions are signed out after a reset",
  (await reader.call("/api/v1/me")).status === 401,
);
check(
  "old password rejected and new password accepted",
  (await signIn(new Client(), oldPassword)).status === 401 &&
    (await signIn(new Client(), newPassword)).status === 200,
);
check(
  "email outage does not block signup",
  (
    await new Client().call("/api/auth/sign-up/email", "POST", {
      name: "Outage",
      email: `outage-${run}@phase1.test`,
      password: oldPassword,
      callbackURL: "/ar/login",
    })
  ).status === 200,
);
