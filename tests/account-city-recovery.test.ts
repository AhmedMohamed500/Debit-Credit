import { describe, expect, it } from "vitest";
import { accountLearningGuide } from "@/data/account-learning-guide";
import { accountLessons } from "@/data/account-city-lessons";
import { accountTreatmentPending } from "@/lib/accounting/account-content-assurance";
import { accountSimulations, availableAccountingCase, projectAccountSimulation } from "@/lib/accounting/account-city-simulations";
import { gradeWorkbench } from "@/lib/accounting/workbench";

const expected: Record<string, [number,number,number,number,number]> = {
  "1100":[4350,4350,0,4350,-650], "1101":[2500,9350,0,9350,-650], "1110":[5800,10000,0,10000,0],
  "1120":[0,7500,0,7500,7500], "1132":[0,7000,0,7000,0], "1141":[11000,19000,0,19000,-1000],
  "1200":[1120,3520,1400,2120,1120], "1300":[36000,42000,0,42000,-8000], "1390":[-8000,42000,0,42000,-8000],
  "2100":[-7000,27000,7000,20000,0], "2210":[0,6250,0,6250,-3750], "2300":[-16000,20700,16000,4700,-300],
  "3100":[-20000,20000,0,20000,0], "4100":[-10000,10000,0,10000,4000], "4200":[-9600,9600,0,9600,9600],
  "5010":[1280,3520,1400,2120,1120],
};
describe("Account City recovery batch", () => {
  it.each(Object.entries(expected))("uses balanced, independently checked projections and a separate variation for %s", (code, value) => {
    const entry = accountSimulations.get(code)!;
    expect(entry).toBeTruthy();
    expect(entry.check.prompt.en).not.toBe(entry.change.evidence.en);
    const ledger = projectAccountSimulation(entry.cycle.opening, entry.cycle.stages, entry.cycle.stages.length);
    expect([ledger.rows.find((row) => row.code === code)?.closing ?? 0, ledger.closing.assets, ledger.closing.liabilities,
      ledger.closing.equity, ledger.totals.profit]).toEqual(value);
    for (const [index, event] of entry.cycle.stages.entries()) {
      expect(availableAccountingCase(event)).toBe(true);
      expect(gradeWorkbench(event,event.choice,event.entries)).toBe("correct");
      if (event.entries.length) expect(gradeWorkbench(event,event.choice,event.entries.slice(1))).not.toBe("correct");
      const projected=projectAccountSimulation(entry.cycle.opening,entry.cycle.stages,index+1);
      expect(projected.rows.reduce((sum,row)=>sum+row.closing,0)).toBe(0);
      expect(projected.closing.assets).toBe(projected.closing.equity+projected.closing.liabilities);
    }
    expect(availableAccountingCase(entry.change)).toBe(true);
    expect(gradeWorkbench(entry.change,entry.change.choice,entry.change.entries)).toBe("correct");
  });
  it("accounts for all 197 stable references and keeps all 32 quarantined accounts out of the batch", () => {
    expect(accountLearningGuide).toHaveLength(197);
    expect(accountLearningGuide.every(({code})=>accountLessons.has(code))).toBe(true);
    expect(accountLearningGuide.filter(({code})=>accountTreatmentPending(code))).toHaveLength(32);
    expect([...accountSimulations.keys()].some(accountTreatmentPending)).toBe(false);
  });
});
