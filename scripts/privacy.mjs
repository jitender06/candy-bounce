import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const { title, version, sections, effectiveDate, introduction } = JSON.parse(
  readFileSync("src/game/privacy.json", "utf8"),
);
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fff7f4;color:#392949;font:1.08rem/1.65 system-ui,sans-serif}
main{max-width:48rem;padding:clamp(1.3rem,5vw,3rem);margin:auto}
header{background:#492664;color:#fff9ed;border-bottom:6px solid #ffbb77}
header div{max-width:48rem;margin:auto;padding:2.6rem clamp(1.3rem,5vw,3rem)}
h1{font-size:clamp(2rem,6vw,3rem);line-height:1.1;margin:.5rem 0}
small{font-weight:700;letter-spacing:.06em;color:#ffdaa4}
h2{margin:0 0 .5rem;font-size:1.32rem;color:#792653;line-height:1.28}
section{padding:1.4rem 0;border-bottom:1px solid #ebd7dc}
section:first-child{padding-top:0}
p{margin:0;overflow-wrap:anywhere}
</style>
</head>
<body>
<header><div><small>GAME VERSION ${esc(version)}</small><h1>${esc(title)}</h1></div></header>
<main>
<p>Effective ${esc(effectiveDate)}</p><p>${esc(introduction)}</p>
${sections.map(([heading, body]) => `<section><h2>${esc(heading)}</h2><p>${esc(body)}</p></section>`).join("\n")}
</main>
</body></html>
`;
const folder = "website/candybounce/privacy";
const file = folder + "/index.html";
if (process.argv.includes("--check"))
  assert.equal(readFileSync(file, "utf8").replaceAll("\r\n", "\n"), html);
else {
  mkdirSync(folder, { recursive: true });
  writeFileSync(file, html);
}
