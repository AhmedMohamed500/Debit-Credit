import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { build } from "esbuild";

// Export only the same pilot component used by the integrated app. This project
// has no application API routes, origin credentials, auth or database settings.
const root = resolve("artifacts/accounting-reality/public-site");
const source = "app/[locale]/bootcamp/accounting-reality/reality.css";
await mkdir(root, { recursive: true });
await build({
  stdin: {
    contents: `import { createRoot } from "react-dom/client";
      import { AccountingReality } from "./components/platform/accounting-reality";
      const locale = document.documentElement.lang === "ar" ? "ar" : "en";
      const root = document.getElementById("accounting-reality");
      createRoot(root).render(<AccountingReality locale={locale} standalone />);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2020",
  outfile: join(root, "pilot.js"),
  define: { "process.env.NODE_ENV": '"production"' },
});
const reset = '@font-face{font-family:PilotCairo;src:url("/cairo.ttf") format("truetype");font-weight:200 1000;font-display:swap}body{margin:0;font-family:system-ui,Arial,sans-serif;background:#081929}html[lang="ar"] body{font-family:PilotCairo,system-ui,Arial,sans-serif}*{box-sizing:border-box}';
await writeFile(join(root, "pilot.css"), reset + "\n" + await readFile(source, "utf8"));
await cp("public/foundations/cairo.ttf", join(root, "cairo.ttf"));
await mkdir(join(root, "final-gaming"), { recursive: true });
for (const asset of ["office", "warehouse", "bank", "treasury", "billing"]) {
  await cp(`public/final-gaming/${asset}.webp`, join(root, "final-gaming", asset + ".webp"));
}
for (const [lang, title] of [["ar", "واقع المحاسبة"], ["en", "Accounting Reality"]]) {
  const html = `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>${title} | Debit &amp; Credit</title>
    <link rel="stylesheet" href="/pilot.css">
    <link rel="preload" href="/final-gaming/office.webp" as="image">
    <script defer src="/pilot.js"></script>
  </head>
  <body><div id="accounting-reality"></div></body>
</html>
`;
  await rm(join(root, lang, "index.html"), { force: true });
  const destination = join(root, lang, "bootcamp", "accounting-reality");
  await mkdir(destination, { recursive: true });
  await writeFile(join(destination, "index.html"), html);
}
// The approved marketing page shares the public demo project and keeps its own
// path. The existing root redirect and the standalone exercise URLs still work.
const landingSource = await build({
  stdin: {
    contents: `import { MarketingLanding } from "./components/platform/marketing-landing";
      import { renderToString } from "react-dom/server";
      export default (locale) => renderToString(<MarketingLanding locale={locale} standalone />);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  jsx: "automatic",
  platform: "node",
  format: "esm",
  banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(process.cwd() + "/package.json");' },
  write: false,
});
const renderLanding = (await import("data:text/javascript;base64," + Buffer.from(landingSource.outputFiles[0].contents).toString("base64"))).default;
await build({
  stdin: {
    contents: `import { hydrateRoot } from "react-dom/client";
      import { MarketingLanding } from "./components/platform/marketing-landing";
      const locale = document.documentElement.lang === "ar" ? "ar" : "en";
      hydrateRoot(document.getElementById("marketing-landing"), <MarketingLanding locale={locale} standalone />);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2020",
  outfile: join(root, "landing.js"),
  define: { "process.env.NODE_ENV": '"production"' },
});
const landingRevision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const landingAssets = join(root, "landing", "approved-implementation");
await cp("public/landing/approved-implementation", landingAssets, { recursive: true });
await cp("public/landing/v3", join(root, "landing", "v3"), { recursive: true });
await cp("public/landing/reference-three", join(root, "landing", "reference-three"), { recursive: true });
await cp("public/landing/journey-v5", join(root, "landing", "journey-v5"), { recursive: true });
await cp("public/landing/cinematic-v7", join(root, "landing", "cinematic-v7"), { recursive: true });
await mkdir(join(root, "foundations"), { recursive: true });
await cp("public/foundations/cairo.ttf", join(root, "foundations", "cairo.ttf"));
await writeFile(join(root, "owner-landing.css"), 'html {background:#071c36} body{margin:0} ' + await readFile("app/owner-landing.css", "utf8"));
for (const locale of ["ar", "en"]) {
  const output = join(root, "landing", locale);
  await mkdir(output, { recursive: true });
  const title = locale === "ar" ? "تعلّم المحاسبة عمليًا" : "Learn accounting by doing";
  await writeFile(join(output, "index.html"), `<!doctype html><html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta name="landing-revision" content="${landingRevision}">
<title>${title} | Debit &amp; Credit</title><link rel="stylesheet" href="/owner-landing.css"></head>
<body><div id="marketing-landing">${renderLanding(locale)}</div><script defer src="/landing.js"></script></body></html>`);
}
// Default: all public demo home aliases lead to the SAME self-contained
// landing. Opt into the integrated canonical landing only AFTER its live
// AR+EN guest flow is verified. Never redirect accounting-reality practice.
const configuredOrigin = process.env.CANONICAL_LANDING_ORIGIN?.trim();
const canonicalOrigin = configuredOrigin ? new URL(configuredOrigin) : null;
if (canonicalOrigin && (canonicalOrigin.origin !== "https://debit-credit-nine.vercel.app" || canonicalOrigin.pathname !== "/" || canonicalOrigin.search || canonicalOrigin.hash)) {
  throw new Error("CANONICAL_LANDING_ORIGIN must be the approved official root");
}
const landingDestination = (locale) =>
  canonicalOrigin ? `${canonicalOrigin.origin}/${locale}/landing` : `/landing/${locale}/`;
const redirects = [
  { source: "/", destination: landingDestination("ar"), permanent: false },
  ...["ar", "en"].flatMap(locale => [
    { source: `/${locale}`, destination: landingDestination(locale), permanent: false },
    { source: `/${locale}/`, destination: landingDestination(locale), permanent: false },
    ...(canonicalOrigin ? [
      { source: `/landing/${locale}`, destination: landingDestination(locale), permanent: false },
      { source: `/landing/${locale}/`, destination: landingDestination(locale), permanent: false },
    ] : []),
  ]),
];
await writeFile(join(root, "vercel.json"), JSON.stringify({
  framework: null,
  buildCommand: null,
  installCommand: null,
  outputDirectory: ".",
  redirects,
}, null, 2) + "\n");
console.log(root);
