// Genera las miniaturas para compartir (1200x630) de la portada, los servicios y contacto
// en public/img/og/<archivo>.jpg. Los casos usan su propia imagen (public/img/casos/*/og.jpg).
//
// Uso: node scripts/servicios.mjs && node scripts/og.mjs   (necesita Google Chrome instalado)
// Lee scripts/og-paginas.json, que escribe servicios.mjs con el título y texto de cada página.
// Después vuelve a correr servicios.mjs para que el ?v= de cada og:image tome la imagen nueva.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const paginas = JSON.parse(readFileSync(join(root, "scripts", "og-paginas.json"), "utf8"));
const solo = process.argv.slice(2);
const pub = (r) => pathToFileURL(join(root, "public", r)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const html = (p) => `<!doctype html><html lang="${p.lang ?? "es"}"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500&family=Karla:wght@400;700&display=block">
<style>
@font-face{font-family:"Chaney";src:url("${pub("fonts/chaney-ultraextended.otf")}")}
*{box-sizing:border-box}
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#fff;color:#000;-webkit-font-smoothing:antialiased}
.og{display:flex;width:1200px;height:630px}
.txt{flex:1;display:flex;flex-direction:column;padding:56px 64px 52px}
.top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:22px}
.top img{height:30px;display:block}
.label{font-family:Karla,sans-serif;font-weight:700;font-size:17px;letter-spacing:-.4px;text-transform:uppercase}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center}
h1{font-family:Inter,sans-serif;font-weight:500;font-size:${p.imagen ? 64 : 80}px;line-height:1.04;letter-spacing:${p.imagen ? -2.6 : -3.4}px;margin:0 0 24px;text-wrap:balance}
p{font-family:Karla,sans-serif;font-size:25px;line-height:1.3;letter-spacing:-.8px;color:#6b6b6b;margin:0;max-width:${p.imagen ? 560 : 900}px}
.bottom{display:flex;justify-content:space-between;align-items:flex-end}
.ruido{font-family:Chaney,sans-serif;font-size:15px;letter-spacing:.06em}
.foto{width:470px;height:630px;object-fit:cover;display:block}
</style></head><body><div class="og">
<div class="txt">
  <div class="top"><img src="${pub("img/isnom.svg")}" alt=""><span class="label">${esc(p.etiqueta)}</span></div>
  <div class="mid"><h1>${esc(p.titulo)}</h1><p>${esc(p.lead)}</p></div>
  <div class="bottom"><span class="label">isnom.org</span><span class="ruido">${p.lang === "en" ? "BE YOURSELF" : "HAZ RUIDO"}</span></div>
</div>
${p.imagen ? `<img class="foto" src="${pub(p.imagen.replace(/^\//, ""))}" alt="">` : ""}
</div></body></html>`;

const tmp = mkdtempSync(join(tmpdir(), "isnom-og-"));
mkdirSync(join(root, "public", "img", "og"), { recursive: true });
for (const p of paginas) {
	if (solo.length && !solo.includes(p.archivo)) continue;
	const fuente = join(tmp, `${p.archivo}.html`);
	const png = join(tmp, `${p.archivo}.png`);
	const jpg = join(root, "public", "img", "og", `${p.archivo}.jpg`);
	mkdirSync(dirname(fuente), { recursive: true });
	mkdirSync(dirname(jpg), { recursive: true });
	writeFileSync(fuente, html(p));
	execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
		"--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=8000",
		`--user-data-dir=${join(tmp, "perfil")}`, `--screenshot=${png}`, pathToFileURL(fuente).href], { stdio: "ignore" });
	execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "88", png, "--out", jpg], { stdio: "ignore" });
	console.log(`img/og/${p.archivo}.jpg`);
}
rmSync(tmp, { recursive: true, force: true });
