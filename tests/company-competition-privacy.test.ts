import { beforeEach, expect, it, vi } from "vitest";
import { matchFor } from "@/lib/server/competition/service";
import { saveCompetitionIdentity } from "@/lib/server/competition/showcase";

const fixture = vi.hoisted(() => {
  const consent = new Map<string, { enabled: boolean }>();
  const players = ["a", "b"].map((userId) => ({
    userId,
    score: userId === "a" ? 90 : 50,
    submittedAt: new Date(),
    inspected: [userId + "-doc"],
    user: { profile: { displayName: userId, handle: userId, avatar: "blue" } },
  }));
  const match = {
    id: "match",
    status: "PLAYING",
    league: "foundation",
    issuedFor: "2026-12-25",
    winnerUserId: "a",
    players,
  };
  const photoFor = vi.fn(async (userId: string) => ({
    data: { image: userId + "-photo" },
  }));
  return { consent, match, photoFor };
});
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/db/client", () => ({
  json: (data: unknown) => data,
  db: () => ({
    competitionMatch: { findUnique: async () => fixture.match },
    playerProfile: {
      findUniqueOrThrow: async () => ({
        displayName: "Student",
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    },
    acceptedOutcome: { findMany: async () => [] },
    skillEvidenceCloud: { findMany: async () => [] },
    cloudProgress: {
      findUnique: async ({
        where,
      }: {
        where: { userId_domain: { userId: string } };
      }) => ({ data: fixture.consent.get(where.userId_domain.userId) }),
      upsert: async ({
        create,
      }: {
        create: { userId: string; data: { enabled: boolean } };
      }) => fixture.consent.set(create.userId, create.data),
    },
  }),
}));
vi.mock("@/lib/server/profiles/photo", () => ({ photoFor: fixture.photoFor }));
vi.mock("@/lib/server/progress/foundations", () => ({
  foundationState: async () => ({
    data: { completedMissionIds: [], bossCompleted: false },
  }),
}));
vi.mock("@/lib/server/progress/student", () => ({
  studentFor: async () => ({ data: { accepted: [] } }),
}));
vi.mock("@/lib/server/progress/financial-statements", () => ({
  statementsFor: async () => ({ data: { accepted: [] } }),
}));

beforeEach(() => {
  fixture.consent.clear();
  fixture.photoFor.mockClear();
  fixture.match.status = "PLAYING";
  fixture.match.players[1].submittedAt = new Date();
});

it("rejects nonmembers before fetching player photos", async () => {
  await expect(matchFor("outsider", "match")).rejects.toMatchObject({
    status: 404,
  });
  expect(fixture.photoFor).not.toHaveBeenCalled();
});

it("checks each player's consent again when reopening a completed match", async () => {
  fixture.match.status = "COMPLETED";
  const reopen = () => matchFor("b", "match");
  expect((await reopen()).players[0].showcase).toBeNull();
  await saveCompetitionIdentity("a", { enabled: true });
  expect((await reopen()).players[0].showcase).toEqual({
    photo: "a-photo",
    buildings: 0,
    skills: [],
  });
  expect((await matchFor("a", "match")).players[1].showcase).toBeNull();
  await saveCompetitionIdentity("a", { enabled: false });
  expect((await reopen()).players[0].showcase).toBeNull();
});

it("seals both scores and the winner until completion and isolates inspected documents", async () => {
  for (const viewer of ["a", "b"]) {
    const pending = await matchFor(viewer, "match");
    expect(pending.inspected).toEqual([viewer + "-doc"]);
    expect(pending.winnerUserId).toBeNull();
    expect(pending.players.map((player) => player.score)).toEqual([null, null]);
  }
  fixture.match.status = "COMPLETED";
  const result = await matchFor("b", "match");
  expect(result.players.map((player) => player.score)).toEqual([90, 50]);
  expect(result.winnerUserId).toBe("a");
});
