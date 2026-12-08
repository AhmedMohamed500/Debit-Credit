import "server-only";
import { z } from "zod";
import { roleIds, roleCatalog } from "@/lib/career/catalog";
import type { SkillEvidence } from "@/lib/career/model";
import { bootcampMissionIds } from "@/lib/bootcamp/catalog";
import { migrateBootcampState } from "@/lib/bootcamp/engine";
import { isPersonalRecord } from "@/lib/career/personal";
import {
  canonicalStatementIds,
  gradeStatements,
  nextStatementMission,
  statementMissionIds,
  statementsDomain,
  type StatementMissionId,
} from "@/lib/student/financial-statements";
import { db, json, serial, type Transaction } from "../db/client";
import { saveAutomaticCloudCv } from "../profiles/cv";
import { PERSONAL_DOMAIN } from "../profiles/personal";
import { HttpError } from "../security/http";
import { stepIds, type StudentState } from "@/lib/student/unit";

export const statementCommand = z.object({
  commandId: z.string().uuid(),
  revision: z.number().int().nonnegative(),
  mission: z.enum(statementMissionIds),
  answers: z.record(
    z.string().regex(/^[a-z][a-zA-Z-]{0,39}$/),
    z.union([z.string().max(40), z.number().int().min(-1e9).max(1e9)]),
  ).refine((answers) => Object.keys(answers).length <= 20),
}).strict();

type StatementCommand = z.infer<typeof statementCommand>;
type Data = { accepted: StatementMissionId[]; attempts: Partial<Record<StatementMissionId, number>> };

function stateOf(value: unknown): Data {
  const data = value as Partial<Data> | null;
  return {
    accepted: canonicalStatementIds(Array.isArray(data?.accepted) ? data.accepted : []),
    attempts: data?.attempts ?? {},
  };
}

function sameAnswers(a: unknown, b: StatementCommand["answers"]) {
  if (!a || typeof a !== "object" || Array.isArray(a)) return false;
  const previous = a as Record<string, unknown>;
  return Object.keys(previous).length === Object.keys(b).length &&
    Object.entries(b).every(([key, value]) => previous[key] === value);
}

const whereFor = (userId: string, domain: string) => ({
  userId_domain: { userId, domain },
});

async function canTrain(tx: Pick<Transaction, "cloudProgress">, userId: string) {
  const [foundations, unit] = await Promise.all([
    tx.cloudProgress.findUnique({ where: whereFor(userId, "foundations") }),
    tx.cloudProgress.findUnique({ where: whereFor(userId, "student-unit1") }),
  ]);
  const foundationIds = migrateBootcampState(foundations?.data).completedMissionIds;
  const unitIds = (unit?.data as Partial<StudentState> | undefined)?.accepted ?? [];
  const throughTrialBalance = stepIds.slice(0, stepIds.indexOf("trial-balance") + 1);
  return bootcampMissionIds.every((id) => foundationIds.includes(id)) &&
    throughTrialBalance.every((id) => unitIds.includes(id));
}

export async function statementsFor(userId: string) {
  const [row, eligible] = await Promise.all([
    db().cloudProgress.findUnique({ where: whereFor(userId, statementsDomain) }),
    canTrain(db(), userId),
  ]);
  return { data: stateOf(row?.data), revision: row?.revision ?? 0, eligible };
}

async function recordEvidence(tx: Transaction, userId: string, data: Data) {
  const attempts = statementMissionIds.reduce((sum, id) => sum + (data.attempts[id] ?? 0), 0);
  const evidence: SkillEvidence = {
    version: 1,
    projectionVersion: 2,
    evidenceId: `${statementsDomain}/case/financial-statements`,
    localCandidateId: userId,
    activityId: `${statementsDomain}/case`,
    activityType: "case",
    chapterId: 0,
    missionId: statementsDomain,
    skillId: "financial-statements",
    roleRelevance: roleIds.filter((role) => (roleCatalog[role].skills["financial-statements"] ?? 0) > 0),
    difficulty: 1,
    score: 100,
    accuracy: 100,
    firstAttemptCorrect: attempts === statementMissionIds.length,
    attempts,
    hintsUsed: 0,
    independentCompletion: false,
    criticalErrors: 0,
    completedAt: new Date().toISOString(),
    source: "mission",
    assessmentIntegrity: "practice",
    titleAr: "إعداد ومراجعة قوائم مالية في محاكاة تدريبية",
    titleEn: "Prepared and reviewed financial statements in a training simulation",
    caseId: `${statementsDomain}/case`,
    scenarioVersion: 1,
    rubricVersion: 1,
    inspectedEvidence: ["adjusted-trial-balance-v1"],
  };
  await tx.skillEvidenceCloud.upsert({
    where: { userId_evidenceKey: { userId, evidenceKey: evidence.evidenceId } },
    create: {
      userId,
      evidenceKey: evidence.evidenceId,
      skillId: evidence.skillId,
      strength: "practiced",
      source: "SERVER",
      data: json(evidence),
    },
    update: {},
  });
  await saveAutomaticCloudCv(tx, userId);
}

export async function submitStatement(userId: string, command: StatementCommand) {
  return serial(async (tx) => {
    const [personal, row, previous] = await Promise.all([
      tx.cloudProgress.findUnique({ where: whereFor(userId, PERSONAL_DOMAIN) }),
      tx.cloudProgress.findUnique({ where: whereFor(userId, statementsDomain) }),
      tx.missionAttempt.findUnique({ where: { userId_commandId: { userId, commandId: command.commandId } } }),
    ]);
    if (!isPersonalRecord(personal?.data))
      throw new HttpError(409, "PERSONAL_DETAILS_REQUIRED");

    const state = stateOf(row?.data);
    const revision = row?.revision ?? 0;
    const grade = gradeStatements(command.mission, command.answers);
    if (previous) {
      if (previous.missionId !== statementsDomain || previous.taskId !== command.mission ||
        !sameAnswers(previous.answers, command.answers))
        throw new HttpError(409, "COMMAND_PAYLOAD_CHANGED");
      return { data: state, revision, eligible: true, correct: previous.correct, incorrect: grade.incorrect };
    }
    if (revision !== command.revision)
      throw new HttpError(409, "REVISION_CONFLICT");
    if (!(await canTrain(tx, userId)) || nextStatementMission(state.accepted) !== command.mission)
      throw new HttpError(409, "STEP_LOCKED");

    state.attempts[command.mission] = (state.attempts[command.mission] ?? 0) + 1;
    if (grade.correct) state.accepted.push(command.mission);
    await tx.missionAttempt.create({
      data: { userId, commandId: command.commandId, missionId: statementsDomain, taskId: command.mission, answers: json(command.answers), correct: grade.correct },
    });
    const saved = await tx.cloudProgress.upsert({
      where: whereFor(userId, statementsDomain),
      create: { userId, domain: statementsDomain, revision: 1, provenance: "SERVER", data: json(state) },
      update: { revision: { increment: 1 }, provenance: "SERVER", data: json(state) },
    });
    if (grade.correct && state.accepted.length === statementMissionIds.length)
      await recordEvidence(tx, userId, state);
    return { data: state, revision: saved.revision, eligible: true, ...grade };
  });
}
