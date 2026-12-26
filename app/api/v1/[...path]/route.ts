import { z } from "zod";
import { competitionIdentityCommand, competitionIdentitySetting, saveCompetitionIdentity } from "@/lib/server/competition/showcase";
import {
  endpoint,
  body,
  requireOrigin,
  limit,
  HttpError,
} from "@/lib/server/security/http";
import { requireUser, requireAdmin } from "@/lib/server/auth/guards";
import {
  ownProfile,
  saveProfile,
  saveCareerEntry,
} from "@/lib/server/profiles/service";
import {
  profileSchema,
  careerEntrySchema,
} from "@/lib/server/profiles/schemas";
import { progressFor, heartbeat } from "@/lib/server/progress/service";
import {
  foundationCommand,
  submitFoundation,
} from "@/lib/server/progress/foundations";
import {
  importSchema,
  importLegacy,
  backupSchema,
  saveBackup,
} from "@/lib/server/migration/service";
import {
  lobby,
  matchmake,
  matchFor,
  matchAction,
  submitMatch,
  leaderboard,
} from "@/lib/server/competition/service";
import {
  overview,
  users,
  usersQuery,
  competitionOverview,
} from "@/lib/server/admin/service";
import { emailConfigured, googleConfigured } from "@/lib/server/security/env";
import { bankSubmission, submitBank } from "@/lib/server/cases/bank";
import { personalFor, savePersonal } from "@/lib/server/profiles/personal";
import { personalCommand } from "@/lib/career/personal";
import { studentFor, submitStudent } from "@/lib/server/progress/student";
import { studentCommand } from "@/lib/student/unit";
import { automaticCvFor } from "@/lib/server/profiles/cv";
import { photoFor, savePhoto } from "@/lib/server/profiles/photo";
import { photoCommand } from "@/lib/career/photo";
import { portfolioCommand } from "@/lib/career/portfolio";
import { excelCommand, excelLeaderboard, excelState, mutateExcel } from "@/lib/server/progress/excel-foundations";
import { showcaseCommand } from "@/lib/career/showcase";
import { showcaseFor, saveShowcase } from "@/lib/server/profiles/showcase";
import { discoveryCommand, companyInput, talentQuery, shortlistCommand, contactCommand } from "@/lib/talent/model";
import { discoveryFor, saveDiscovery, employerAccount, saveCompany, searchCandidates, previewCandidate, shortlistFor, mutateShortlist, candidateCv, requestContact, contactInbox } from "@/lib/server/talent/service";
import {
  portfolioFor,
  savePortfolio,
  certificateFor,
} from "@/lib/server/profiles/portfolio";
import { betaEventSchema, betaFeedbackSchema } from "@/lib/beta/release";
import { statementCommand, statementsFor, submitStatement } from "@/lib/server/progress/financial-statements";
import {
  recordBetaEvent,
  saveBetaFeedback,
} from "@/lib/server/beta/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function handle(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return endpoint(async () => {
    const { path } = await params,
      key = path.join("/"),
      method = request.method;
    if (!["GET", "POST", "PUT"].includes(method))
      throw new HttpError(405, "METHOD_NOT_ALLOWED");
    if (method !== "GET") requireOrigin(request);
    const user = await requireUser(request.headers);
    // Context is a stale-tab guard, never an authentication or ownership source.
    const context = request.headers.get("X-Account-Context");
    if (context && context !== user.id)
      throw new HttpError(409, "ACCOUNT_CHANGED");
    if (method !== "GET")
      await limit(user.id, key, key === "me/progress" ? 120 : 30);
    switch (method + " " + key) {
      case "GET me/excel-foundations": return excelState(user.id);
      case "POST me/excel-foundations": return mutateExcel(user.id, await body(request, excelCommand));
      case "GET competition/excel-foundations": {
        const scope = z.enum(["overall", "stage", "weekly"]).safeParse(new URL(request.url).searchParams.get("scope") ?? "overall");
        if (!scope.success) throw new HttpError(400, "INVALID_SCOPE");
        return excelLeaderboard(user.id, scope.data);
      }
      case "GET me/discovery": return discoveryFor(user.id);
      case "PUT me/discovery": return saveDiscovery(user.id, await body(request, discoveryCommand));
      case "GET me/contact-requests": return contactInbox(user.id);
      case "GET employer/account": return employerAccount(user.id);
      case "PUT employer/company": return saveCompany(user.id, await body(request, companyInput));
      case "GET employer/candidates": {
        await limit(user.id, "talent-search", 60);
        const parsed = talentQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
        if (!parsed.success) throw new HttpError(400, "INVALID_INPUT");
        return searchCandidates(user.id, parsed.data);
      }
      case "GET employer/shortlist": return shortlistFor(user.id);
      case "PUT employer/shortlist": return mutateShortlist(user.id, await body(request, shortlistCommand));
      case "POST employer/contact": return requestContact(user.id, await body(request, contactCommand));
      case "GET me":
        return {
          user: {
            id: user.id,
            email: user.email,
            emailVerified: user.emailVerified,
            role: user.role,
          },
          profile: await ownProfile(user.id),
          capabilities: {
            google: googleConfigured(),
            email: emailConfigured(),
          },
          personalComplete: Boolean((await personalFor(user.id)).data),
        };
      case "GET me/personal":
        return personalFor(user.id);
      case "GET me/photo":
        return photoFor(user.id);
      case "GET me/portfolio":
        return portfolioFor(user.id);
      case "GET me/showcase":
        return showcaseFor(user.id);
      case "PUT me/showcase":
        return saveShowcase(user.id, await body(request, showcaseCommand));
      case "PUT me/portfolio":
        return savePortfolio(
          user.id,
          await body(request, portfolioCommand, 950_000),
        );
      case "PUT me/photo":
        return savePhoto(user.id, await body(request, photoCommand));
      case "GET me/cv":
        return automaticCvFor(user.id, new URL(request.url).searchParams.get("role"));
      case "PUT me/personal":
        return savePersonal(
          user.id,
          user.email,
          await body(request, personalCommand),
        );
      case "GET me/student-unit":
        return studentFor(user.id);
      case "POST me/student-unit":
        return submitStudent(user.id, await body(request, studentCommand));
      case "GET me/financial-statements":
        return statementsFor(user.id);
      case "POST me/financial-statements":
        return submitStatement(user.id, await body(request, statementCommand, 4096));
      case "GET me/profile":
        return ownProfile(user.id);
      case "PUT me/profile":
        return saveProfile(user.id, await body(request, profileSchema));
      case "GET me/progress":
        return progressFor(user.id);
      case "POST me/progress":
        return submitFoundation(
          user.id,
          await body(request, foundationCommand),
        );
      case "PUT me/progress":
        return saveBackup(user.id, await body(request, backupSchema));
      case "PUT me/career-entry":
        return saveCareerEntry(user.id, await body(request, careerEntrySchema));
      case "POST me/bank":
        return submitBank(user.id, await body(request, bankSubmission));
      case "POST me/activity":
        await body(request, z.object({}).strict());
        return heartbeat(user.id);
      case "POST me/beta-event":
        return recordBetaEvent(user.id, await body(request, betaEventSchema));
      case "POST me/beta-feedback":
        return saveBetaFeedback(
          user.id,
          await body(request, betaFeedbackSchema),
        );
      case "POST migration/legacy":
        return importLegacy(user.id, await body(request, importSchema, 524288));
      case "GET me/competition-identity": return competitionIdentitySetting(user.id);
      case "PUT me/competition-identity": return saveCompetitionIdentity(user.id,await body(request,competitionIdentityCommand));
      case "GET competition/lobby":
        return lobby(user.id);
      case "POST competition/matchmake":
        await body(request, z.object({}).strict());
        return matchmake(user.id);
      case "GET competition/leaderboard": {
        const league = z
          .enum(["foundation", "practical", "general"])
          .safeParse(
            new URL(request.url).searchParams.get("league") ?? "foundation",
          );
        if (!league.success) throw new HttpError(400, "INVALID_LEAGUE");
        return leaderboard(league.data);
      }
      case "GET admin/overview":
        await requireAdmin(request.headers);
        return overview();
      case "GET admin/users": {
        await requireAdmin(request.headers);
        const result = usersQuery.safeParse(
          Object.fromEntries(new URL(request.url).searchParams),
        );
        if (!result.success) throw new HttpError(400, "INVALID_INPUT");
        return users(result.data);
      }
      case "GET admin/competition":
        await requireAdmin(request.headers);
        return competitionOverview();
    }
    if (method === "GET" && path[0] === "employer" && path[1] === "candidates" && z.string().uuid().safeParse(path[2]).success) {
      if (path.length === 3) return previewCandidate(user.id, path[2]);
      if (path.length === 4 && path[3] === "cv") return candidateCv(user.id, path[2]);
    }
    if (
      method === "GET" &&
      path.length === 3 &&
      path[0] === "me" &&
      path[1] === "certificates" &&
      z.string().uuid().safeParse(path[2]).success
    )
      return certificateFor(user.id, path[2]);
    if (
      path[0] === "competition" &&
      path[1] === "matches" &&
      z.string().uuid().safeParse(path[2]).success
    ) {
      if (method === "GET" && path.length === 3)
        return matchFor(user.id, path[2]);
      if (method === "POST" && path.length === 4 && path[3] === "submit")
        return submitMatch(user.id, path[2], await body(request, matchAction));
    }
    throw new HttpError(404, "NOT_FOUND");
  });
}
export const GET = handle;
export const POST = handle;
export const PUT = handle;
