import type { Instrumentation } from "next";
import { logError } from "@/lib/server/observability/log";
// Page and layout failures. The route pattern is logged instead of the real
// path, which can carry reset or sharing tokens.
export const onRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) =>
  logError("page.failed", error, {
    method: request.method,
    route: context.routePath,
    routeType: context.routeType,
  });
