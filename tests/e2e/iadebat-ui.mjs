import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const require = createRequire("/opt/npm-tools/");
const { chromium } = require("playwright");
const dist = path.resolve("dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  let f = path.join(dist, decodeURIComponent(q.url.split("?")[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
  r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(0);
const port = srv.address().port;
const res = []; const ok = (n, c, d = "") => { res.push([n, !!c, d]); console.log(c ? "OK " : "KO ", n, d); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
for (const [nom, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  const pg = await ctx.newPage(); const erreurs = [];
  pg.on("pageerror", (e) => erreurs.push(e.message));
  await pg.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await pg.waitForTimeout(1500);
  const txt = await pg.evaluate(() => document.body.innerText);
  ok(`${nom}: 0 « bouquet »`, !/bouquet/i.test(txt));
  ok(`${nom}: 0 « TOUT OUVRIR » en double`, (txt.match(/tout ouvrir/gi) || []).length <= 1, String((txt.match(/tout ouvrir/gi) || []).length));
  ok(`${nom}: pas de bouton Tarifs`, !/tarifs\s*&|15 € · 40 €/i.test(txt));
  const haut = await pg.evaluate(() => Math.min(...[...document.querySelectorAll("header")].map((h) => h.getBoundingClientRect().top)));
  ok(`${nom}: en-tête top >= 0`, haut >= 0, String(haut));
  ok(`${nom}: 0 débordement horizontal`, await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  ok(`${nom}: champ sujet libre visible`, await pg.getByTestId("sujet-perso").isVisible().catch(() => false));
  const bouton = pg.getByTestId("sujet-hasard");
  if (await bouton.isVisible().catch(() => false)) {
    const titres = new Set();
    for (let i = 0; i < 10; i++) { await bouton.click(); await pg.waitForTimeout(150); titres.add(await pg.evaluate(() => (document.querySelector("h1,h2")?.textContent || "") + document.body.innerText.length)); }
    const vus = await pg.evaluate(() => JSON.parse(localStorage.getItem("iadebat_sujets_vus_v1") || "[]"));
    ok(`${nom}: 10 clics → 10 sujets différents mémorisés`, new Set(vus).size === 10, String(new Set(vus).size));
  } else ok(`${nom}: bouton sujet au hasard visible`, false);
  const cb = pg.getByTestId("confort-avis");
  const r = await cb.boundingBox();
  ok(`${nom}: « Confort & Avis » ≥48px`, r && r.height >= 48 && r.width >= 48, JSON.stringify(r));
  ok(`${nom}: « Confort & Avis » ne chevauche rien`, await pg.evaluate(() => { const b = document.querySelector('[data-testid="confort-avis"]'); const q = b.getBoundingClientRect(); return [[.2,.5],[.5,.5],[.8,.5]].every(([x,y]) => { const e = document.elementFromPoint(q.left + q.width*x, q.top + q.height*y); return e && (e === b || b.contains(e)); }); }));
  await cb.click(); await pg.getByTestId("theme-clair").click();
  ok(`${nom}: thème Clair appliqué`, await pg.evaluate(() => document.documentElement.dataset.theme === "clair"));
  await pg.getByTestId("confort-senior").click();
  ok(`${nom}: confort senior appliqué`, await pg.evaluate(() => document.documentElement.classList.contains("iad-senior")));
  await pg.screenshot({ path: `/tmp/iadebat-clair-${nom}.png` });
  await pg.getByRole("button", { name: "Fermer" }).first().click();
  ok(`${nom}: 0 erreur JS`, erreurs.length === 0, erreurs.join("|").slice(0, 200));
  await pg.screenshot({ path: `/tmp/iadebat-${nom}.png` });
  await ctx.close();
}
await browser.close(); srv.close();
process.exit(res.some((r) => !r[1]) ? 1 : 0);
