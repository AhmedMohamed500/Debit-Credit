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
  it.each(["ar", "en"] as const)("renders the approved %s competition, city and career landing", (locale) => {
    const { container } = render(<MarketingLanding locale={locale} />);
    expect(container.querySelector(".owner-landing")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(locale === "ar" ? "من أول قيد يومية" : "From your first journal entry");
    expect(Array.from(container.querySelectorAll(".landing-v3 > section")).map((section) => section.id).filter(Boolean)).toEqual([
      "features", "practice-preview", "tracks", "tools-lab", "arena-preview", "career-center", "companies",
    ]);
    expect(container.querySelectorAll(".j5-persona")).toHaveLength(4);
    expect(container.querySelectorAll(".j5-city-pin")).toHaveLength(4);
    expect(container.querySelector(".j5-city-links > span a")).not.toBeInTheDocument();
    expect(container.querySelector(".j5-city-links > span")).toHaveTextContent(locale === "ar" ? "قيد المراجعة" : "under review");
    expect(container.querySelector("#career")).toBeInTheDocument();
    expect(container.querySelector("#purpose")).toBeInTheDocument();
    expect(container.querySelectorAll(".ol-player")).toHaveLength(2);
    expect(container.querySelector(".ol-shield small")).toHaveTextContent(locale === "ar" ? "عرض توضيحي" : "Demo");
    expect(container.querySelector(".ol-shield a")).toHaveAttribute("href", `/${locale}/competition`);
    expect(container.querySelector(".ol-start")).toHaveAttribute("href", `/${locale}/bootcamp?mission=business-world&practice=free`);
    expect(container.querySelector(".trio-ats a")).toHaveAttribute("href", `/${locale}/career-profile/cv`);
    expect(container.querySelector(".trio-ats-paper")).toHaveTextContent("Sample CV");
    expect(container.querySelectorAll(".v3-index a")).toHaveLength(6);
    expect(container.querySelectorAll(".ol-faq details")).toHaveLength(8);
    expect(container.querySelector(".j5-ledger")).toHaveTextContent("15,000");
  });
  it("routes each selected career stage to existing onboarding and responds to credit purchase choices", () => {
    const { container } = render(<MarketingLanding locale="en" />);
    const cta = container.querySelector(".j5-role-progress .j5-gold");
    expect(cta).toHaveAttribute("href", "/en/onboarding?persona=student");
    fireEvent.click(screen.getByRole("button", { name: "Graduate" }));
    expect(cta).toHaveAttribute("href", "/en/onboarding?persona=graduate");
    fireEvent.click(screen.getByRole("button", { name: "Working accountant" }));
    expect(cta).toHaveAttribute("href", "/en/onboarding?persona=working-accountant");
    fireEvent.click(screen.getByRole("button", { name: "Advance my skills" }));
    expect(cta).toHaveAttribute("href", "/en/onboarding?persona=experienced-accountant");
    fireEvent.click(screen.getByRole("button", { name: /^Bank$/ }));
    expect(container.querySelector(".j5-feedback")).toHaveAttribute("data-state", "retry");
    expect(container.querySelector(".j5-impact")).not.toHaveTextContent("+15,000");
    fireEvent.click(screen.getByRole("button", { name: /^Suppliers$/ }));
    expect(container.querySelector(".j5-feedback")).toHaveAttribute("data-state", "correct");
    expect(container.querySelector(".j5-impact")).toHaveTextContent("+15,000");
    expect(localStorage.getItem("debit-credit-skill-evidence-v1")).toBeNull();
  });
  it("keeps the public copy on the demo host for language and free practice", () => {
    const { container } = render(<MarketingLanding locale="en" standalone />);
    expect(container.querySelector(".ol-start")).toHaveAttribute("href", "/en/bootcamp/accounting-reality/");
    expect(container.querySelector(".ol-language")).toHaveAttribute("href", "/landing/ar/");
    expect(container.querySelector(".ol-shield a")).toHaveAttribute("href", "https://debit-credit-nine.vercel.app/en/competition");
  });
  it("closes the student menu from the toggle with Escape and restores focus", () => {
    render(<GameHub locale="en" />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(toggle);
    fireEvent.keyDown(toggle, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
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
        name: "التدريب الحر",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "أنشطة التدريب الحر" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "مدينة الحسابات" })).toHaveAttribute("href", "/ar/account-guide");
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
    expect(screen.getByRole("navigation", { name: "Main navigation" }).querySelectorAll("a")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Start Your First Accounting Mission" })).toHaveAttribute("href", "/en/bootcamp?mission=business-world&practice=free");
    expect(container.querySelector(".passport-panel")).not.toHaveTextContent("XP");
    expect(screen.getByRole("region", { name: "Interactive Mizan Trading map" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Suppliers/ })).toHaveAttribute("href", "/en/game/suppliers");
    expect(screen.getByRole("link", { name: /Customers/ })).toHaveAttribute("href", "/en/game/customers");
    expect(screen.getByRole("link", { name: /Bank/ })).toHaveAttribute("href", "/en/game/bank-reconciliation");
    expect(screen.queryByRole("link", { name: /Logistics/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /Month End/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Ledger" })).toHaveAttribute("href", "/en/ledger");
    expect(screen.getByRole("link", { name: "Nature of Accounts" })).toHaveAttribute("href", "/en/account-guide");
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/en/journal");
    expect(screen.getByRole("link", { name: "Trial Balance" })).toHaveAttribute("href", "/en/trial-balance");
    expect(screen.queryByText("EMPLOYER PREVIEW · DEMO")).toBeNull();
  });
});
