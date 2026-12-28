/**
 * Presentation coordinates for company-campus-map.webp (1672 × 941).
 * The lower row runs 1→4 right-to-left; the upper row runs 5→8 left-to-right.
 * Coordinates are deliberately independent of the accounting journey and status.
 */
const mapWidth = 1672;
const mapHeight = 941;
type Point = readonly [number, number];
type CampusPlot = {
  readonly labelY: number;
  readonly boundary: readonly [Point, Point, Point, Point];
};
const campusPlots: readonly CampusPlot[] = [
  { labelY: 398, boundary: [[1255, 451], [1570, 450], [1572, 600], [1182, 590]] },
  { labelY: 398, boundary: [[882, 455], [1163, 459], [1071, 591], [825, 585]] },
  { labelY: 398, boundary: [[514, 455], [805, 456], [724, 586], [416, 575]] },
  { labelY: 398, boundary: [[176, 453], [438, 456], [355, 581], [67, 567]] },
  { labelY: 198, boundary: [[237, 252], [489, 258], [437, 352], [157, 347]] },
  { labelY: 198, boundary: [[574, 256], [824, 256], [816, 353], [527, 351]] },
  { labelY: 198, boundary: [[904, 255], [1157, 256], [1196, 352], [901, 351]] },
  { labelY: 198, boundary: [[1232, 252], [1479, 252], [1552, 352], [1273, 350]] },
];

export function campusLotStyle(number: number) {
  const plot = campusPlots[number - 1];
  if (!plot) throw new RangeError("Unknown campus plot: " + number);
  const { boundary, labelY } = plot;
  const left = Math.min(...boundary.map(([x]) => x)) - 4;
  const right = Math.max(...boundary.map(([x]) => x)) + 4;
  const bottom = Math.max(...boundary.map(([, y]) => y)) + 12;
  const width = right - left;
  const height = bottom - labelY;
  const centerX = boundary.reduce((sum, [x]) => sum + x, 0) / 4;
  const centerY = boundary.reduce((sum, [, y]) => sum + y, 0) / 4;
  const format = (value: number) => `${value.toFixed(3)}%`;
  const point = ([x, y]: Point) =>
    `${format((x - left) / width * 100)} ${format((y - labelY) / height * 100)}`;
  const outer = boundary.map(point);
  // A small inset polygon creates a narrow real outline, not a rectangular card.
  const inner = boundary.map(([x, y]) =>
    point([x + (centerX - x) * 0.025, y + (centerY - y) * 0.035]),
  ).reverse();
  return {
    "--campus-left": format(left / mapWidth * 100),
    "--campus-top": format(labelY / mapHeight * 100),
    "--campus-width": format(width / mapWidth * 100),
    "--campus-height": format(height / mapHeight * 100),
    "--campus-center-x": format((centerX - left) / width * 100),
    "--campus-center-y": format((centerY - labelY) / height * 100),
    "--campus-shape": `polygon(${outer.join(", ")})`,
    "--campus-outline": `polygon(evenodd, ${[...outer, outer[0], ...inner, inner[0], outer[0]].join(", ")})`,
  };
}

export const campusMinZoom = 1;
export const campusMaxZoom = 3.25;
export function campusFocusZoom(width: number) {
  return Math.min(campusMaxZoom, Math.max(1.5, Math.ceil(840 / Math.max(1, width) * 4) / 4));
}
