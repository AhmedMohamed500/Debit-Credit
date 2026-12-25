import Link from "next/link";
import {
  BookOpen,
  Laptop,
  Building2,
  ClipboardCheck,
  WalletCards,
  FileSearch,
} from "lucide-react";
import { AcademyPlatform } from "@/components/platform/academy-platform";
import { PlatformNav } from "@/components/platform/platform-nav";
import "@/app/company-v12.css";
import type { Locale } from "@/types";
export default async function Page({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = (a: string, e: string) => (locale === "ar" ? a : e);
  const tools = [
    {
      Icon: BookOpen,
      title: t("مكتبة الحسابات", "Account library"),
      desc: t(
        "افهم طبيعة الحساب وقواعد المعالجة.",
        "Understand accounts and their treatment.",
      ),
      links: [["/account-guide", t("مدينة الحسابات", "Account City")]],
    },
    {
      Icon: Laptop,
      title: t("معمل Excel", "Excel lab"),
      desc: t(
        "طبّق المعادلات والتصنيف وراجع الأرقام.",
        "Practice formulas, classification and checking figures.",
      ),
      links: [["/bootcamp/excel-foundations", "Excel Accounting Lab"]],
    },
    {
      Icon: WalletCards,
      title: t("خزينة وبنوك", "Treasury and banks"),
      desc: t(
        "طابق كشف البنك مع الدفاتر.",
        "Reconcile bank statements and ledgers.",
      ),
      links: [
        [
          "/game/bank-reconciliation",
          t("التسوية البنكية", "Bank reconciliation"),
        ],
      ],
    },
    {
      Icon: ClipboardCheck,
      title: t("اتخذ قرارًا", "Decision lab"),
      desc: t(
        "شاهد أثر قيدك في التقارير.",
        "See journal entries affect reports.",
      ),
      links: [
        ["/academy#decision-lab", t("معمل القرار", "Decision Lab")],
        [
          "/academy#account-lifecycle",
          t("دورة حياة الحساب", "Account lifecycle"),
        ],
        [
          "/bootcamp/accounting-reality",
          t("واقع المحاسبة", "Accounting Reality"),
        ],
        ["/money-flow", t("حركة الأموال", "Money Flow")],
      ],
    },
    {
      Icon: FileSearch,
      title: t("مراجعة ورقابة", "Review and control"),
      desc: t(
        "اكتشف الأخطاء قبل اعتماد المستندات.",
        "Find errors before accepting documents.",
      ),
      links: [
        ["/detective", t("التحقيق المحاسبي", "Accounting detective")],
        ["/campaign/desk", t("ملفات الحالات", "Case files")],
      ],
    },
    {
      Icon: Building2,
      title: t("مكتب شركتك", "Company office"),
      desc: t(
        "راجع التدريب المكتبي وملفات الشركة.",
        "Review office practice and company files.",
      ),
      links: [["/game/workspace", t("مكتب العمل", "Work desk")]],
    },
  ];
  return (
    <>
      <PlatformNav locale={locale} />
      <main className="v12-workshop" dir={locale === "ar" ? "rtl" : "ltr"}>
        <header>
          <h1>{t("ورشة شركتك", "Your company workshop")}</h1>
          <p>
            {t(
              "أدوات مساندة ترجع لها عند الحاجة. رحلتك الأساسية تظل في شركتي.",
              "Support tools whenever needed. Your main journey stays in My company.",
            )}
          </p>
          <Link href={`/${locale}/journey`}>
            {t("ارجع لشركتي", "Back to my company")}
          </Link>
        </header>
        <div className="v12-workshop-grid">
          {tools.map(({ Icon, title, desc, links }) => (
            <article key={title}>
              <Icon aria-hidden />
              <h2>{title}</h2>
              <p>{desc}</p>
              {links.map(([path, name]) => (
                <Link key={path} href={`/${locale}${path}`}>
                  {name}
                </Link>
              ))}
            </article>
          ))}
        </div>
        <AcademyPlatform locale={locale} embedded />
      </main>
    </>
  );
}
