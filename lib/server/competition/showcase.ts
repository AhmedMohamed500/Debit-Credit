import "server-only";
import { z } from "zod";
import { db, json } from "../db/client";
import { photoFor } from "../profiles/photo";
import { foundationState } from "../progress/foundations";
import { studentFor } from "../progress/student";
import { statementsFor } from "../progress/financial-statements";
import { studentJourney } from "@/lib/student/journey";
import { foundationPracticeEvidence } from "@/lib/career/foundation-practice";
import { calculatePassport } from "@/lib/career/evidence";
import { migrateSkillEvidence } from "@/lib/career/repository";
import { canShowMatchIdentity } from "@/lib/platform/match-identity-policy";
import { skillCatalog } from "@/lib/career/catalog";

// Separate, reversible match-only consent; no impact on employer, portfolio or ranking.
const domain = "competition-identity-v12";
export const competitionIdentityCommand = z
  .object({ enabled: z.boolean() })
  .strict();
export async function competitionIdentitySetting(userId: string) {
  const row = await db().cloudProgress.findUnique({
    where: { userId_domain: { userId, domain } },
  });
  return {
    enabled: (row?.data as { enabled?: unknown } | null)?.enabled === true,
  };
}
export async function saveCompetitionIdentity(
  userId: string,
  input: z.infer<typeof competitionIdentityCommand>,
) {
  await db().cloudProgress.upsert({
    where: { userId_domain: { userId, domain } },
    create: {
      userId,
      domain,
      data: json(input),
      revision: 1,
      provenance: "SERVER",
    },
    update: {
      data: json(input),
      revision: { increment: 1 },
      provenance: "SERVER",
    },
  });
  return { enabled: input.enabled };
}
// Call only AFTER match membership is checked. No contact, CV, private files,
// scores, local first-shift progress or arbitrary user-supplied achievement data.
export async function matchIdentity(viewer: string, playerId: string) {
  const optedIn =
    viewer === playerId
      ? false
      : (await competitionIdentitySetting(playerId)).enabled;
  if (!canShowMatchIdentity(viewer, playerId, optedIn)) return null;
  const [photo, foundation, student, statements, outcomes, skillRows] =
    await Promise.all([
      photoFor(playerId),
      foundationState(playerId),
      studentFor(playerId),
      statementsFor(playerId),
      db().acceptedOutcome.findMany({
        where: { userId: playerId, domain: "foundations" },
        select: { domain: true, outcomeKey: true, data: true, createdAt: true },
      }),
      db().skillEvidenceCloud.findMany({
        where: { userId: playerId, source: "SERVER" },
        select: { data: true },
      }),
    ]);
  const journey = studentJourney({
    locale: "en",
    pathname: "/en/journey",
    personalComplete: true,
    foundationCompleted: foundation.data.completedMissionIds,
    accepted: student.data.accepted,
    statementAccepted: statements.data.accepted,
    shiftMissionIds: [],
  });
  const evidence = [
    ...foundationPracticeEvidence(playerId, outcomes),
    ...migrateSkillEvidence(skillRows.map((x) => x.data)).filter(
      (x) => x.localCandidateId === playerId,
    ),
  ];
  const passport = calculatePassport([
    ...new Map(evidence.map((item) => [item.evidenceId, item])).values(),
  ]);
  return {
    photo: photo.data?.image ?? null,
    buildings: journey.learningStages.filter(
      (stage) => stage.authority !== "local-practice" && stage.done,
    ).length,
    skills: passport
      .filter((skill) => skill.status !== "unassessed")
      .slice(0, 4)
      .map((skill) => ({
        label: skillCatalog[skill.skillId].label,
        status: skill.status,
      })),
  };
}
