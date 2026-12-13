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
  it.each(["ar", "en"] as const)("renders the approved %s layout with eight real training links", (locale) => {
    const { container } = render(<MarketingLanding locale={locale} />);
    expect(container.querySelector(".landing-final")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(locale === "ar" ? "رحلة محاسبية تفاعلية" : "An interactive accounting journey");
    expect(decodeURIComponent(container.querySelector(".lf-hero-art")?.getAttribute("src") ?? "")).toContain("/landing/final-v2/hero.webp");
    expect(container.querySelectorAll(".lf-levels a")).toHaveLength(8);
    expect(container.querySelectorAll(".season-training-grid a")).toHaveLength(6);
    expect(container.querySelector(".lf-levels a[href*='financial-statements']")).toHaveAttribute("href", `/${locale}/bootcamp/financial-statements?mission=classify-balances`);
    expect(container.querySelector(".lf-arena a")).toHaveAttribute("href", `/${locale}/competition`);
    expect(container.querySelector(".lf-hero .lf-gold")).toHaveAttribute("href", `/${locale}/bootcamp?mission=business-world&practice=free`);
    expect(container.querySelector(".lf-outline")).toHaveAttribute("href", `/${locale}/journey`);
    expect(container.querySelector(".lf-cv-sample")).toHaveAttribute("dir", "ltr");
    expect(container.querySelector(".lf-cv-sample img")).toBeNull();
    expect(container.querySelector(".lf-cv-sample")).toHaveTextContent("Practical Accounting Training");
    expect(container.querySelector(".lf-employer-sample")?.textContent).not.toContain("%");
    expect(container.querySelector("#employer-discovery .lf-gold")).toHaveAttribute("href", `/${locale}/signup?next=${encodeURIComponent(`/${locale}/employer/company`)}`);
  });
  it("uses the published training case and retains working module entry points", () => {
    const { container } = render(<MarketingLanding locale="en" />);
    expect(container.querySelector(".season-statements")).toHaveTextContent("190,000");
    expect(container.querySelector(".season-statements")).toHaveTextContent("300,000");
    expect(screen.getByRole("link", { name: "Explore Excel Lab" })).toHaveAttribute("href", "/en/bootcamp/excel-foundations");
    expect(screen.getByRole("link", { name: "Explore First Shift" })).toHaveAttribute("href", "/en/game/first-shift");
  });
  it("keeps future seasons informational and provides eight native FAQ disclosures", () => {
    const { container } = render(<MarketingLanding locale="en" />);
    expect(container.querySelector(".season-current")).toHaveTextContent("Season 01 — The Beginning");
    expect(container.querySelectorAll(".season-roadmap li")).toHaveLength(6);
    expect(container.querySelectorAll(".season-future a, .season-future button")).toHaveLength(0);
    expect(container.querySelectorAll(".season-faq details")).toHaveLength(8);
    expect(screen.getByText("Is training free?").closest("details")).toHaveTextContent("Start as a guest");
  });
  it("opens and closes the landing navigation and keeps exports on the existing CV flow", () => {
    render(<MarketingLanding locale="en" />);
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(screen.getByRole("navigation", { name: "Main navigation" }), { key: "Escape" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("link", { name: "Export PDF" })).toHaveAttribute("href", "/en/career-profile/cv?download=pdf");
    expect(screen.getByRole("link", { name: "Plain text TXT" })).toHaveAttribute("href", "/en/career-profile/cv");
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
