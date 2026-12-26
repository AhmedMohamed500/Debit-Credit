// One JSON line per failure. Hosting logs are readable by more people than the
// database, so messages are redacted and Prisma's are dropped: they quote the
// query arguments.
const redact = (value: string) =>
  value
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, "[url]")
    .replace(/[^\s@"'<>]+@[^\s@"'<>]+/g, "[email]")
    .slice(0, 300);
function describe(error: unknown) {
  if (!(error instanceof Error)) return { name: typeof error };
  const extra = error as Error & {
    code?: unknown;
    digest?: unknown;
    meta?: {
      modelName?: unknown;
      driverAdapterError?: { cause?: { originalCode?: unknown } };
    };
  };
  const prisma = error.name.startsWith("Prisma");
  return {
    name: error.name,
    ...(typeof extra.code === "string" ? { code: extra.code } : {}),
    ...(typeof extra.digest === "string" ? { digest: extra.digest } : {}),
    ...(prisma
      ? {
          model: extra.meta?.modelName,
          databaseCode: extra.meta?.driverAdapterError?.cause?.originalCode,
        }
      : { message: redact(error.message) }),
    stack: (error.stack ?? "")
      .split("\n")
      .filter((line) => /^\s+at /.test(line))
      .slice(0, 6)
      .map((line) => redact(line.trim())),
  };
}
export function logError(
  event: string,
  error: unknown,
  context: Record<string, string | undefined> = {},
) {
  console.error(
    JSON.stringify({
      level: "error",
      event,
      time: new Date().toISOString(),
      ...context,
      error: describe(error),
    }),
  );
}
