import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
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
await writeFile(join(root, "vercel.json"), JSON.stringify({
  framework: null,
  buildCommand: null,
  installCommand: null,
  outputDirectory: ".",
  redirects: [
    { source: "/", destination: "https://debit-credit-nine.vercel.app/ar", permanent: false },
    { source: "/ar", destination: "https://debit-credit-nine.vercel.app/ar", permanent: false },
    { source: "/ar/", destination: "https://debit-credit-nine.vercel.app/ar", permanent: false },
    { source: "/en", destination: "https://debit-credit-nine.vercel.app/en", permanent: false },
    { source: "/en/", destination: "https://debit-credit-nine.vercel.app/en", permanent: false },
  ],
}, null, 2) + "\n");
console.log(root);
