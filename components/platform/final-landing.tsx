import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BookOpen, Building2, ChartNoAxesCombined, Check,
  Bookmark, BriefcaseBusiness, CirclePlay, ClipboardCheck, ExternalLink, FileCheck2, FileDown, FileSpreadsheet, FileText, FolderOpen, Gamepad2,
  GraduationCap, Landmark, Layers3, Mail, Medal, Play, Route, Scale, Search,
  Target, Trophy, UserRound, UsersRound,
} from "lucide-react";
import { AuthCTA } from "@/components/cloud/auth-cta";
import { bootcampMissionIds } from "@/lib/bootcamp/catalog";
import { statementMissionIds } from "@/lib/student/financial-statements";
import { stepIds } from "@/lib/student/unit";
import type { Locale } from "@/types";

const levelLinks = [
  ["أساسيات المحاسبة", "Accounting Foundations", "/bootcamp?mission=business-world", BookOpen],
  ["دورة المستندات", "Document Cycle", "/game/student?focus=document-control", FileText],
  ["القيود اليومية", "Journal Entries", "/game/student?focus=journal-service", FileCheck2],
  ["دفتر الأستاذ", "General Ledger", "/game/student?focus=ledger-cash", Landmark],
  ["ميزان المراجعة", "Trial Balance", "/game/student?focus=trial-balance", Scale],
  ["القوائم المالية", "Financial Statements", "/bootcamp/financial-statements?mission=classify-balances", ChartNoAxesCombined],
  ["المراجعة والتحليل", "Review & Analysis", "/game/student?focus=classification-error", Search],
  ["مشروع شركة متكامل", "Integrated Company Project", "/game/first-shift", Trophy],
] as const;
const asset = (name: string) => `/landing/final-v2/${name}.webp`;

