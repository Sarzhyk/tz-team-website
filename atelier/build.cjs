const {
  readFileSync: read,
  writeFileSync: write,
  cpSync: cp,
  mkdirSync: mkdir,
} = require("node:fs");
const { buildSync } = require("esbuild");
mkdir("dist", { recursive: true });
for (const file of [
  "site.css",
  "calculator.css",
  "dialogs.css",
  "site.js",
  "assets",
])
  cp("../" + file, "dist/" + file, { recursive: true });
// Private preview only. Keep the production shell, language, navigation and lead form.
const html = read("../index.html", "utf8").replace(
  /<script src="\.\/calculator-prices.js[^\n]+?(?=<script src="\.\/site.js)/,
  '<script src="./app.js" defer></script>',
);
write("dist/index.html", html);
const common = { bundle: true, minify: true, target: "es2020" };
buildSync({
  ...common,
  entryPoints: ["ui.js"],
  outfile: "dist/app.js",
  loader: { ".css": "text", ".html": "text" },
  external: ["./view.mjs"],
});
buildSync({
  ...common,
  entryPoints: ["scene.js"],
  outfile: "dist/view.mjs",
  format: "esm",
});
// Optional review page with matched mobile captures.
cp("review.html", "dist/review.html");
cp("screenshots", "dist/screenshots", { recursive: true });
