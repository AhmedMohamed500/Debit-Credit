import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MarketingLanding } from "@/components/platform/marketing-landing";
import { PlatformOnboarding } from "@/components/platform/onboarding";
import { MobileGameNav } from "@/components/game/mobile-game-nav";
import { ThemeProvider, ThemeToggle } from "@/components/platform/theme-provider";
import { AcademyPlatform } from "@/components/platform/academy-platform";
import { ChallengesPlatform } from "@/components/platform/challenges-platform";
import { GameHub } from "@/components/platform/game-hub";
import { THEME_KEY } from "@/lib/platform";
import { PLATFORM_KEY } from "@/lib/platform/repository";
vi.mock("next/navigation", () => ({
  usePathname: () => "/en",
  useRouter: () => ({ push: vi.fn() }),
}));
beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = "";
});
afterEach(cleanup);
describe("platform UI", () => {
  it("uses text-free supporting artwork and preserves the five career and three feature routes", () => {
    const { container } = render(<MarketingLanding locale="en" />);
    expect(
      screen.getByRole("heading", {
        name: "Learn accounting by doing, one step at a time",
      }),
    ).toBeInTheDocument();
    expect(container.querySelector(".cl4-hero-image")).toHaveAttribute("src", expect.stringContaining("career-league-hero-v2.png"));
    expect(container.querySelector(".cl4-journey-art img")).toHaveAttribute("src", expect.stringContaining("career-journey-world-v2.webp"));
    expect(container.querySelector(".cl4-feature-art img")).toHaveAttribute("src", expect.stringContaining("competition-world-v2.webp"));
    expect(container.querySelector(".cl4-final-image")).toHaveAttribute("src", expect.stringContaining("approved-final.png"));
    expect(container.querySelectorAll(".cl4-stage-hotspot strong")).toHaveLength(5);
    expect(container.querySelectorAll(".cl4-feature-copy strong")).toHaveLength(3);
    const routes = [
      ["Accounting Bootcamp", "/en/bootcamp"],
      ["Mizan Trading", "/en/game"],
      ["Bigger Companies", "/en/career-league/companies"],
      ["Month-End", "/en/game/month-end"],
      ["Finance Leadership", "/en/career-league/promotion"],
      ["Open professional challenges", "/en/competition"],
      ["View your CV", "/en/career-profile/cv"],
      ["Browse skills", "/en/career-profile/skills"],
    ];
    routes.forEach(([name, href]) => expect(screen.getByRole("link", { name })).toHaveAttribute("href", href));
  });
  it("adds the connected how-it-works and audience sections in both directions", () => {
    const view = render(<MarketingLanding locale="en" />);
    expect(view.container.querySelector(".cl4")).toHaveAttribute("dir", "ltr");
    expect(
      screen.getByRole("heading", {
        name: "From Your First Step to Your Professional Future",
      }),
    ).toBeInTheDocument();
    ["Choose your level", "Enter the right company", "Solve cases and tasks", "Build your CV and skills"].forEach((name) => expect(screen.getByRole("heading", { name })).toBeInTheDocument());
    expect(view.container.querySelectorAll(".cl4-how-step")).toHaveLength(4);
    expect(view.container.querySelectorAll(".cl4-audience-card")).toHaveLength(4);
    expect(
      screen.getByRole("heading", {
        name: "Built for every stage of your career journey",
      }),
    ).toBeInTheDocument();
    [
      ["Start as a student", "student"],
      ["Start as a graduate", "graduate"],
      ["Start as a working accountant", "working-accountant"],
      ["Start as an experienced accountant", "experienced-accountant"],
    ].forEach(([name, persona]) => expect(screen.getByRole("link", { name })).toHaveAttribute("href", `/en/signup?next=${encodeURIComponent(`/en/onboarding?persona=${persona}`)}`));
    const studentCta = screen.getByRole("link", { name: "Start as a student" });
    studentCta.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(studentCta);
    expect(localStorage.getItem(PLATFORM_KEY)).toBeNull();
    expect(view.container.querySelectorAll('.cl4-how-visual img[alt=""]')).toHaveLength(4);
    ["#how", "#journey", "#companies", "#competition", "#tools"].forEach((anchor) => expect(view.container.querySelector(`[id="${anchor.slice(1)}"]`)).toBeInTheDocument());
    expect(screen.queryByText(/guaranteed job|guaranteed hiring|career ready 100%/i)).not.toBeInTheDocument();
    view.rerender(<MarketingLanding locale="ar" />);
    expect(view.container.querySelector(".cl4")).toHaveAttribute("dir", "rtl");
    expect(
      screen.getByRole("heading", {
        name: "من أول خطوة إلى مستقبل مهني حقيقي",
      }),
    ).toBeInTheDocument();
    ["اختر مستواك", "ادخل شركة مناسبة", "حل حالات ومهام", "ابنِ CV وسجّل مهاراتك"].forEach((name) => expect(screen.getByRole("heading", { name })).toBeInTheDocument());
    expect(
      screen.getByRole("heading", {
        name: "مناسبة في كل مرحلة من رحلتك المهنية",
      }),
    ).toBeInTheDocument();
    [
      ["ابدأ كطالب", "student"],
      ["ابدأ كخريج جديد", "graduate"],
      ["ابدأ كمحاسب شغال", "working-accountant"],
      ["ابدأ كمحاسب بخبرة", "experienced-accountant"],
    ].forEach(([name, persona]) => expect(screen.getByRole("link", { name })).toHaveAttribute("href", `/ar/signup?next=${encodeURIComponent(`/ar/onboarding?persona=${persona}`)}`));
  });
  it("renders accessible Arabic headings and real calls to action", () => {
    render(<MarketingLanding locale="ar" />);
    expect(
      screen.getByRole("heading", {
        name: "ابدأ المحاسبة بالتطبيق، خطوة بخطوة",
      }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("link", { name: "ابدأ أول مهمة محاسبية" })
        .map((link) => link.getAttribute("href")),
    ).toContain(`/ar/signup?next=${encodeURIComponent("/ar/journey")}`);
    expect(screen.getByText("كل المحتوى المتاح حاليًا مجاني للمشاركين المدعوين")).toBeVisible();
    expect(screen.getByText("تدرّب على إعداد القوائم المالية من ميزان مراجعة معدّل")).toBeVisible();
    expect(screen.getByRole("heading", { name: "خريطة رحلتك المهنية" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ميزان للتجارة" })).toHaveAttribute("href", "/ar/game");
    expect(screen.getByRole("link", { name: "الإقفال الشهري" })).toHaveAttribute("href", "/ar/game/month-end");
    expect(screen.getByRole("link", { name: "افتح التحديات المهنية" })).toHaveAttribute("href", "/ar/competition");
    expect(screen.getByRole("link", { name: "شاهد سيرتك الذاتية" })).toHaveAttribute("href", "/ar/career-profile/cv");
    expect(screen.getByRole("link", { name: "تصفح المهارات" })).toHaveAttribute("href", "/ar/career-profile/skills");
  });
  it("inserts one bilingual CV/ATS section with five sources and private export routes", () => {
    const view = render(<MarketingLanding locale="ar" />);
    expect(view.container.querySelectorAll("#cv-ats")).toHaveLength(1);
    expect(
      screen.getByRole("heading", {
        name: "كل إنجازاتك تصنع سيرة ذاتية واحدة احترافية",
      }),
    ).toBeInTheDocument();
    ["الدورات التدريبية", "الشهادات المهنية", "المشاريع العملية", "التدريب والمحاكاة", "المهارات التقنية"].forEach((name) => expect(view.container.querySelector("#cv-ats")?.textContent).toContain(name));
    expect(screen.getByRole("link", { name: "تحميل PDF" })).toHaveAttribute("href", `/ar/signup?next=${encodeURIComponent("/ar/career-profile/cv?download=pdf")}`);
    expect(screen.getByRole("link", { name: "تحميل Word" })).toHaveAttribute("href", `/ar/signup?next=${encodeURIComponent("/ar/career-profile/cv?download=docx")}`);
    expect(screen.getByText("مثال توضيحي: اجتاز 6 من 6 فحوصات")).toBeInTheDocument();
    expect(view.container.querySelector("#accounting-work")?.compareDocumentPosition(view.container.querySelector("#cv-ats")!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(view.container.querySelector("#cv-ats")?.nextElementSibling).toHaveAttribute("id", "employer-discovery");
    view.rerender(<MarketingLanding locale="en" />);
    expect(view.container.querySelectorAll("#cv-ats")).toHaveLength(1);
    expect(
      screen.getByRole("heading", {
        name: "Your achievements build one professional CV",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download PDF" })).toHaveAttribute("href", `/en/signup?next=${encodeURIComponent("/en/career-profile/cv?download=pdf")}`);
  });
  it("keeps practice statuses honest and removes the duplicate persona story section", () => {
    const view = render(<MarketingLanding locale="en" />);
    expect(screen.queryByRole("heading", { name: "Example player journeys" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Work through accounting cases" })).toBeInTheDocument();
    expect(view.container.querySelectorAll(".cl4-work-grid article")).toHaveLength(5);
    expect(screen.getByText("Locked · in development")).toBeInTheDocument();
    expect(screen.getByText("Excel — Available")).toBeInTheDocument();
    expect(screen.getByText("Risk & Controls — In development")).toBeInTheDocument();
    expect(screen.getByText("IFRS — Roadmap")).toBeInTheDocument();
    expect(screen.queryByText(/Deloitte|KPMG|PwC|EY/)).not.toBeInTheDocument();
    view.rerender(<MarketingLanding locale="ar" />);
    expect(screen.getByRole("heading", { name: "هتشتغل على حالات محاسبية" })).toBeInTheDocument();
    expect(screen.getByText("Excel — متاح")).toBeInTheDocument();
  });
  it("preselects the requested persona without granting evidence", async () => {
    window.history.replaceState(null, "", "/en/onboarding?persona=experienced-accountant");
    const view = render(<PlatformOnboarding locale="en" />);
    await waitFor(() => expect(view.container.querySelector('.career-entry-personas button[aria-pressed="true"]')).toHaveTextContent("Experienced Accountant"));
    expect(localStorage.getItem("debit-credit-skill-evidence-v1")).toBeNull();
    window.history.replaceState(null, "", "/en/");
  });
  it("renders the Arabic academy as a working-content catalog without playable placeholders", () => {
    render(<AcademyPlatform locale="ar" />);
    expect(
      screen.getByRole("heading", {
        name: "اتعلّمها. تدرّب عليها. استخدمها في الشغل.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "مكتبة التعلم المتاحة" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /أساسيات المحاسبة|تدريب القيود اليومية|طبيعة الحسابات/ })).toHaveLength(3);
    expect(screen.queryByText(/سبع مراحل/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^الإقفال$/)).not.toBeInTheDocument();
  });
  it("exposes real challenge routes and labels the boss as locked", () => {
    render(<ChallengesPlatform locale="en" />);
    expect(screen.getAllByRole("link", { name: /Play challenge/ })).toHaveLength(2);
    expect(screen.getByText("Month-End Crisis").closest("article")).toHaveClass("locked");
  });
  it("persists dark theme and applies it", async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByTitle("dark"));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
  });
  it("restores a saved theme preference", async () => {
    localStorage.setItem(THEME_KEY, "dark");
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    await waitFor(() => expect(screen.getByTitle("dark")).toHaveAttribute("aria-pressed", "true"));
  });
  it("stores the student path and target without granting evidence", () => {
    const view = render(<PlatformOnboarding locale="en" />);
    expect(view.container.querySelector(".career-entry")).toHaveAttribute("dir", "ltr");
    fireEvent.click(screen.getByRole("button", { name: /Accounting Student/ }));
    fireEvent.click(screen.getByRole("button", { name: /Choose my destination/ }));
    fireEvent.click(screen.getByRole("button", { name: /Prepare for my first job/ }));
    const enter = screen.getByRole("link", {
      name: /Start my career diagnostic/,
    });
    expect(enter).toHaveAttribute("href", "/en/career-league/placement");
    enter.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(enter);
    expect(JSON.parse(localStorage.getItem(PLATFORM_KEY) ?? "{}")).toMatchObject({
      experience: "student",
      goal: "career",
      onboardingComplete: true,
    });
    expect(localStorage.getItem(PLATFORM_KEY)).not.toMatch(/verified|evidence/i);
  });
  it("offers the experienced path, every target role and Arabic RTL", () => {
    const view = render(<PlatformOnboarding locale="ar" />);
    expect(view.container.querySelector(".career-entry")).toHaveAttribute("dir", "rtl");
    expect(view.container.querySelectorAll(".career-entry-personas button")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: /محاسب بخبرة/ }));
    fireEvent.click(screen.getByRole("button", { name: /اختار وجهتي/ }));
    fireEvent.click(screen.getByRole("button", { name: /أنقل لشركة أكبر/ }));
    fireEvent.click(screen.getByRole("button", { name: /استكشف كل الوظائف/ }));
    expect(view.container.querySelectorAll(".career-entry-roles button")).toHaveLength(9);
    fireEvent.click(screen.getByRole("button", { name: /مدير مالي/ }));
    const enter = screen.getByRole("link", { name: /ابدأ التشخيص المهني/ });
    enter.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(enter);
    expect(JSON.parse(localStorage.getItem("debit-credit-career-league-v1") ?? "{}")).toMatchObject({
      persona: "experienced-accountant",
      targetRoleId: "finance-manager",
    });
    expect(localStorage.getItem("debit-credit-skill-evidence-v1")).toBeNull();
  });
  it("provides five career-game mobile destinations in both directions", () => {
    const view = render(<MobileGameNav locale="en" />);
    expect(screen.getByRole("navigation", { name: "Mobile navigation" }).querySelectorAll("a")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Challenges" })).toHaveAttribute("href", "/en/competition");
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("href", "/en/career-profile");
    view.rerender(<MobileGameNav locale="ar" />);
    expect(screen.getByRole("navigation", { name: "تنقل الهاتف" })).toBeInTheDocument();
  });
  it("renders one Game Hub shell, one next action and separate professional evidence", () => {
    const { container } = render(<GameHub locale="en" />);
    expect(container.querySelector("main")).toHaveClass("command-game");
    expect(container.querySelectorAll(".platform-nav")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Recommended next mission" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue now" })).toHaveAttribute("href", "/en/onboarding");
    expect(container.querySelector(".passport-panel")).not.toHaveTextContent("XP");
    expect(screen.getByRole("region", { name: "Interactive Mizan Trading map" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Suppliers/ })).toHaveAttribute("href", "/en/game/suppliers");
    expect(screen.getByRole("link", { name: /Customers/ })).toHaveAttribute("href", "/en/game/customers");
    expect(screen.getByRole("link", { name: /Bank/ })).toHaveAttribute("href", "/en/game/bank");
    expect(screen.queryByRole("link", { name: /Logistics/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /Month End/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Ledger" })).toHaveAttribute("href", "/en/ledger");
    expect(screen.getByRole("link", { name: "Nature of Accounts" })).toHaveAttribute("href", "/en/account-guide");
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/en/journal");
    expect(screen.getByRole("link", { name: "Trial Balance" })).toHaveAttribute("href", "/en/trial-balance");
    expect(screen.queryByText("EMPLOYER PREVIEW · DEMO")).toBeNull();
  });
});
