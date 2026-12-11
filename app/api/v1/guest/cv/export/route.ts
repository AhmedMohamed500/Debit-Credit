import { z } from "zod";
import { body, HttpError, respond } from "@/lib/server/security/http";
import { exportCvBlocks } from "@/lib/server/profiles/cv-export";

export const runtime = "nodejs";
const line = z.string().trim().min(1).max(320).refine((value) =>
  !/[\p{Cc}\p{Cf}\p{Script=Arabic}]/u.test(value));
const sections = z.object({
  format: z.enum(["pdf", "docx"]),
  header: z.array(line).min(1).max(4),
  sections: z.array(z.object({
    heading: line.max(80),
    lines: z.array(line).min(1).max(14),
  }).strict()).max(9),
}).strict();
let pending = 0;

export async function POST(request: Request) {
  try {
    // Browser-bound, bounded document creation. There is no account lookup.
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (request.headers.get("sec-fetch-site") !== "same-origin" || !origin || !host ||
        !["https://" + host, "http://" + host].includes(origin))
      throw new HttpError(403, "ORIGIN_REJECTED");
    const input = await body(request, sections, 12_000);
    if (pending >= 4) throw new HttpError(503, "EXPORT_BUSY");
    pending++;
    try {
      const file = await exportCvBlocks([
        { id: "contact", header: true, lines: input.header },
        ...input.sections.map(({ heading, lines }, index) => ({ id: String(index), heading, lines })),
      ], input.header[0], input.format);
      return new Response(new Uint8Array(file.bytes), { headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      } });
    } finally {
      pending--;
    }
  } catch (error) {
    if (error instanceof HttpError)
      return respond({ error: { code: error.code } }, error.status);
    return respond({ error: { code: "SERVICE_UNAVAILABLE" } }, 503);
  }
}
