import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  campusFocusZoom,
  campusLotStyle,
  campusMaxZoom,
  campusMinZoom,
} from "@/lib/student/construction-campus-layout";

describe("company campus presentation", () => {
  it("has a real, unlabelled campus background and eight distinct in-bounds lots", () => {
    expect(existsSync("public/build-world/company-campus-map.webp")).toBe(true);
    const lots = Array.from({ length: 8 }, (_, index) => campusLotStyle(index + 1));
    expect(new Set(lots.map((lot) => lot["--campus-left"] + lot["--campus-top"])).size).toBe(8);
    for (const lot of lots) {
      const [left, top, width, height] = [
        lot["--campus-left"], lot["--campus-top"],
        lot["--campus-width"], lot["--campus-height"],
      ].map(parseFloat);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(top).toBeGreaterThanOrEqual(0);
      expect(left + width).toBeLessThanOrEqual(100);
      expect(top + height).toBeLessThanOrEqual(100);
      expect(lot["--campus-outline"]).toContain("polygon(evenodd,");
    }
    const x = lots.map((lot) => parseFloat(lot["--campus-left"]));
    expect(x[0]).toBeGreaterThan(x[1]);
    expect(x[1]).toBeGreaterThan(x[2]);
    expect(x[2]).toBeGreaterThan(x[3]);
    expect(x[4]).toBeLessThan(x[5]);
    expect(x[5]).toBeLessThan(x[6]);
    expect(x[6]).toBeLessThan(x[7]);
    expect(parseFloat(lots[0]["--campus-top"])).toBeGreaterThan(parseFloat(lots[4]["--campus-top"]));
  });
  it.each([320, 390, 768, 1440, 1920])("focus zoom stays within bounds at %i px", (width) => {
    const zoom = campusFocusZoom(width);
    expect(zoom).toBeGreaterThan(campusMinZoom);
    expect(zoom).toBeLessThanOrEqual(campusMaxZoom);
    expect(width * zoom).toBeGreaterThanOrEqual(840);
  });
});