export function FinalLanding({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const say = (a: string, en: string) => ar ? a : en;
  const href = (path: string) => `/${locale}${path}`;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const stats = [
    [Trophy, say("تجربة متكاملة", "One connected experience"), say("تعلم · تطبيق · منافسة · مسار مهني", "Learn · practise · compete · build your career")],
    [BookOpen, levelLinks.length, say("مستويات تدريبية", "Training levels")],
    [Target, bootcampMissionIds.length + stepIds.length + statementMissionIds.length, say("مهمة محاسبية بتقييم على الخادم", "Server-assessed accounting missions")],
    [UsersRound, 5, say("محطات ممارسة في أول وردية", "First Shift practice checkpoints")],
  ] as const;
  const features = [
    [FileSpreadsheet, "Excel Lab", "Excel Lab", say("خمس مراحل في أوراق عمل تفاعلية، بصيغ مدعومة وفحص التوازن وحفظ التقدم.", "Five interactive workbook stages with supported formulas, balance checks and saved progress."), "/bootcamp/excel-foundations"],
    [Building2, "مدينة الحسابات", "Account City", say("ابحث في دليل الحسابات وافهم طبيعة الحساب وأثر المدين والدائن.", "Search the account reference and understand normal balances and debit and credit movements."), "/account-guide"],
    [Trophy, "المنافسات والتحديات", "Accounting challenges", say("نافس اختياريًا وتابع النتائج والترتيب حسب قواعد الخادم.", "Enter optional challenges and review server-ranked results."), "/competition"],
    [ClipboardCheck, "أول وردية", "First Shift", say("افحص المستندات وسجّل العمليات وراجع اليومية والأستاذ في شركة افتراضية.", "Review documents, record transactions and check the journal and ledger in a fictional company."), "/game/first-shift"],
    [Medal, "مهاراتك وإنجازاتك", "Skills and achievements", say("راجع مهاراتك وإنجازاتك والأعمال التدريبية التي تدعمها الأدلة.", "Review skills, milestones and practice work supported by eligible evidence."), "/career-profile/skills"],
  ] as const;
  const employerFeatures = [
    [Search, say("البحث والفلترة", "Search and filters"), say("اعثر على المرشحين المناسبين بسهولة.", "Find candidates who meet your criteria.")],
    [Layers3, say("مراجعة المهارات والأعمال", "Skills and work review"), say("اطّلع على المهارات وأمثلة من الأعمال التدريبية المؤهلة.", "Review skills and eligible work samples.")],
    [Bookmark, say("القوائم المختصرة", "Shortlists"), say("احفظ المرشحين للمراجعة لاحقًا.", "Save candidates to review later.")],
    [Mail, say("طلبات التواصل الخاصة", "Private contact requests"), say("أرسل طلبات التواصل للمرشحين وفقًا لاختيارات المشاركة والخصوصية.", "Request contact within candidates’ privacy settings.")],
  ] as const;
  const exampleCandidates = [
    ["/landing/employer-demo-accountant-v1.png", say("أحمد حسن", "Ahmed Hassan"), say("القيود اليومية · دفتر الأستاذ", "Journal entries · General ledger"), say("تسجيل عمليات شركة افتراضية", "Record transactions in a simulation")],
    ["/landing/employer-accountant-v2.png", say("عمر خالد", "Omar Khaled"), say("مراجعة المستندات · ميزان المراجعة", "Document review · Trial balance"), say("مراجعة مستندات وقيود تدريبية", "Review simulated documents and entries")],
  ] as const;

  return (
    <>
      <main id="main-content">
        <section className="lf-hero" aria-labelledby="lf-headline">
          <Image className="lf-hero-art" src={asset("hero")} alt={say(
            "متدربان يستخدمان حاسوبًا وجهازًا لوحيًا وخلفهما مدينة ليلية، وأمامهما مدينة محاسبية مصغرة بطريق ذهبي.",
            "Two learners use a laptop and tablet above a miniature accounting city linked by a golden path.",
          )} fill sizes="100vw" preload />
          <div className="lf-hero-copy">
            <p className="lf-kicker"><CirclePlay aria-hidden="true" /> <bdi>Debit &amp; Credit <span>by Money Coder</span></bdi></p>
            <h1 id="lf-headline"><span>{say("رحلة محاسبية تفاعلية", "An interactive accounting journey")}</span>{" "}{say("تجمع بين اللعب والتعلم والكارير", "Play, learn and grow your career")}</h1>
            <p>{say(
              "تعلم المحاسبة بالممارسة داخل شركات افتراضية، ونفّذ مهام محاسبية، وطوّر مهاراتك، وابنِ ملفًا مهنيًا يعكس إنجازاتك التدريبية.",
              "Learn accounting by working inside fictional companies. Complete practical missions, develop your skills and build a profile that reflects your training.",
            )}</p>
            <div className="lf-actions">
              <AuthCTA className="lf-gold" href={href("/journey")}><Play aria-hidden="true" />{say("ابدأ الآن", "Get started")}</AuthCTA>
              <a className="lf-outline" href="#journey"><CirclePlay aria-hidden="true" />{say("اكتشف التجربة", "Explore the experience")}</a>
            </div>
          </div>
          <div className="lf-glass lf-mission">
            <b><Target aria-hidden="true" />{say("مهمة محاسبية", "Accounting mission")}</b>
            {[say("تحليل العملية", "Analyse the transaction"), say("تسجيل القيد", "Record the entry"), say("مراجعة النتيجة", "Review the result")].map((label) => <span key={label}><Check aria-hidden="true" />{label}</span>)}
          </div>
          <div className="lf-glass lf-progress">
            <b>{say("تقدمك في الرحلة", "Journey progress")}</b>
            <div className="lf-meter" dir="ltr">72%</div>
            <small>{say("مثال توضيحي", "Illustrative progress")}</small>
            {levelLinks.slice(0, 5).map(([a, en]) => <span key={en}><Check aria-hidden="true" />{say(a, en)}</span>)}
          </div>
          <div className="lf-glass lf-rank"><b><UserRound aria-hidden="true" />{say("مستواك المهني", "Training role")}</b><span>{say("متدرب محاسبي · مثال", "Accounting trainee · example")}</span></div>
          <ul className="lf-city" aria-label={say("معالم المدينة المحاسبية", "Accounting city landmarks")}>
            {[
              say("تسجيل العمليات", "Record transactions"), say("إعداد التقارير", "Prepare reports"),
              say("التحليل المالي", "Financial analysis"), say("المراجعة والرقابة", "Review and controls"), say("النمو المهني", "Career development"),
            ].map((label) => <li key={label}>{label}</li>)}
          </ul>
        </section>

        <section className="lf-stats" aria-label={say("التدريب بالأرقام", "Training in numbers")}>
          {stats.map(([Icon, title, label]) => <div key={label}><div><Icon aria-hidden="true" /><strong>{title}</strong></div><span>{label}</span></div>)}
        </section>

        <div className="lf-body">
          <section className="lf-panel lf-learning" id="journey" aria-labelledby="lf-learn-title">
            <div className="lf-learn-intro">
              <div className="lf-learn-photo"><Image src={asset("learn")} alt="" fill sizes="(max-width: 600px) 260px, (max-width: 1500px) 53vw, 785px" /></div>
              <header className="lf-learn-content">
                <Gamepad2 aria-hidden="true" />
                <h2 id="lf-learn-title">{say("تعلم المحاسبة بالممارسة", "Learn accounting by doing")}</h2>
                <p>{say("ابدأ بالأساسيات وسجّل العمليات وراجع حساباتك، لحد ما تطبّق اللي اتعلمته في مشروع شركة افتراضية.", "Start with the basics, record transactions, review your accounts and put it all together in a fictional company project.")}</p>
              </header>
            </div>
            <ol className="lf-levels">
              {levelLinks.map(([a, en, path, Icon], i) => (
                <li key={path}>
                  <Link href={href(path)}>
                    <small className="lf-level-number"><span className="sr-only">{say("المستوى", "Level")} </span>{i + 1}</small>
                    <strong>{say(a, en)}</strong>
                    <Icon aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
            <aside className="lf-arena" id="competition">
              <Trophy aria-hidden="true" />
              <div>
                <h3>{say("المنافسة المحاسبية", "Accounting Arena")}</h3>
                <p>{say("اختبر مهاراتك في تحديات اختيارية وتابع ترتيبك.", "Try optional accounting challenges and track your ranking.")}</p>
              </div>
              <Link href={href("/competition")}>{say("ادخل المنافسة", "Enter competition")}<Arrow aria-hidden="true" /></Link>
            </aside>
          </section>

          <section className="lf-professional lf-cv" id="cv-ats" aria-labelledby="lf-cv-title">
            <header className="lf-professional-intro">
              <h2 id="lf-cv-title"><Target aria-hidden="true" />{say("ابنِ ملفك المهني واستعد لسوق العمل", "Build your profile and prepare for work")}</h2>
              <p>{say("اعرض مهاراتك والمشاريع التدريبية المؤهلة في سيرة ذاتية إنجليزية بتنسيق مناسب لأنظمة التوظيف (ATS)، يعكس تطورك وتدريبك العملي داخل المنصة.", "Show your skills and eligible training projects in an ATS-friendly English CV that reflects your progress and practical training on the platform.")}</p>
            </header>
            <figure className="lf-professional-scene">
              <Image src={asset("career-reference")} alt="" fill sizes="(max-width: 860px) 96vw, (max-width: 1472px) 52vw, 749px" />
              <div className="lf-cv-screen lf-laptop-screen" dir="ltr" lang="en">
                <span className="lf-sample-label">Sample CV</span>
                <div className="lf-cv-sample" dir="ltr">
                  <strong>Ahmed Hassan</strong><small>Accounting Trainee</small>
                  <b>Professional Summary</b><span>Commerce graduate developing practical bookkeeping and reporting skills through company simulations.</span>
                  <b>Education</b><span>Bachelor of Commerce · Accounting</span>
                  <b>Accounting Skills</b><span>Journal Entries · General Ledger · Trial Balance · Document Review</span>
                  <b>Practical Accounting Training</b><span>Prepared an Income Statement and Statement of Financial Position in a fictional company.</span>
                  <b>Technical Skills</b><span>Excel Accounting Foundations · formulas and balance checks</span>
                </div>
              </div>
            </figure>
            <div className="lf-professional-tools">
              <div className="lf-cv-links">
                <Link href={href("/career-profile")}><FolderOpen aria-hidden="true" /><span>{say("الملف المهني", "Professional Profile")}<Arrow aria-hidden="true" /></span></Link>
                <Link href={href("/career-profile/skills")}><Layers3 aria-hidden="true" /><span>{say("جواز المهارات", "Skill Passport")}<Arrow aria-hidden="true" /></span></Link>
                <Link href={href("/career-profile#work")}><ClipboardCheck aria-hidden="true" /><span>{say("المشاريع التدريبية", "Training Projects")}<Arrow aria-hidden="true" /></span></Link>
              </div>
              <div className="lf-professional-actions">
                <Link className="lf-gold lf-professional-action" href={href("/career-profile/cv")}><ExternalLink aria-hidden="true" />{say("افتح السيرة الذاتية", "Open your CV")}</Link>
                <div className="lf-exports" role="group" aria-labelledby="lf-cv-export-title">
                  <p id="lf-cv-export-title">{say("تصدير السيرة الذاتية بعد تحديثها", "Export your CV after updating it")}</p>
                  <div>
                    <AuthCTA href={href("/career-profile/cv?download=pdf")} aria-label={say("تصدير PDF", "Export PDF")}><FileDown aria-hidden="true" /><bdi>PDF</bdi></AuthCTA>
                    <AuthCTA href={href("/career-profile/cv?download=docx")} aria-label={say("تصدير DOCX", "Export DOCX")}><FileText aria-hidden="true" /><bdi>DOCX</bdi></AuthCTA>
                    <Link href={href("/career-profile/cv")} aria-label={say("نسخة نصية TXT", "Plain text TXT")}><FileText aria-hidden="true" /><bdi>TXT</bdi></Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="lf-professional lf-employer" id="employer-discovery" aria-labelledby="lf-employer-title">
            <header className="lf-professional-intro">
              <h2 id="lf-employer-title"><Building2 aria-hidden="true" />{say("للشركات وأصحاب العمل", "For companies and employers")}</h2>
              <p>{say("راجع مهارات المرشحين وأمثلة من أعمالهم التدريبية المؤهلة، وفقًا لاختيارات كل مرشح للمشاركة والخصوصية.", "Review candidates’ skills and examples of their eligible training work, according to each candidate’s sharing and privacy choices.")}</p>
            </header>
            <figure className="lf-professional-scene">
              <Image src={asset("employer-reference")} alt={say("زميلان يراجعان المرشحين على حاسوب محمول", "Two colleagues review candidates on a laptop")} fill sizes="(max-width: 860px) 96vw, (max-width: 1472px) 52vw, 749px" />
              <div className="lf-employer-sample lf-laptop-screen">
                <div className="lf-portal-header"><BriefcaseBusiness aria-hidden="true" /><strong>{say("بوابة أصحاب العمل", "Employer Portal")}</strong></div>
                <div className="lf-portal-sidebar">
                  {employerFeatures.map(([Icon, title]) => <span key={title}><Icon aria-hidden="true" />{title}</span>)}
                </div>
                <div className="lf-portal-results">
                  <b>{say("مرشحون افتراضيون", "Fictional candidates")}</b>
                  <span className="lf-portal-search"><Search aria-hidden="true" />{say("البحث بالاسم أو المهارة", "Search by name or skill")}</span>
                  <ul>
                    {exampleCandidates.map(([src, name, skill, work]) => (
                      <li key={name}><Image src={src} alt="" width={32} height={32} /><span><strong>{name}</strong><small>{skill}</small><small>{work}</small></span></li>
                    ))}
                  </ul>
                </div>
              </div>
            </figure>
            <div className="lf-professional-tools">
              <ul className="lf-employer-tools">
                {employerFeatures.map(([Icon, title, description]) => (
                  <li key={title}><Icon aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div></li>
                ))}
              </ul>
              <div className="lf-professional-actions">
                <AuthCTA className="lf-gold lf-professional-action" href={href("/employer/company")}><UsersRound aria-hidden="true" />{say("إنشاء حساب شركة", "Create company account")}<Arrow aria-hidden="true" /></AuthCTA>
              </div>
            </div>
          </section>

          <section className="lf-features" id="features" aria-labelledby="lf-features-title">
            <h2 id="lf-features-title">{say("مزايا إضافية تعزز تجربتك", "More ways to build your skills")}</h2>
            <div className="lf-feature-grid">
              {features.map(([Icon, a, en, text, path]) => (
                <Link key={path} href={href(path)}>
                  <span className="lf-feature-icons"><Icon aria-hidden="true" /><Arrow aria-hidden="true" /></span>
                  <h3>{say(a, en)}</h3><p>{text}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="lf-footer">
        <div className="lf-footer-cta">
          <div className="lf-footer-brand"><i aria-hidden="true">▂▅▇</i><span><strong>Debit &amp; Credit</strong><small>by Money Coder</small></span></div>
          <AuthCTA className="lf-gold" href={href("/journey")}><Play aria-hidden="true" />{say("ابدأ أول مهمة محاسبية الآن", "Start your first accounting mission")}</AuthCTA>
          <ul>
            {[say("تعلم", "Learn"), say("طبق", "Practise"), say("نافس", "Compete"), say("ابنِ مسارك المهني", "Build your career")].map((label) => <li key={label}><Check aria-hidden="true" />{label}</li>)}
          </ul>
        </div>
        <nav aria-label={say("روابط المنصة", "Platform links")}>
          <Link href={href("/journey")}><Route aria-hidden="true" />{say("الرحلة التدريبية", "Training journey")}</Link>
          <Link href={href("/academy")}><GraduationCap aria-hidden="true" />{say("الأكاديمية", "Academy")}</Link>
          <Link href={href("/pricing")}>{say("التسعير", "Pricing")}</Link>
          <Link href={href("/account#learning-competition")}>{say("خصوصية المنافسة", "Competition privacy")}</Link>
        </nav>
      </footer>
    </>
  );
}
