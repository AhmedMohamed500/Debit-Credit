import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { CloudIdentity } from "@/lib/cloud/runtime";
import { initialState } from "@/lib/campaign/director";
import { bootcampMissionIds } from "@/lib/bootcamp/catalog";
import {
  firstDayDocuments,
  submitFirstDayDocument,
} from "@/lib/campaign/first-day";
import { markFirstShiftLedgerReviewed } from "@/lib/campaign/first-shift-hub";
import { stepIds } from "@/lib/student/unit";
import {
  StudentJourneyHome,
  StudentJourneyProvider,
} from "@/components/student/student-journey";

const fixture = vi.hoisted(() => ({
  identity: null as CloudIdentity | null,
  path: "/en",
  request: vi.fn(),
  ready: true,
  gameState: null as ReturnType<typeof initialState> | null,
}));
vi.mock("next/navigation", () => ({ usePathname: () => fixture.path }));
vi.mock("@/components/cloud/session-boundary", () => ({
  useCloudIdentity: () => fixture.identity,
}));
vi.mock("@/components/career/profile-photo", () => ({
  ProfilePhoto: () => null,
}));
vi.mock("@/lib/cloud/runtime", () => ({
  cloudUser: () => fixture.identity?.user.id,
  requestJSON: (...args: unknown[]) => fixture.request(...args),
}));
vi.mock("@/lib/campaign/store", () => ({
  useGame: () => ({
    state: fixture.gameState ?? initialState(),
    ready: fixture.ready,
  }),
}));

const identity = (owner = "student-a"): CloudIdentity => ({
  personalComplete: true,
  user: {
    id: owner,
    email: `${owner}@example.test`,
    emailVerified: false,
    role: "USER",
  },
  profile: {
    userId: owner,
    displayName: owner,
    handle: owner,
    avatar: "blue",
    locale: "en",
    persona: "student",
    targetRoleId: "junior-accountant",
    updatedAt: "2026-10-10",
  },
  capabilities: { email: true, google: false },
});
const view = () => (
  <StudentJourneyProvider locale="en">
    <StudentJourneyHome locale="en" />
  </StudentJourneyProvider>
);
const setSavedProgress = (
  accepted: string[] = [],
  completedMissionIds: string[] = [],
) =>
  fixture.request.mockImplementation((route: string) =>
    Promise.resolve(
      route === "me/cv" ? { data: { profile: {}, cv: {}, passport: [], evidence: [] } } : route === "me/progress"
        ? {
            foundations: {
              data: {
                completedMissionIds,
                currentMissionId:
                  bootcampMissionIds.find(
                    (id) => !completedMissionIds.includes(id),
                  ) ?? "mizan-boss",
              },
            },
          }
        : { data: { accepted } },
    ),
  );
