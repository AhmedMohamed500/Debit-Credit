import {
  acceptedStudentStepIds, emptyStudentState, gradeStudent, stepIds,
  type StudentCommand, type StudentState,
} from "./unit";
import {
  canonicalStatementIds, gradeStatements, type StatementMissionId,
} from "./financial-statements";

const studentKey = "debit-credit-guest-student-v1";
const statementKey = "debit-credit-guest-statements-v1";
export const guestPracticeChanged = "debit-credit-guest-practice-changed";

export function readPractice<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function writePractice<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(guestPracticeChanged));
    return true;
  } catch {
    return false;
  }
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

export function readGuestStudent(): StudentState {
  const saved = readPractice<Partial<StudentState>>(studentKey, {});
  return { ...emptyStudentState(), accepted: acceptedStudentStepIds(strings(saved.accepted)) };
}

export function submitGuestStudent(command: StudentCommand, state: StudentState, free: boolean) {
  const now = new Date().toISOString();
  const premises = free ? stepIds.slice(0, stepIds.indexOf(command.step)) : state.accepted;
  const { correct } = gradeStudent({ ...emptyStudentState(), accepted: premises }, command, now);
  const latest = readGuestStudent();
  const accepted = acceptedStudentStepIds([
    ...latest.accepted, ...state.accepted, ...(correct ? [command.step] : []),
  ]);
  const data = { ...state, accepted, completedAt: accepted.length === stepIds.length ? now : null };
  const persisted = writePractice(studentKey, data);
  return { data, revision: command.revision + 1, correct, persisted, evidence: [] };
}

export function readGuestStatements() {
  return canonicalStatementIds(strings(readPractice<unknown>(statementKey, [])));
}

export function submitGuestStatements(
  mission: StatementMissionId,
  answers: Record<string, string | number>,
  current: StatementMissionId[],
  revision: number,
) {
  const feedback = gradeStatements(mission, answers);
  const accepted = canonicalStatementIds([
    ...readGuestStatements(), ...current, ...(feedback.correct ? [mission] : []),
  ]);
  const persisted = writePractice(statementKey, accepted);
  return { ...feedback, data: { accepted }, revision: revision + 1, eligible: true, persisted };
}
