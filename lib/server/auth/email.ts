import "server-only";
import { emailConfigured } from "../security/env";
// Both languages are sent, because an account has no reliable locale here.
const messages = {
  reset: {
    subject: "إعادة تعيين كلمة المرور | Reset your password",
    ar: "طلبت تغيير كلمة مرور حسابك في Debit & Credit. اضغط الرابط لاختيار كلمة مرور جديدة:",
    en: "You asked to change your Debit & Credit password. Open the link to choose a new one:",
    actionAr: "تغيير كلمة المرور",
    actionEn: "Reset password",
  },
  verify: {
    subject: "تأكيد بريدك الإلكتروني | Verify your email",
    ar: "أكّد بريدك الإلكتروني لحسابك في Debit & Credit:",
    en: "Confirm the email address for your Debit & Credit account:",
    actionAr: "تأكيد البريد",
    actionEn: "Verify email",
  },
};
const ignoreAr = "إذا لم تطلب ذلك فتجاهل هذه الرسالة.",
  ignoreEn = "If you did not request this, ignore this message.";
const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function emailContent(kind: keyof typeof messages, url: string) {
  const m = messages[kind],
    href = escapeHtml(url),
    block = (dir: string, text: string, action: string, ignore: string) =>
      `<div dir="${dir}" style="margin:0 0 28px"><p>${escapeHtml(text)}</p><p><a href="${href}" style="display:inline-block;padding:12px 20px;background:#0b2545;color:#fff;border-radius:8px;text-decoration:none">${action}</a></p><p style="color:#555;font-size:13px">${ignore}</p></div>`;
  return {
    subject: m.subject,
    text: `${m.ar}\n${url}\n${ignoreAr}\n\n${m.en}\n${url}\n${ignoreEn}`,
    html: `<div style="font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.7;color:#111">${block("rtl", m.ar, m.actionAr, ignoreAr)}${block("ltr", m.en, m.actionEn, ignoreEn)}</div>`,
  };
}
export async function sendEmail(
  to: string,
  kind: keyof typeof messages,
  url: string,
) {
  if (!emailConfigured()) throw new Error("EMAIL_UNAVAILABLE");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      ...emailContent(kind, url),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`EMAIL_DELIVERY_FAILED_${response.status}`);
}
