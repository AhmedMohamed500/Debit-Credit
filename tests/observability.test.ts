import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/db/client", () => ({ db: vi.fn() }));
import { endpoint, HttpError } from "@/lib/server/security/http";
import { logError } from "@/lib/server/observability/log";
import { emailContent } from "@/lib/server/auth/email";
afterEach(() => vi.restoreAllMocks());
const capture = () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => {});
  return () => spy.mock.calls.map(([line]) => String(line));
};
describe("failure logging", () => {
  it("records the cause and gives the user only a matching ID", async () => {
    const lines = capture();
    const response = await endpoint(
      async () => {
        throw new Error("boom for ali@example.com at postgres://u:p@host/db");
      },
      new Request("https://site.test/api/v1/me?token=secret-token"),
    );
    const body = await response.json(),
      entry = JSON.parse(lines()[0]);
    expect(response.status).toBe(503);
    expect(Object.keys(body.error).sort()).toEqual(["code", "requestId"]);
    expect(entry).toMatchObject({
      event: "api.failed",
      requestId: body.error.requestId,
      route: "/api/v1/me",
      method: "GET",
    });
    expect(lines()[0]).not.toMatch(/ali@|u:p|secret-token/);
  });
  it("never copies Prisma messages, which quote query arguments", () => {
    const lines = capture();
    const error = Object.assign(new Error("Invalid create() private-value"), {
      name: "PrismaClientKnownRequestError",
      code: "P2002",
      meta: { modelName: "User" },
    });
    logError("api.failed", error);
    expect(lines()[0]).not.toContain("private-value");
    expect(JSON.parse(lines()[0]).error).toMatchObject({
      code: "P2002",
      model: "User",
    });
  });
  it("does not log expected refusals", async () => {
    const lines = capture();
    const response = await endpoint(async () => {
      throw new HttpError(403, "FORBIDDEN");
    });
    expect(response.status).toBe(403);
    expect(lines()).toEqual([]);
  });
});
describe("account email", () => {
  it("escapes the link and keeps it usable in both languages", () => {
    const url = 'https://site.test/r?a=1&b="><script>';
    const content = emailContent("reset", url);
    expect(content.html).not.toContain("<script>");
    expect(content.html.match(/href="https:\/\/site\.test/g)).toHaveLength(2);
    expect(content.text).toContain(url);
  });
});
