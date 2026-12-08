import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BookOpen, Building2, ChartNoAxesCombined, Check,
  CirclePlay, ClipboardCheck, FileCheck2, FileSpreadsheet, FileText, Gamepad2,
  GraduationCap, Landmark, Medal, Play, Route, Scale, Search, ShieldCheck,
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
            <div className="lf-learn-photo"><Image src={asset("learn")} alt={say("متدرب بسماعات يتعلم على حاسوبه", "A learner wearing headphones practises on a laptop")} fill sizes="(max-width: 700px) 94vw, (max-width: 1040px) 30vw, 340px" /></div>
            <div className="lf-learn-content">
              <h2 id="lf-learn-title"><Gamepad2 aria-hidden="true" />{say("تعلم بالممارسة وبأسلوب اللعبة", "Learn by doing, with game-style practice")}</h2>
              <p>{say("مهام واقعية داخل شركات افتراضية، من الأساسيات إلى مشروع متكامل.", "Work through realistic missions in fictional companies, from the basics to an integrated project.")}</p>
              <ol className="lf-levels">
                {levelLinks.map(([a, en, path, Icon], i) => (
                  <li key={path}>
                    <Link href={href(path)}>
                      <span className="lf-level-meta"><Icon aria-hidden="true" /><small>{say("المستوى", "Level")} {i + 1}</small></span>
                      <strong>{say(a, en)}</strong>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
            <aside className="lf-arena" id="competition">
              <Trophy aria-hidden="true" />
              <h3>{say("المنافسة المحاسبية", "Accounting Arena")}</h3>
              <p>{say("اختبر مهاراتك في تحديات اختيارية وتابع ترتيبك.", "Try optional accounting challenges and track your ranking.")}</p>
              <Link className="lf-gold" href={href("/competition")}>{say("ادخل المنافسة", "Enter competition")}<Arrow aria-hidden="true" /></Link>
            </aside>
          </section>

          <section className="lf-panel lf-showcase" id="cv-ats" aria-labelledby="lf-cv-title">
            <div className="lf-photo lf-cv-photo">
              <Image src={asset("cv")} alt={say("حاسوب في مكتب يعرض نموذج سيرة ذاتية", "An office laptop displays a sample CV")} fill sizes="(max-width: 580px) 92vw, (max-width: 700px) 540px, (max-width: 1500px) 40vw, 570px" />
              <div className="lf-cv-sample" dir="ltr" lang="en">
                <strong>Nour Hassan</strong><small>Accounting trainee · Sample CV</small>
                <b>Professional Summary</b><span>Commerce graduate with practical accounting training.</span>
                <b>Education</b><span>Bachelor of Commerce · Accounting</span>
                <b>Accounting Skills</b><span>Journal entries · Ledger posting · Trial balance</span>
                <b>Practical Accounting Training</b><span>Prepared financial statements in a company simulation.</span>
                <b>Technical Skills</b><span>Spreadsheet formulas and balance checks</span>
              </div>
            </div>
            <div className="lf-showcase-copy">
              <h2 id="lf-cv-title"><Target aria-hidden="true" />{say("ابنِ ملفك المهني واستعد لسوق العمل", "Build your profile and prepare for work")}</h2>
              <p>{say("سيرة ذاتية إنجليزية بتنسيق مبسّط مناسب للقراءة بأنظمة ATS. يُحدَّث محتواها بناءً على أعمالك التدريبية المؤهلة.", "An English CV with a simple, ATS-friendly layout. Its content updates from your eligible training work.")}</p>
              <div className="lf-benefits">
                <Link href={href("/career-profile")}><UserRound aria-hidden="true" />{say("الملف المهني", "Professional profile")}<Arrow aria-hidden="true" /></Link>
                <Link href={href("/career-profile/skills")}><ShieldCheck aria-hidden="true" />{say("جواز المهارات", "Skill Passport")}<Arrow aria-hidden="true" /></Link>
                <Link href={href("/career-profile#work")}><ClipboardCheck aria-hidden="true" />{say("مشاريع تدريبية مؤهلة", "Eligible training projects")}<Arrow aria-hidden="true" /></Link>
                <Link href={href("/career-profile/cv")}><FileText aria-hidden="true" />{say("السيرة الذاتية الإنجليزية", "English ATS CV")}<Arrow aria-hidden="true" /></Link>
              </div>
              <div className="lf-exports">
                {["pdf", "docx"].map((type) => <AuthCTA key={type} href={href(`/career-profile/cv?download=${type}`)}>{say("تصدير", "Export")} <bdi>{type.toUpperCase()}</bdi></AuthCTA>)}
                <Link href={href("/career-profile/cv")}>{say("نسخة نصية", "Plain text")} <bdi>TXT</bdi></Link>
              </div>
            </div>
          </section>

          <section className="lf-panel lf-showcase" id="employer-discovery" aria-labelledby="lf-employer-title">
            <div className="lf-photo lf-employer-photo">
              <Image src={asset("employer")} alt={say("زميلان يراجعان مثالًا لبوابة أصحاب العمل على حاسوب", "Two colleagues review an illustrative employer portal on a laptop")} fill sizes="(max-width: 580px) 92vw, (max-width: 700px) 540px, (max-width: 1500px) 40vw, 570px" />
              <div className="lf-employer-sample">
                <b><Search aria-hidden="true" />{say("بوابة أصحاب العمل", "Employer portal")}</b>
                <small>{say("مرشحون افتراضيون", "Fictional candidates")}</small>
                {[
                  ["/landing/employer-demo-accountant-v1.png", say("ندى حسن", "Nada Hassan"), say("القيود اليومية", "Journal entries")],
                  ["/landing/employer-accountant-v2.png", say("عمر علي", "Omar Ali"), say("مراجعة المستندات", "Document review")],
                ].map(([src, name, skill]) => <div key={name}><Image src={src} alt="" width={32} height={32} /><span><strong>{name}</strong><small>{skill}</small></span></div>)}
              </div>
            </div>
            <div className="lf-showcase-copy">
              <h2 id="lf-employer-title"><Building2 aria-hidden="true" />{say("للشركات وأصحاب العمل", "For companies and employers")}</h2>
              <p>{say("اكتشف المواهب المحاسبية الواعدة واطّلع على مهارات المتدربين وأعمالهم التدريبية المؤهلة، وفقًا لموافقات المشاركة والخصوصية.", "Discover accounting talent and review eligible skills and training work under the candidate’s sharing and privacy choices.")}</p>
              <ul className="lf-benefits">
                <li><Search aria-hidden="true" />{say("بحث وفلاتر للمرشحين", "Candidate search and filters")}</li>
                <li><ShieldCheck aria-hidden="true" />{say("مراجعة المهارات والأعمال", "Skills and work review")}</li>
                <li><UsersRound aria-hidden="true" />{say("قوائم مختصرة", "Shortlists")}</li>
                <li><FileCheck2 aria-hidden="true" />{say("طلبات تواصل خاصة", "Private contact requests")}</li>
              </ul>
              <AuthCTA className="lf-gold" href={href("/employer/company")}>{say("إنشاء حساب شركة", "Set up a company account")}<Arrow aria-hidden="true" /></AuthCTA>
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
