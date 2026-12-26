import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/db/client", () => ({
  db: vi.fn(),
  serial: vi.fn(),
  json: (value: unknown) => value,
}));
import {
  closeUnfinished,
  matchExpired,
  MATCH_LIFETIME_MS,
} from "@/lib/server/competition/service";
const player = (userId: string, submitted: boolean) => ({
  userId,
  submittedAt: submitted ? new Date() : null,
  score: submitted ? 40 : null,
});
describe("unfinished competition matches", () => {
  it("gives the result to the only player who answered", () => {
    expect(closeUnfinished([player("a", false), player("b", true)])).toEqual({
      status: "COMPLETED",
      winnerUserId: "b",
    });
  });
  it("voids a match nobody answered", () => {
    expect(closeUnfinished([player("a", false), player("b", false)])).toEqual({
      status: "CANCELLED",
      winnerUserId: null,
    });
  });
  it("expires exactly at the published deadline", () => {
    const created = new Date("2026-01-01T00:00:00.000Z"),
      deadline = created.getTime() + MATCH_LIFETIME_MS;
    expect(matchExpired(created, deadline - 1)).toBe(false);
    expect(matchExpired(created, deadline)).toBe(true);
  });
});
