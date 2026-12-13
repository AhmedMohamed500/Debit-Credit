import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AccountCityLesson } from "@/components/academy/account-city-lesson";
import { accountLessons } from "@/data/account-city-lessons";
import { accountLearningGuide } from "@/data/account-learning-guide";
import { accountTreatmentPending } from "@/lib/accounting/account-content-assurance";

const find = (code: string) => accountLearningGuide.find((account) => account.code === code)!;
afterEach(cleanup);

describe("account-specific city lessons", () => {
  it("covers the exact catalog with independently written bilingual tasks and respects every hold", () => {
    expect([...accountLessons.keys()].sort()).toEqual(accountLearningGuide.map((a) => a.code).sort());
    expect(new Set([...accountLessons.values()].map((lesson) => lesson.task.ar)).size).toBe(197);
    expect(new Set([...accountLessons.values()].map((lesson) => lesson.task.en)).size).toBe(197);
    for (const account of accountLearningGuide)
      expect(accountLessons.get(account.code)?.mode === "held").toBe(accountTreatmentPending(account.code));
  });

  it("checks the insurance balance and explains the result", () => {
    render(<AccountCityLesson account={find("1141")} locale="en" />);
    const answer = screen.getByRole("spinbutton");
    fireEvent.change(answer, { target: { value: 12000 } });
    fireEvent.click(screen.getByRole("button", { name: "Check my answer" }));
    expect(screen.getByRole("status")).toHaveAttribute("data-correct", "false");
    fireEvent.change(answer, { target: { value: 11000 } });
    fireEvent.click(screen.getByRole("button", { name: "Check my answer" }));
    expect(screen.getByRole("status")).toHaveTextContent("11,000 remains prepaid.");
  });

  it("uses decision choices for staff advances and an evidence-only view for held accounts", () => {
    const lesson = render(<AccountCityLesson key="1132" account={find("1132")} locale="ar" />);
    fireEvent.click(screen.getByRole("button", { name: /الموظف ملزم برد المبلغ/ }));
    expect(screen.getByRole("status")).toHaveAttribute("data-correct", "true");
    lesson.rerender(<AccountCityLesson key="1151" account={find("1151")} locale="ar"><p>Held journal</p></AccountCityLesson>);
    expect(screen.getByText(/المعالجة قيد المراجعة/)).toBeVisible();
    expect(screen.queryByText("Held journal")).toBeNull();
  });
});