// JSDOM does not implement the browser's modal top layer. Simulate only the
// open/close attribute so the test still exercises the real component handlers.
const dialogPrototype = HTMLDialogElement.prototype;
const nativeShowModal = Object.getOwnPropertyDescriptor(dialogPrototype, "showModal");
const nativeClose = Object.getOwnPropertyDescriptor(dialogPrototype, "close");
afterEach(() => {
  cleanup();
  for (const [name, descriptor] of [
    ["showModal", nativeShowModal],
    ["close", nativeClose],
  ] as const) {
    if (descriptor) Object.defineProperty(dialogPrototype, name, descriptor);
    else Reflect.deleteProperty(dialogPrototype, name);
  }
});
beforeEach(() => {
  Object.defineProperty(dialogPrototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) { this.setAttribute("open", ""); },
  });
  Object.defineProperty(dialogPrototype, "close", {
    configurable: true,
    value(this: HTMLDialogElement) { this.removeAttribute("open"); },
  });
  localStorage.clear();
  fixture.path = "/en";
  fixture.ready = true;
  fixture.gameState = initialState();
  fixture.identity = identity();
  fixture.request.mockReset();
  setSavedProgress();
});
describe("Account-safe student journey guidance", () => {
  it.each(["ar", "en"] as const)(
    "keeps the %s account settings route free of the learning journey overlay",
    (locale) => {
      fixture.path = `/${locale}/account`;
      const { container } = render(
        <StudentJourneyProvider locale={locale}>
          <main>Account settings content</main>
        </StudentJourneyProvider>,
      );
      expect(screen.getByText("Account settings content")).toBeVisible();
      expect(container.querySelector(".student-journey-bar")).toBeNull();
      expect(
        screen.queryByRole("navigation", {
          name:
            locale === "ar" ? "مكانك في الرحلة" : "Your place in the journey",
        }),
      ).toBeNull();
    },
  );
  it.each([
    "/en/competition",
    "/en/academy",
    "/en/bootcamp",
    "/en/career",
    "/en/arena/missions",
  ])(
    "keeps account progress without adding a global journey bar above %s",
    async (path) => {
      fixture.path = path;
      const { container } = render(
        <StudentJourneyProvider locale="en">
          <main>Specialized application content</main>
        </StudentJourneyProvider>,
      );
      expect(screen.getByText("Specialized application content")).toBeVisible();
      await waitFor(() => expect(fixture.request).toHaveBeenCalled());
      expect(container.querySelector(".student-journey-bar")).toBeNull();
      expect(
        screen.queryByRole("navigation", {
          name: "Your place in the journey",
        }),
      ).toBeNull();
    },
  );
  it.each(["ar", "en"] as const)(
    "does not duplicate the journey panel inside the %s first-shift workspace",
    async (locale) => {
      fixture.path = `/${locale}/game/first-shift`;
      const { container } = render(
        <StudentJourneyProvider locale={locale}>
          <p>Integrated shift workspace</p>
        </StudentJourneyProvider>,
      );
      await waitFor(() => expect(fixture.request).toHaveBeenCalled());
      expect(container.querySelector(".student-journey-bar")).toBeNull();
      expect(
        screen.getByText("Integrated shift workspace"),
      ).toBeInTheDocument();
    },
  );
  it.each([
    "/ar/student",
    "/en/student",
    "/ar/game/student",
    "/en/game/student",
  ])(
    "does not place the large journey bar above the direct training desk at %s",
    (path) => {
      fixture.path = path;
      const locale = path.startsWith("/ar") ? "ar" : "en";
      const { container } = render(
        <StudentJourneyProvider locale={locale}>
          <main>Direct training desk</main>
        </StudentJourneyProvider>,
      );
      expect(screen.getByText("Direct training desk")).toBeVisible();
      expect(container.querySelector(".student-journey-bar")).toBeNull();
    },
  );
  it.each(["/ar/bootcamp/excel-foundations", "/en/bootcamp/excel-foundations"])(
    "does not place the signed-in journey overlay above %s",
    (path) => {
      fixture.path = path;
      const locale = path.startsWith("/ar") ? "ar" : "en";
      const { container } = render(
        <StudentJourneyProvider locale={locale}>
          <main>Standalone learning workspace</main>
        </StudentJourneyProvider>,
      );
      expect(screen.getByText("Standalone learning workspace")).toBeVisible();
      expect(container.querySelector(".student-journey-bar")).toBeNull();
    },
  );
  it.each(["ar", "en"] as const)(
    "keeps the %s career profile and CV studio free of a competing journey overlay",
    (locale) => {
      fixture.path = `/${locale}/career-profile/cv`;
      const { container } = render(
        <StudentJourneyProvider locale={locale}>
          <main>Career CV studio</main>
        </StudentJourneyProvider>,
      );
      expect(screen.getByText("Career CV studio")).toBeVisible();
      expect(container.querySelector(".student-journey-bar")).toBeNull();
    },
  );
  it("shows the eight-level map, one actionable current level and real outcomes", async () => {
    render(view());
    expect(
      (
        await screen.findByRole("link", { name: "Start mission" })
      ).getAttribute("href"),
    ).toBe("/en/bootcamp?mission=business-world");
    expect(
      screen.getByLabelText("Eight construction plots"),
    ).toBeVisible();
    expect(
      screen.getAllByRole("button", {
        name: /Level|level|Foundations|Documents|Journal|Ledger|Balance|Statements|Review|Simulation/,
      }),
    ).toHaveLength(8);
    expect(screen.queryByText("Excel Foundations")).toBeNull();
    expect(screen.getByRole("button", { name: /6\. Financial Statements/ })).toBeVisible();
    expect(screen.queryByRole("dialog", { name: "Stage details" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Stage missions" }));
    const details = screen.getByRole("dialog", { name: "Stage details" });
    expect(details).toHaveAttribute("open");
    expect(within(details).getByRole("link", { name: "Start next mission" }))
      .toHaveAttribute("href", "/en/bootcamp?mission=business-world");
    for (const outcome of [
      "Skill Passport",
      "Practical Work",
      "Career Profile",
      "English CV",
      "Achievements",
    ])
      expect(
        within(details).getByRole("link", { name: new RegExp(outcome) }),
      ).toBeVisible();
    fireEvent.click(within(details).getByRole("button", { name: "Close" }));
    expect(details).not.toHaveAttribute("open");
    expect(screen.getByRole("link", { name: "Start mission" })).toBeVisible();
  });
  it("waits for saved progress and does not invent a starting point on a failed request", async () => {
    fixture.request.mockRejectedValue(new Error("unavailable"));
    render(view());
    await screen.findByRole("alert");
    expect(
      screen.queryByRole("link", { name: "Start mission" }),
    ).toBeNull();
    setSavedProgress([...stepIds], [...bootcampMissionIds]);
    await act(async () =>
      screen.getByRole("button", { name: "Retry" }).click(),
    );
    expect(
      (
        await screen.findByRole("link", { name: "Start mission" })
      ).getAttribute("href"),
    ).toBe("/en/bootcamp/financial-statements?mission=classify-balances");
  });
  it("refreshes next-step guidance after an accepted server task", async () => {
    render(view());
    await screen.findByRole("link", { name: "Start mission" });
    setSavedProgress([...stepIds], [...bootcampMissionIds]);
    await act(async () =>
      window.dispatchEvent(new Event("student-progress-changed")),
    );
    await waitFor(() =>
      expect(
        screen
          .getByRole("link", { name: "Start mission" })
          .getAttribute("href"),
      ).toBe("/en/bootcamp/financial-statements?mission=classify-balances"),
    );
  });
  it("does not show previous student's completion during an account switch", async () => {
    setSavedProgress([...stepIds], [...bootcampMissionIds]);
    const result = render(view());
    await screen.findByRole("link", { name: "Start mission" });
    const resolves: Array<(value: unknown) => void> = [];
    fixture.request.mockImplementation(
      (route: string) => route === "me/cv" ? Promise.resolve(null) : new Promise((resolve) => resolves.push(resolve)),
    );
    fixture.identity = identity("student-b");
    result.rerender(view());
    expect(
      screen.queryByRole("link", { name: "Start mission" }),
    ).toBeNull();
    expect(screen.getByRole("status").textContent).toContain(
      "Loading your saved account progress",
    );
    await act(async () => {
      resolves[0]?.({ data: { accepted: [] } });
      resolves[1]?.({
        foundations: {
          data: {
            completedMissionIds: [],
            currentMissionId: "business-world",
          },
        },
      });
    });
    expect(
      screen
        .getByRole("link", { name: "Start mission" })
        .getAttribute("href"),
    ).toBe("/en/bootcamp?mission=business-world");
  });
  it("marks only the mission IDs actually accepted by the server", async () => {
    setSavedProgress(
      ["journal-equipment", "trial-balance"],
      [...bootcampMissionIds],
    );
    render(view());
    await screen.findAllByText("Source Documents");
    fireEvent.click(screen.getByRole("button", { name: /2\. Source Documents/ }));
    fireEvent.click(screen.getByRole("button", { name: "Stage missions" }));
    expect(
      screen.getByText("Equipment purchase", {selector: ".bw-missions li span"}).closest("li"),
    ).toHaveAttribute("data-done", "true");
    expect(
      screen.getByText("Source-document control", {selector: ".bw-missions li span"}).closest("li"),
    ).toHaveAttribute("data-done", "false");
  });
  it("preserves the previously completed levels and offers Level 6 as the next step", async () => {
    let game = initialState();
    for (const document of firstDayDocuments)
      game = submitFirstDayDocument(
        game,
        document.id,
        JSON.stringify(document.expected),
        1000,
      ).state;
    fixture.gameState = markFirstShiftLedgerReviewed(game);
    setSavedProgress([...stepIds], [...bootcampMissionIds]);
    render(view());
    await screen.findByText("7 / 8");
    expect(screen.getByText("Accepted core missions")).toBeVisible();
    expect(screen.getByText("First Shift · local")).toBeVisible();
    expect(screen.getByText("24 / 29")).toBeVisible();
    expect(
      screen.getByText("5 / 5"),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Start mission" })).toHaveAttribute(
      "href", "/en/bootcamp/financial-statements?mission=classify-balances",
    );
  });
  it("submits bounded beta feedback without asking for contact details", async () => {
    render(view());
    await screen.findByRole("link", { name: "Start mission" });
    fireEvent.click(screen.getByRole("button", { name: "Stage missions" }));
    await screen.findByText("Help improve the beta");
    fireEvent.click(screen.getByText("Help improve the beta"));
    fireEvent.change(screen.getByLabelText("Experience rating"), {
      target: { value: "4" },
    });
    fireEvent.change(screen.getByLabelText("Topic"), {
      target: { value: "navigation" },
    });
    fireEvent.change(screen.getByLabelText("Optional note"), {
      target: { value: "The next step was clear." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send feedback" }));
    await screen.findByText("Thank you — feedback saved.");
    expect(fixture.request).toHaveBeenCalledWith("me/beta-feedback", "POST", {
      rating: 4,
      topic: "navigation",
      comment: "The next step was clear.",
    });
    expect(screen.queryByLabelText(/email|phone/i)).toBeNull();
  });
  it.each([null, "graduate", "working-accountant"] as const)(
    "preserves non-student navigation for %s",
    async (persona) => {
      fixture.identity = persona
        ? { ...identity(), profile: { ...identity().profile, persona } }
        : null;
      render(
        <StudentJourneyProvider locale="en">
          <p>Existing advanced or guest page</p>
        </StudentJourneyProvider>,
      );
      expect(screen.getByText("Existing advanced or guest page")).toBeTruthy();
      expect(fixture.request).not.toHaveBeenCalled();
    },
  );
});
