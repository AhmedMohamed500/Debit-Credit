import type { Locale } from "@/types";

export function LandingQuestions({ locale, route, experience, start, employer, cv }: {locale: Locale; route: (path: string) => string; experience: string; start: string; employer: string; cv: string}) {
  const t = (a: string, e: string) => locale === "ar" ? a : e;
  const questions = [
    [t("هل المنصة مناسبة للمبتدئين؟", "Can beginners use the platform?"), t("أيوه. تقدر تبدأ بأساسيات الحسابات والمدين والدائن والقيود، بأمثلة وتمارين.", "Yes. Start with account fundamentals, debits and credits, and journal entries with worked examples."), route("/journey")],
    [t("هل المنصة مناسبة للمحاسبين العاملين؟", "Is it useful for working accountants?"), t("تقدر تراجع حسابًا محددًا أو تختار تحديًا فرديًا على مهارة زي التسوية البنكية.", "You can review a specific account or try an individual challenge such as bank reconciliation."), route("/game/bank-reconciliation")],
    [t("هل التدريب عملي أم نظري؟", "Is the learning practical or theoretical?"), t("فيه شرح وتمارين. تجربة واقع المحاسبة تستخدم مستندات وقيودًا لشركة افتراضية.", "It includes lessons and exercises. Accounting Reality uses documents and entries from a simulated company."), experience],
    [t("ما هي مدينة الحسابات؟", "What is Accounting City?"), t("دليل تفاعلي لفهم الحسابات وطبيعتها واستخدامها، مع روابط للتدريبات المرتبطة بها.", "An interactive guide to accounts, their purpose and related practice."), route("/account-guide")],
    [t("كيف يعمل نظام التحديات؟", "How do challenges work?"), t("حل حالة وراجع النتيجة والتغذية الراجعة. الترتيب والمنافسة الرسمية يحتاجان حسابًا.", "Solve a case and review the feedback. Official competition and standings require an account."), route("/competition")],
    [t("كيف أنشئ سيرتي الذاتية؟", "How do I create a CV?"), t("افتح أداة السيرة، أضف بياناتك وراجع النسخة الإنجليزية، ثم اختر صيغة التصدير المتاحة.", "Open the CV tool, enter your details, review the English CV and choose an available export format."), cv],
    [t("هل يمكن للشركات مراجعة ملفي المهني؟", "Can employers review my career profile?"), t("المراجعة تعتمد على خيارات المشاركة وموافقتك. ديمو الشركات يستخدم شخصيات خيالية.", "Review depends on your sharing settings and consent. The employer demo uses fictional candidates."), employer],
    [t("هل يمكن تجربة المنصة مجانًا؟", "Can I try the platform for free?"), t("فيه تدريب مجاني تقدر تبدأه من غير تسجيل.", "You can open a free practice exercise without registering."), start],
  ] as const;
  return <section className="ol-faq ol-shell" id="faq" aria-labelledby="ol-faq-title">
    <h2 id="ol-faq-title">{t("الأسئلة الشائعة", "Frequently asked questions")}</h2>
    <div>{questions.map(([question, answer, href]) => <details key={question}><summary>{question}</summary><p>{answer} <a href={href}>{t("افتح القسم", "Open the relevant area")}</a></p></details>)}</div>
  </section>;
}
