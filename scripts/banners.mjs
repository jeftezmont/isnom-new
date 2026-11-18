// Genera los banners ilustrados de cada servicio en public/img/servicios/<slug>.svg.
// Todos comparten el mismo lenguaje: fondo crema con retícula, líneas finas, olivo y negro.
// Lienzo 2400×830; en móvil la página recorta al centro (x 600–1800), ahí va lo principal.
// Cada banner se arma en grupos (izq, centro, der). Después se miden en Chrome y se acomodan:
// el centro queda en x=1200 y cada lateral centrado en el espacio libre de su lado.
// Uso: node scripts/banners.mjs
import { writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const O = "#6b7339", OC = "#e3e6cf", K = "#000", BG = "#f4f3ec", W = "#fff", G = "#6b6b6b";
const DIR = new URL("../public/img/servicios/", import.meta.url);
mkdirSync(DIR, { recursive: true });

// Pseudoaleatorio con semilla para que el resultado sea siempre el mismo.
const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" class="m" xml:space="preserve"${o.a ? ` text-anchor="${o.a}"` : ""}${o.f ? ` style="fill:${o.f}"` : ""}${o.s ? ` font-size="${o.s}"` : ""}>${s}</text>`;
const big = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" class="t" font-size="${size}" font-weight="500" letter-spacing="${-size * 0.045}"${o.a ? ` text-anchor="${o.a}"` : ""} fill="${o.f ?? K}">${s}</text>`;
const r = (x, y, w, h, fill = "none", o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${o.s !== false && (o.s || fill === "none" || fill === W || fill === BG) ? ` stroke="${o.s && o.s !== true ? o.s : K}" stroke-width="${o.sw ?? 1.5}"` : ""}${o.rx ? ` rx="${o.rx}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
const l = (x1, y1, x2, y2, c = "k") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const c = (cx, cy, rr, fill = "none", o = {}) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${fill}"${fill === "none" || o.s ? ` stroke="${o.s ?? K}" stroke-width="${o.sw ?? 1.5}"` : ""}${o.d ? ` stroke-dasharray="6 7"` : ""}/>`;
const reg = (x, y) => `<g class="k" transform="translate(${x} ${y})"><circle r="16"/><line x1="-26" y1="0" x2="26" y2="0"/><line x1="0" y1="-26" x2="0" y2="26"/></g>`;
const ventana = (x, y, w, h, url) => `${r(x, y, w, h, W)}${l(x, y + 40, x + w, y + 40)}${c(x + 22, y + 20, 6, "none")}${c(x + 42, y + 20, 6, "none")}${c(x + 62, y + 20, 6, "none")}${url ? `${r(x + w / 2 - 130, y + 9, 260, 22, BG, { rx: 11, s: false })}${t(x + w / 2, y + 25, url, { a: "middle", s: 13 })}` : ""}`;
const barras = (x, y, w, n, h = 10, gap = 18, fill = "#d6d6cc") => Array.from({ length: n }, (_, i) => r(x, y + i * gap, i === n - 1 ? w * 0.6 : w, h, fill, { s: false })).join("");

const marco = (contenido, aria) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 830" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${aria}">
<defs>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#dcdccf" stroke-width="1"/></pattern>
<pattern id="grid5" width="200" height="200" patternUnits="userSpaceOnUse"><path d="M200 0H0V200" fill="none" stroke="#c9caba" stroke-width="1.2"/></pattern>
<marker id="flecha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${K}"/></marker>
</defs>
<style>.t{font-family:Inter,"Helvetica Neue",Helvetica,Arial,sans-serif}.m{font-family:"SF Mono",Menlo,Consolas,monospace;font-size:15px;letter-spacing:1px;fill:${G}}.g{fill:none;stroke:${O};stroke-width:1.5}.d{fill:none;stroke:${O};stroke-width:1.5;stroke-dasharray:6 7}.k{fill:none;stroke:${K};stroke-width:1.5}</style>
<rect width="2400" height="830" fill="${BG}"/><rect width="2400" height="830" fill="url(#grid)"/><rect width="2400" height="830" fill="url(#grid5)"/>
${contenido}
<path transform="translate(2290 80)" d="M0-14L14 0L0 14L-14 0Z" fill="${O}"/>${reg(110, 80)}${reg(2290, 750)}
</svg>
`;

const banners = {};
const sinVertical = new Set();

// 1. Sitios y plataformas web: código, navegador con el sitio y su versión móvil.
banners["sitios-y-plataformas-web"] = ["Sitio web en construcción: código, ventana de navegador y versión móvil", (() => {
	const codigo = [["01", '<span>&lt;header</span> class="nav"&gt;'], ["02", '  &lt;a href="/"&gt;ISNOM&lt;/a&gt;'], ["03", "<span>&lt;/header&gt;</span>"], ["04", "<span>&lt;main&gt;</span>"], ["05", "  &lt;h1&gt;Haz ruido.&lt;/h1&gt;"], ["06", '  &lt;a class="btn"&gt;Cotiza&lt;/a&gt;'], ["07", '  &lt;section class="grid"&gt;'], ["08", "    ..."], ["09", "<span>&lt;/main&gt;</span>"]];
	let s = codigo.map(([n, line], i) => `<text x="150" y="${250 + i * 34}" class="m" font-size="17" xml:space="preserve"><tspan style="fill:#b0b0a4">${n}</tspan>  ${line.replace(/<span>(.*?)<\/span>/g, `<tspan style="fill:${O}">$1</tspan>`)}</text>`).join("");
	s += t(150, 600, "HTML · CSS · CMS");
	s += "@@centro@@";
	// ventana CMS detrás
	s += ventana(700, 210, 420, 400) + r(700, 250, 110, 360, K, { s: false }) + barras(720, 280, 70, 6, 8, 30, "#5a5a5a") + barras(840, 290, 240, 4, 12, 34);
	// ventana principal
	const x = 840, y = 120, w = 720, h = 560;
	s += ventana(x, y, w, h, "isnom.org");
	s += r(x + 30, y + 64, 90, 16, K, { s: false }) + r(x + w - 230, y + 68, 50, 8, "#bdbdb2", { s: false }) + r(x + w - 165, y + 68, 50, 8, "#bdbdb2", { s: false }) + r(x + w - 100, y + 68, 70, 8, "#bdbdb2", { s: false });
	s += l(x, y + 100, x + w, y + 100);
	s += r(x + 30, y + 125, w - 60, 210, O, { s: false }) + big(x + 60, y + 225, "Haz ruido.", 64, { f: W }) + r(x + 62, y + 260, 260, 10, OC, { s: false }) + r(x + 62, y + 282, 180, 10, OC, { s: false });
	for (let i = 0; i < 3; i++) { const cx = x + 30 + i * 226; s += r(cx, y + 360, 208, 120, OC, { s: false }) + r(cx, y + 494, 160, 10, "#bdbdb2", { s: false }) + r(cx, y + 512, 110, 10, "#d6d6cc", { s: false }); }
	// regla de breakpoints
	s += l(x, 95, x + w, 95) + l(x, 87, x, 103) + l(x + w, 87, x + w, 103) + t(x + w / 2, 82, "1440 PX", { a: "middle" });
	s += "@@der@@";
	// móvil
	const px = 1660, py = 210;
	s += r(px, py, 230, 450, W, { rx: 30 }) + r(px + 85, py + 16, 60, 8, K, { rx: 4, s: false }) + r(px + 20, py + 46, 60, 12, K, { s: false }) + r(px + 20, py + 74, 190, 140, O, { s: false }) + r(px + 38, py + 160, 120, 10, OC, { s: false }) + r(px + 20, py + 230, 190, 90, OC, { s: false }) + r(px + 20, py + 334, 190, 90, OC, { s: false });
	s += t(px + 115, py + 490, "375 PX", { a: "middle" });
	s += t(1960, 420, "RESPONSIVE") + t(1960, 446, "RÁPIDO · SEO") + t(1960, 472, "ADMINISTRABLE");
	return s;
})()];

// 2. Software a la medida: base de datos, panel del sistema y tablero de tareas.
banners["software-a-la-medida"] = ["Sistema a la medida: esquema de base de datos, panel con indicadores y tablero de tareas", (() => {
	const tabla = (x, y, nombre, campos) => r(x, y, 220, 48 + campos.length * 30, W) + r(x, y, 220, 36, K, { s: false }) + t(x + 16, y + 24, nombre, { f: W }) + campos.map((f, i) => t(x + 16, y + 62 + i * 30, f)).join("");
	let s = tabla(150, 150, "clientes", ["id", "nombre", "rfc"]) + tabla(150, 450, "facturas", ["id", "cliente_id", "total"]) + tabla(450, 300, "pedidos", ["id", "cliente_id", "estado", "fecha"]);
	s += `<path d="M370 200 C 410 200, 410 350, 450 350" class="g"/><path d="M370 500 C 410 500, 410 380, 450 380" class="g"/>` + c(370, 200, 5, O) + c(450, 350, 5, O) + c(370, 500, 5, O) + c(450, 380, 5, O);
	s += "@@centro@@";
	// panel
	const x = 820, y = 120, w = 760, h = 580;
	s += ventana(x, y, w, h, "app.cliente.mx") + r(x, y + 40, 150, h - 40, K, { s: false });
	s += r(x + 22, y + 66, 70, 14, W, { s: false }) + [0, 1, 2, 3, 4].map((i) => r(x + 22, y + 120 + i * 40, i === 1 ? 106 : 90, 10, i === 1 ? O : "#5a5a5a", { s: false })).join("");
	const kpi = [["128", "PEDIDOS"], ["97%", "A TIEMPO"], ["32", "CLIENTES"]];
	kpi.forEach(([n, lbl], i) => { const kx = x + 180 + i * 190; s += r(kx, y + 70, 170, 110, i === 1 ? OC : W, { s: true }) + big(kx + 18, y + 138, n, 48) + t(kx + 18, y + 164, lbl, { s: 12 }); });
	const alt = [90, 140, 110, 180, 150, 210, 170, 240];
	alt.forEach((a, i) => { s += r(x + 190 + i * 66, y + 440 - a, 40, a, i === 7 ? O : i % 2 ? K : "#bdbdb2", { s: false }); });
	s += l(x + 180, y + 440, x + w - 30, y + 440);
	[0, 1, 2].forEach((i) => { s += l(x + 180, y + 476 + i * 32, x + w - 30, y + 476 + i * 32, "d") + r(x + 190, y + 462 + i * 32, 120, 9, "#bdbdb2", { s: false }) + r(x + 470, y + 462 + i * 32, 80, 9, "#d6d6cc", { s: false }) + r(x + 640, y + 460 + i * 32, 60, 14, i === 0 ? O : OC, { s: false, rx: 7 }); });
	s += "@@der@@";
	// kanban
	["POR HACER", "EN CURSO", "LISTO"].forEach((col, i) => {
		const kx = 1650 + i * 200; s += t(kx, 190, col, { s: 13 }) + l(kx, 204, kx + 180, 204);
		for (let j = 0; j < 3 - (i === 2 ? 1 : 0); j++) s += r(kx, 224 + j * 110, 180, 92, i === 1 && j === 0 ? O : W, { s: !(i === 1 && j === 0) }) + r(kx + 16, 244 + j * 110, 120, 9, i === 1 && j === 0 ? OC : "#bdbdb2", { s: false }) + r(kx + 16, 262 + j * 110, 80, 9, i === 1 && j === 0 ? OC : "#d6d6cc", { s: false });
	});
	s += t(1650, 600, "ERP · CRM · SAAS · MVP");
	return s;
})()];

// 3. Automatización con IA: un flujo de nodos que pasa por un agente.
banners["automatizacion-con-ia"] = ["Flujo automatizado: un correo entra, un agente de IA lo clasifica y lo manda a cada sistema", (() => {
	const nodo = (x, y, txt, fill = W) => r(x, y - 40, 270, 80, fill) + r(x + 18, y - 12, 24, 24, fill === K ? O : K, { s: false }) + t(x + 58, y + 6, txt, fill === K ? { f: W } : {});
	let s = "@@centro@@";
	const cx = 1200, cy = 415;
	s += c(cx, cy, 250, "none", { s: O, d: true }) + c(cx, cy, 180, "none", { s: O, d: true });
	s += nodo(150, 415, "CORREO ENTRANTE") + nodo(520, 415, "LEER ADJUNTO");
	s += nodo(1560, 225, "FACTURA → ERP") + nodo(1560, 415, "COTIZACIÓN → CRM") + nodo(1560, 605, "DUDA → RESPONDER") + nodo(1960, 415, "LISTO", K);
	s += `<g class="k" marker-end="url(#flecha)"><path d="M420 415H516"/><path d="M790 415H1076"/><path d="M1324 415C1440 415 1440 225 1556 225"/><path d="M1324 415H1556"/><path d="M1324 415C1440 415 1440 605 1556 605"/><path d="M1830 225C1900 225 1890 415 1956 415"/><path d="M1830 415H1956"/><path d="M1830 605C1900 605 1890 415 1956 415"/></g>`;
	s += c(cx, cy, 120, O) + big(cx, cy + 32, "IA", 92, { a: "middle", f: W });
	s += `<path transform="translate(${cx + 128} ${cy - 128})" d="M0-22C3-6 6-3 22 0C6 3 3 6 0 22C-3 6-6 3-22 0C-6-3-3-6 0-22Z" fill="${O}"/>`;
	s += t(cx, cy + 290, "AGENTE · CLASIFICA Y DECIDE", { a: "middle" }) + t(150, 560, "AGENTES · FLUJOS · ASISTENTES");
	return s;
})()];

// 4. Eventos digitales: registro, transmisión en vivo y chat.
banners["eventos-digitales"] = ["Evento digital: registro con boleto, transmisión en vivo y chat de asistentes", (() => {
	let s = "";
	const fx = 200, fy = 170;
	s += r(fx, fy, 420, 500, W) + r(fx, fy, 420, 60, K, { s: false }) + t(fx + 24, fy + 37, "REGISTRO", { f: W });
	["NOMBRE", "CORREO", "EMPRESA"].forEach((lbl, i) => { s += t(fx + 24, fy + 100 + i * 80, lbl, { s: 12 }) + r(fx + 24, fy + 112 + i * 80, 372, 40, BG); });
	s += r(fx + 24, fy + 352, 220, 50, K, { s: false }) + t(fx + 134, fy + 383, "CONFIRMAR", { a: "middle", f: W, s: 13 });
	const q = rnd(7); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((i < 2 && j < 2) || q() > 0.5) s += r(fx + 292 + i * 13, fy + 344 + j * 13, 13, 13, K, { s: false });
	s += t(fx + 24, fy + 470, "BOLETO #0427 · ACCESO GENERAL", { s: 12 });
	s += "@@centro@@";
	// pantalla
	const x = 780, y = 140, w = 840, h = 480;
	s += r(x, y, w, h, K, { s: false }) + c(x + w / 2, y + 250, 210, "#1d1d1b") + c(x + w / 2, y + 250, 130, "#2a2b22");
	s += `<path d="M${x + w / 2 - 40} ${y + 195}L${x + w / 2 + 60} ${y + 250}L${x + w / 2 - 40} ${y + 305}Z" fill="${W}"/>`;
	s += r(x + 30, y + 30, 130, 34, O, { s: false }) + c(x + 52, y + 47, 6, W) + t(x + 68, y + 53, "EN VIVO", { f: W, s: 14 }) + t(x + w - 30, y + 53, "1,248 CONECTADOS", { a: "end", f: OC, s: 14 });
	s += r(x + 30, y + h - 40, w - 60, 4, "#444", { s: false }) + r(x + 30, y + h - 40, (w - 60) * 0.62, 4, O, { s: false }) + c(x + 30 + (w - 60) * 0.62, y + h - 38, 9, W);
	s += l(x + w / 2, y + h, x + w / 2, y + h + 50) + l(x + w / 2 - 120, y + h + 50, x + w / 2 + 120, y + h + 50);
	s += "@@der@@";
	// chat
	const cx = 1700; s += r(cx, 170, 480, 500, W) + t(cx + 24, 206, "CHAT") + l(cx, 222, cx + 480, 222);
	[[0, 300, OC], [1, 220, BG], [0, 260, OC], [1, 340, O], [0, 200, OC]].forEach(([der, ww, f], i) => { const bx = der ? cx + 456 - ww : cx + 24; s += r(bx, 244 + i * 78, ww, 60, f, { rx: 14, s: f === BG }) + r(bx + 18, 266 + i * 78, ww * 0.6, 8, f === O ? OC : "#a9a99e", { s: false }) + r(bx + 18, 282 + i * 78, ww * 0.35, 8, f === O ? OC : "#c4c4b8", { s: false }); });
	s += r(cx + 24, 616, 432, 36, BG);
	return s;
})()];

// 5. Foto y video: visor de cámara con tercios, enfoque y datos de exposición.
banners["foto-y-video"] = ["Visor de cámara con regla de tercios, punto de enfoque, tira de película y línea de tiempo de edición", (() => {
	let s = "@@centro@@";
	const x = 760, y = 130, w = 880, h = 560;
	s += r(x, y, w, h, OC, { s: false });
	s += `<path d="M${x} ${y + 360}L${x + 180} ${y + 250}L${x + 330} ${y + 330}L${x + 520} ${y + 210}L${x + 720} ${y + 320}L${x + w} ${y + 260}V${y + h}H${x}Z" fill="${O}"/>`;
	s += `<path d="M${x} ${y + 440}L${x + 260} ${y + 380}L${x + 560} ${y + 450}L${x + w} ${y + 390}V${y + h}H${x}Z" fill="${K}"/>`;
	s += c(x + w * 0.66, y + 170, 70, W);
	[1, 2].forEach((i) => { s += l(x + (w * i) / 3, y, x + (w * i) / 3, y + h, "d") + l(x, y + (h * i) / 3, x + w, y + (h * i) / 3, "d"); });
	const br = (bx, by, sx, sy, n = 50) => `<path d="M${bx} ${by + sy * n}V${by}H${bx + sx * n}" class="k" stroke-width="3"/>`;
	s += `<g style="stroke-width:3">${br(x - 20, y - 20, 1, 1)}${br(x + w + 20, y - 20, -1, 1)}${br(x - 20, y + h + 20, 1, -1)}${br(x + w + 20, y + h + 20, -1, -1)}</g>`;
	const fx = x + w * 0.66, fy = y + 170;
	s += `<g stroke="${K}" stroke-width="2.5" fill="none">${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<path d="M${fx + a * 100} ${fy + b * 70}h${-a * 22}M${fx + a * 100} ${fy + b * 70}v${-b * 22}"/>`).join("")}</g>`;
	s += c(x + 40, y + 38, 8, O) + t(x + 58, y + 44, "REC  00:01:24:12", { f: K }) + t(x + w - 30, y + 44, "4K · 24 FPS", { a: "end", f: K });
	s += t(x + w / 2, y + h + 60, "ISO 400     f/2.8     1/125     5600K", { a: "middle", f: K, s: 16 });
	s += "@@izq@@";
	// tira de película
	const px = 300; s += r(px, 130, 200, 560, K, { s: false });
	for (let i = 0; i < 14; i++) s += r(px + 12, 142 + i * 40, 16, 22, BG, { s: false, rx: 3 }) + r(px + 172, 142 + i * 40, 16, 22, BG, { s: false, rx: 3 });
	for (let i = 0; i < 4; i++) s += r(px + 44, 150 + i * 134, 112, 112, i === 1 ? O : OC, { s: false }) + c(px + 120, 186 + i * 134, 14, i === 1 ? OC : W);
	s += "@@der@@";
	// línea de tiempo
	const tx = 1760; ["V2", "V1", "A1", "A2"].forEach((tr, i) => { s += t(tx, 300 + i * 70, tr, { s: 13 }) + l(tx + 40, 290 + i * 70 + 4, 2220, 290 + i * 70 + 4, "d"); });
	[[0, 80, 140, O], [0, 260, 120, OC], [1, 40, 200, K], [1, 260, 160, K], [2, 40, 380, OC], [3, 120, 220, OC]].forEach(([tr, a, b, f]) => { s += r(tx + a, 270 + tr * 70, b, 40, f, { s: f === OC }); });
	s += l(tx + 230, 230, tx + 230, 560) + `<path d="M${tx + 220} 230h20l-10 14z" fill="${K}"/>`;
	return s;
})()];

// 6. Visuales y 3D: esfera en malla sobre piso en perspectiva y una pantalla LED.
sinVertical.add("visuales-y-3d");
banners["visuales-y-3d"] = ["Visuales 3D: esfera en malla sobre un piso en perspectiva, cubo isométrico y pantalla LED", (() => {
	let s = "@@fondo@@";
	const vx = 1200, vy = 330, piso = 560;
	for (let i = -14; i <= 14; i++) s += l(vx + i * 30, piso, vx + i * 220, 830, "g");
	for (let i = 0; i < 6; i++) { const yy = piso + Math.pow(i / 5, 1.8) * 270; s += l(0, yy, 2400, yy, "g"); }
	s += `<ellipse cx="${vx}" cy="${piso + 20}" rx="190" ry="30" fill="${K}" opacity=".18"/>`;
	const R = 210;
	s += t(vx + R + 30, vy - 120, "MESH · 2,048 POLY") + l(vx + R - 10, vy - 110, vx + R + 24, vy - 124);
	s += "@@centro@@";
	s += c(vx, vy, R, OC, { s: K });
	for (const k of [0.25, 0.55, 0.82]) { s += `<ellipse cx="${vx}" cy="${vy}" rx="${R}" ry="${R * k}" class="g"/>`; }
	for (const k of [0.2, 0.5, 0.8]) { s += `<ellipse cx="${vx}" cy="${vy}" rx="${R * k}" ry="${R}" class="g"/>`; }
	s += l(vx - R, vy, vx + R, vy, "g") + l(vx, vy - R, vx, vy + R, "g");
	const hr = R * 0.8, ang = (g) => [vx + hr * Math.cos((g * Math.PI) / 180), vy + hr * Math.sin((g * Math.PI) / 180)];
	const [h1x, h1y] = ang(205), [h2x, h2y] = ang(255);
	s += `<path d="M${h1x} ${h1y}A${hr} ${hr} 0 0 1 ${h2x} ${h2y}" stroke="${W}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>`;
	s += "@@izq@@";
	// cubo isométrico
	const qx = 430, qy = 330, a = 130;
	const p = (dx, dy) => `${qx + dx} ${qy + dy}`;
	s += `<path d="M${p(0, -a)}L${p(a * 0.87, -a / 2)}L${p(0, 0)}L${p(-a * 0.87, -a / 2)}Z" fill="${OC}" stroke="${K}" stroke-width="1.5"/>`;
	s += `<path d="M${p(-a * 0.87, -a / 2)}L${p(0, 0)}L${p(0, a)}L${p(-a * 0.87, a / 2)}Z" fill="${O}" stroke="${K}" stroke-width="1.5"/>`;
	s += `<path d="M${p(a * 0.87, -a / 2)}L${p(0, 0)}L${p(0, a)}L${p(a * 0.87, a / 2)}Z" fill="${K}" stroke="${K}" stroke-width="1.5"/>`;
	s += `<path d="M${p(-a * 0.87, -a / 2)}L${p(0, -a)}" class="d"/>` + t(qx - 110, qy + 200, "X: 1.00  Y: 1.00  Z: 1.00");
	s += "@@der@@";
	// pantalla LED
	const lx = 1700, ly = 160, cw = 80, ch = 80, q = rnd(11);
	for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const v = q(); const dist = Math.hypot(i - 2.5, j - 1.5); s += r(lx + i * (cw + 4), ly + j * (ch + 4), cw, ch, dist < 1.3 ? O : dist < 2.4 ? (v > 0.4 ? OC : K) : K, { s: false }); }
	s += l(lx + 120, ly + 336, lx + 120, ly + 400) + l(lx + 380, ly + 336, lx + 380, ly + 400) + t(lx, ly - 24, "LED WALL · 6×4 · 3840×2160");
	return s;
})()];

// 7. Producción musical: forma de onda, piano roll y mezcladora.
banners["produccion-musical"] = ["Producción musical: forma de onda, piano roll con notas y mezcladora con faders", (() => {
	let s = "@@izq@@" + big(150, 400, "120", 190) + t(156, 450, "BPM · LA MENOR · 4/4", { s: 16 }) + t(156, 480, "PRODUCCIÓN · GRABACIÓN · MEZCLA");
	s += "@@centro@@";
	const x0 = 720, x1 = 1680, cy = 290, n = 120, paso = (x1 - x0) / n, q = rnd(3);
	for (let i = 0; i < n; i++) { const env = Math.sin((i / n) * Math.PI) * 0.6 + 0.4; const a = (25 + q() * 115) * env * (i % 16 < 2 ? 1.25 : 1); s += r(x0 + i * paso, cy - a, paso * 0.55, a * 2, i < n * 0.58 ? O : K, { s: false }); }
	const ph = x0 + n * 0.58 * paso; s += l(ph, 120, ph, 680) + `<path d="M${ph - 10} 120h20l-10 14z" fill="${K}"/>`;
	s += r(x0, 470, x1 - x0, 210, W);
	for (let i = 1; i < 8; i++) s += l(x0, 470 + i * 26.25, x1, 470 + i * 26.25, "d");
	for (let i = 1; i < 16; i++) s += l(x0 + i * 60, 470, x0 + i * 60, 680, i % 4 ? "d" : "k");
	const notas = [[0, 3, 2], [2, 5, 1], [3, 1, 1], [4, 3, 3], [8, 2, 2], [10, 4, 1], [11, 6, 1], [12, 2, 3], [7, 0, 1], [14, 5, 2]];
	notas.forEach(([b, p, d]) => { s += r(x0 + b * 60 + 2, 472 + p * 26.25, d * 60 - 4, 22, b * 60 < ph - x0 ? O : K, { s: false }); });
	s += "@@der@@";
	// mezcladora
	const mx = 1800;
	for (let i = 0; i < 6; i++) {
		const xx = mx + i * 70, pos = [0.35, 0.55, 0.25, 0.45, 0.6, 0.3][i];
		s += c(xx + 20, 200, 16, "none") + l(xx + 20, 200, xx + 20 + 14 * Math.cos(pos * 5), 200 - 14 * Math.sin(pos * 5));
		s += l(xx + 20, 250, xx + 20, 600) + r(xx + 2, 250 + pos * 330, 36, 22, i === 1 ? O : K, { s: false });
		for (let j = 0; j < 12; j++) s += r(xx + 44, 590 - j * 28, 8, 20, j < 10 - Math.round(pos * 10) ? (j > 8 ? O : "#bdbdb2") : "#e6e6dc", { s: false });
		s += t(xx + 20, 640, `CH${i + 1}`, { a: "middle", s: 12 });
	}
	return s;
})()];

// 8. Audio e iluminación: escenario con truss, haces de luz y bocinas.
sinVertical.add("audio-e-iluminacion");
banners["audio-e-iluminacion"] = ["Escenario en vivo: truss con luminarias, haces de luz sobre el escenario y torres de bocinas", (() => {
	let s = "@@centro@@";
	const ty = 110;
	s += l(460, ty, 1940, ty) + l(460, ty + 36, 1940, ty + 36);
	let zig = `M460 ${ty}`; for (let x = 460; x + 36 <= 1940; x += 36) zig += `L${x + 18} ${ty + 36}L${x + 36} ${ty}`; s += `<path d="${zig}" class="k"/>`;
	const luces = [640, 880, 1200, 1520, 1760];
	luces.forEach((lx, i) => {
		const dir = (lx - 1200) / 1200;
		const fx = lx - dir * 160, ancho = 150 + (i === 2 ? 70 : 0);
		s += `<path d="M${lx - 16} ${ty + 80}L${lx + 16} ${ty + 80}L${fx + ancho} 690L${fx - ancho} 690Z" fill="${i % 2 ? OC : O}" opacity="${i % 2 ? 0.75 : 0.32}"/>`;
	});
	luces.forEach((lx) => { s += l(lx, ty + 36, lx, ty + 54) + r(lx - 22, ty + 54, 44, 30, K, { s: false }) + `<ellipse cx="${lx}" cy="${ty + 84}" rx="16" ry="5" fill="${OC}"/>`; });
	s += `<ellipse cx="1200" cy="690" rx="260" ry="26" fill="${OC}"/>`;
	s += r(560, 690, 1280, 50, K, { s: false }) + t(1200, 722, "ESCENARIO · 12 × 8 M", { a: "middle", f: OC, s: 13 });
	const torre = (x) => { let o = ""; for (let i = 0; i < 4; i++) { const y = 320 + i * 105; o += r(x, y, 200, 100, K, { s: false }) + c(x + 70, y + 50, 34, "#2a2a28", { s: "#555" }) + c(x + 70, y + 50, 12, "#555") + c(x + 160, y + 50, 14, "#2a2a28", { s: "#555" }); } return o; };
	s += torre(230) + torre(1970);
	s += t(230, 300, "L · 4×12″") + t(2170, 300, "R · 4×12″", { a: "end" }) + t(460, 90, "DMX 512 · CH 1–24");
	return s;
})()];

// 9. Infraestructura y soporte: topología de red, rack y terminal.
banners["infraestructura-y-soporte"] = ["Infraestructura: diagrama de red, rack con switch y servidores, y terminal de monitoreo", (() => {
	let s = "@@izq@@";
	const nodos = { inet: [420, 160, "INTERNET"], fw: [420, 300, "FIREWALL"], sw: [420, 450, "SWITCH"], a: [220, 620, "OFICINA"], b: [420, 640, "NAS"], c: [620, 620, "WI-FI"] };
	[["inet", "fw"], ["fw", "sw"], ["sw", "a"], ["sw", "b"], ["sw", "c"]].forEach(([p, q]) => { s += l(nodos[p][0], nodos[p][1], nodos[q][0], nodos[q][1]); });
	Object.entries(nodos).forEach(([k, [x, y, n]]) => { s += c(x, y, k === "sw" ? 30 : 22, k === "sw" ? O : k === "inet" ? BG : W, { s: K }) + t(x + (k === "a" ? -36 : 40), y + 5, n, { s: 13, a: k === "a" ? "end" : undefined }); });
	s += "@@centro@@";
	// rack
	const x = 1000, y = 90, w = 400, h = 650;
	s += r(x, y, w, h, K, { s: false }) + r(x + 24, y + 24, w - 48, h - 48, "#1c1c1a", { s: false });
	for (let i = 0; i < 22; i++) { s += c(x + 12, y + 40 + i * 27, 3, "#555") + c(x + w - 12, y + 40 + i * 27, 3, "#555"); }
	const ix = x + 36, iw = w - 72; let yy = y + 40;
	s += r(ix, yy, iw, 54, "#2b2b28", { s: false });
	for (let i = 0; i < 12; i++) s += r(ix + 16 + i * 26, yy + 12, 18, 14, BG, { s: false }) + r(ix + 16 + i * 26, yy + 30, 18, 14, BG, { s: false }) + c(ix + 25 + i * 26, yy + 8, 2.5, i % 3 ? O : OC);
	for (let i = 0; i < 6; i++) s += `<path d="M${ix + 25 + i * 52} ${yy + 44}C${ix + 25 + i * 52} ${yy + 110},${ix + iw - 20} ${yy + 70},${ix + iw + 8} ${yy + 120}" stroke="${i % 2 ? O : OC}" stroke-width="3" fill="none"/>`;
	yy += 80;
	for (let k = 0; k < 4; k++) { s += r(ix, yy, iw, 92, "#2b2b28", { s: false }); for (let i = 0; i < 6; i++) s += r(ix + 16 + i * 44, yy + 16, 36, 60, "#3a3a36", { s: false }) + c(ix + 26 + i * 44, yy + 66, 3, k === 2 && i === 4 ? OC : O); s += r(ix + iw - 50, yy + 38, 34, 14, "#444", { s: false }); yy += 104; }
	s += r(ix, yy, iw, 54, "#2b2b28", { s: false }) + t(ix + 20, yy + 33, "UPS · 1500 VA", { f: OC, s: 13 });
	s += "@@der@@";
	// terminal
	const tx = 1600, tyy = 200;
	s += r(tx, tyy, 600, 430, K, { s: false }) + r(tx, tyy, 600, 40, "#2b2b28", { s: false }) + c(tx + 22, tyy + 20, 6, "#555") + c(tx + 42, tyy + 20, 6, "#555") + c(tx + 62, tyy + 20, 6, "#555");
	const lin = [["$ ping -c 3 servidor.local", OC], ["64 bytes: tiempo=0.4 ms", "#a3a690"], ["$ uptime", OC], ["arriba 214 días", "#a3a690"], ["$ respaldo --estado", OC], ["último: hoy 03:00 · OK", O], ["$ _", OC]];
	lin.forEach(([txt, f], i) => { s += t(tx + 28, tyy + 86 + i * 46, txt, { f, s: 17 }); });
	return s;
})()];

// 10. Tech Supply: tarjeta de circuito con un chip al centro.
sinVertical.add("tech-supply");
banners["tech-supply"] = ["Tarjeta de circuito con un procesador al centro, pistas, vías y componentes", (() => {
	let s = "@@centro@@";
	const cx = 1200, cy = 415, half = 150, pin = 12, gap = 30;
	const pistas = [];
	for (let i = -4; i <= 4; i++) {
		const d = i * gap;
		pistas.push(`M${cx + d} ${cy - half - 20}V${cy - half - 80 - Math.abs(i) * 14}L${cx + d * 2.4} ${cy - half - 80 - Math.abs(i) * 14 - Math.abs(d) * 1.2 - 30}V${40 + Math.abs(i) * 6}`);
		pistas.push(`M${cx + d} ${cy + half + 20}V${cy + half + 70 + Math.abs(i) * 10}L${cx + d * 2.6} ${cy + half + 70 + Math.abs(i) * 10 + Math.abs(d) * 1.1 + 20}V${800 - Math.abs(i) * 6}`);
		pistas.push(`M${cx - half - 20} ${cy + d}H${cx - half - 120 - Math.abs(i) * 18}L${cx - half - 120 - Math.abs(i) * 18 - 70} ${cy + d * 1.6}H${160 + Math.abs(i) * 30}`);
		pistas.push(`M${cx + half + 20} ${cy + d}H${cx + half + 120 + Math.abs(i) * 18}L${cx + half + 120 + Math.abs(i) * 18 + 70} ${cy + d * 1.6}H${2240 - Math.abs(i) * 30}`);
	}
	s += pistas.map((d, i) => `<path d="${d}" fill="none" stroke="${i % 5 === 0 ? K : O}" stroke-width="4" stroke-linejoin="round"/>`).join("");
	for (let i = -4; i <= 4; i++) {
		const d = i * gap;
		s += c(cx + d * 2.4, 40 + Math.abs(i) * 6, 9, BG, { s: O, sw: 4 }) + c(cx + d * 2.6, 800 - Math.abs(i) * 6, 9, BG, { s: O, sw: 4 });
		s += c(160 + Math.abs(i) * 30, cy + d * 1.6, 9, BG, { s: O, sw: 4 }) + c(2240 - Math.abs(i) * 30, cy + d * 1.6, 9, BG, { s: O, sw: 4 });
	}
	// chip
	s += r(cx - half - 24, cy - half - 24, (half + 24) * 2, (half + 24) * 2, "#d6d6cc", { s: false });
	for (let i = -4; i <= 4; i++) { const d = i * gap - pin / 2; s += r(cx + d, cy - half - 24, pin, 24, "#9c9c90", { s: false }) + r(cx + d, cy + half, pin, 24, "#9c9c90", { s: false }) + r(cx - half - 24, cy + d, 24, pin, "#9c9c90", { s: false }) + r(cx + half, cy + d, 24, pin, "#9c9c90", { s: false }); }
	s += r(cx - half, cy - half, half * 2, half * 2, K, { s: false }) + c(cx - half + 30, cy - half + 30, 8, "#333") + big(cx, cy + 10, "ISNOM", 52, { a: "middle", f: W }) + t(cx, cy + 50, "TS-01 · 2026", { a: "middle", f: "#9c9c90" });
	// componentes
	const resistencia = (x, y) => r(x, y, 70, 26, OC, { s: K, rx: 6 }) + r(x + 16, y, 6, 26, K, { s: false }) + r(x + 30, y, 6, 26, O, { s: false }) + r(x + 44, y, 6, 26, K, { s: false });
	const capacitor = (x, y) => c(x, y, 30, W, { s: K }) + `<path d="M${x - 30} ${y}A30 30 0 0 1 ${x} ${y - 30}V${y}Z" fill="${K}"/>`;
	s += resistencia(420, 120) + resistencia(520, 170) + resistencia(1860, 690) + resistencia(1760, 640) + capacitor(680, 130) + capacitor(1700, 140) + capacitor(1980, 150) + capacitor(560, 700) + capacitor(420, 680);
	for (let i = 0; i < 6; i++) s += r(1950 + i * 30, 50, 22, 22, K, { s: false }) + c(1961 + i * 30, 61, 5, "#bdbdb2");
	return s;
})()];

// 11. Brand Studio: espécimen tipográfico, construcción del símbolo y paleta.
banners["brand-studio"] = ["Construcción de una marca: retícula, tipografía y paleta de color", "@@izq@@  <g transform=\"translate(150 0)\">\n    <line x1=\"0\" y1=\"560\" x2=\"560\" y2=\"560\" class=\"k\"/>\n    <line x1=\"0\" y1=\"300\" x2=\"560\" y2=\"300\" class=\"d\"/>\n    <line x1=\"0\" y1=\"404\" x2=\"560\" y2=\"404\" class=\"d\"/>\n    <text x=\"0\" y=\"590\" class=\"m\">BASELINE</text>\n    <text x=\"0\" y=\"290\" class=\"m\">CAP HEIGHT</text>\n    <text x=\"0\" y=\"394\" class=\"m\">X-HEIGHT</text>\n    <text x=\"24\" y=\"560\" class=\"t\" font-size=\"360\" font-weight=\"500\" letter-spacing=\"-18\" fill=\"#000\">Aa</text>\n    <text x=\"0\" y=\"660\" class=\"m\">INTER \u00b7 MEDIUM \u00b7 500</text>\n    <text x=\"0\" y=\"690\" class=\"m\">ABCDEFGHIJKLMN\u00d1OPQRSTUVWXYZ 0123456789</text>\n  </g>\n@@centro@@  <g transform=\"translate(1200 415)\">\n    <circle r=\"330\" class=\"d\"/>\n    <circle r=\"204\" class=\"d\"/>\n    <line x1=\"-420\" y1=\"0\" x2=\"420\" y2=\"0\" class=\"d\"/>\n    <line x1=\"0\" y1=\"-400\" x2=\"0\" y2=\"400\" class=\"d\"/>\n    <line x1=\"-290\" y1=\"-290\" x2=\"290\" y2=\"290\" class=\"d\"/>\n    <line x1=\"-290\" y1=\"290\" x2=\"290\" y2=\"-290\" class=\"d\"/>\n    <rect x=\"-204\" y=\"-204\" width=\"408\" height=\"408\" class=\"g\"/>\n\n    <!-- S\u00edmbolo: cuarto de c\u00edrculo + cuadrado + punto -->\n    <path d=\"M-204 204V-204A408 408 0 0 1 204 204Z\" fill=\"#6b7339\"/>\n    <rect x=\"0\" y=\"0\" width=\"204\" height=\"204\" fill=\"#000\"/>\n    <circle cx=\"102\" cy=\"-102\" r=\"52\" fill=\"#e3e6cf\"/>\n\n    <!-- puntos de anclaje -->\n    <g fill=\"#f4f3ec\" stroke=\"#000\" stroke-width=\"2\">\n      <rect x=\"-211\" y=\"-211\" width=\"14\" height=\"14\"/>\n      <rect x=\"197\" y=\"-211\" width=\"14\" height=\"14\"/>\n      <rect x=\"-211\" y=\"197\" width=\"14\" height=\"14\"/>\n      <rect x=\"197\" y=\"197\" width=\"14\" height=\"14\"/>\n      <rect x=\"-7\" y=\"-7\" width=\"14\" height=\"14\"/>\n    </g>\n\n    <!-- cotas -->\n    <g class=\"k\">\n      <line x1=\"-204\" y1=\"250\" x2=\"0\" y2=\"250\"/><line x1=\"-204\" y1=\"240\" x2=\"-204\" y2=\"260\"/><line x1=\"0\" y1=\"240\" x2=\"0\" y2=\"260\"/>\n      <line x1=\"0\" y1=\"250\" x2=\"204\" y2=\"250\"/><line x1=\"204\" y1=\"240\" x2=\"204\" y2=\"260\"/>\n      <line x1=\"250\" y1=\"-204\" x2=\"250\" y2=\"204\"/><line x1=\"240\" y1=\"-204\" x2=\"260\" y2=\"-204\"/><line x1=\"240\" y1=\"204\" x2=\"260\" y2=\"204\"/>\n    </g>\n    <text x=\"-102\" y=\"282\" class=\"m\" text-anchor=\"middle\">X</text>\n    <text x=\"102\" y=\"282\" class=\"m\" text-anchor=\"middle\">X</text>\n    <text x=\"272\" y=\"5\" class=\"m\">2X</text>\n    <text x=\"-330\" y=\"-350\" class=\"m\">\u00c1REA DE PROTECCI\u00d3N \u00b7 0.5X</text>\n  </g>\n@@der@@  <g transform=\"translate(1720 150)\">\n    <g transform=\"rotate(-8 260 260)\">\n      <rect x=\"40\" y=\"40\" width=\"440\" height=\"150\" fill=\"#000\"/>\n      <text x=\"64\" y=\"76\" class=\"m\" fill=\"#fff\" style=\"fill:#fff\">#000000 \u00b7 NEGRO</text>\n    </g>\n    <g transform=\"rotate(-3 260 260)\">\n      <rect x=\"40\" y=\"170\" width=\"440\" height=\"150\" fill=\"#6b7339\"/>\n      <text x=\"64\" y=\"206\" class=\"m\" style=\"fill:#fff\">#6B7339 \u00b7 OLIVO</text>\n    </g>\n    <g transform=\"rotate(2 260 260)\">\n      <rect x=\"40\" y=\"300\" width=\"440\" height=\"150\" fill=\"#e3e6cf\" stroke=\"#000\" stroke-width=\"1.5\"/>\n      <text x=\"64\" y=\"336\" class=\"m\" style=\"fill:#3d3d1f\">#E3E6CF \u00b7 OLIVO CLARO</text>\n    </g>\n    <g transform=\"rotate(6 260 260)\">\n      <rect x=\"40\" y=\"430\" width=\"440\" height=\"110\" fill=\"#fff\" stroke=\"#000\" stroke-width=\"1.5\"/>\n      <text x=\"64\" y=\"466\" class=\"m\">#FFFFFF \u00b7 BLANCO</text>\n    </g>\n  </g>\n"];

// Separa el contenido en grupos según los marcadores @@nombre@@.
const grupos = (contenido) => {
	const g = { fondo: "", izq: "", centro: "", der: "" };
	let actual = "izq";
	for (const [i, parte] of contenido.split(/@@(\w+)@@/).entries()) i % 2 ? (actual = parte) : (g[actual] += parte);
	return g;
};
const armar = (slug, desp = {}) => {
	const [aria, contenido] = banners[slug], g = grupos(contenido);
	const capa = (n) => { if (!g[n]) return ""; const [dx, dy] = desp[n] ?? [0, 0]; return `<g data-g="${n}" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${g[n]}</g>`; };
	return marco(capa("fondo") + capa("izq") + capa("centro") + capa("der"), aria);
};

// Mide cada grupo con Chrome sin pantalla.
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = mkdtempSync(join(tmpdir(), "banners-"));
const html = join(tmp, "medir.html");
writeFileSync(html, `<!doctype html><body>${Object.keys(banners).map((k) => `<div data-slug="${k}">${armar(k)}</div>`).join("")}<script>
const out = {};
document.querySelectorAll("[data-slug]").forEach((d) => { out[d.dataset.slug] = {}; d.querySelectorAll("g[data-g]").forEach((g) => { const b = g.getBBox(); out[d.dataset.slug][g.dataset.g] = [b.x, b.y, b.width, b.height]; }); });
const p = document.createElement("pre"); p.id = "medidas"; p.textContent = JSON.stringify(out); document.body.append(p);
</script></body>`);
const dom = execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--virtual-time-budget=2000", "--dump-dom", `file://${html}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
rmSync(tmp, { recursive: true, force: true });
const medidas = JSON.parse(dom.match(/<pre id="medidas">(.*?)<\/pre>/s)[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));

for (const slug of Object.keys(banners)) {
	const m = medidas[slug], desp = {}, v = !sinVertical.has(slug);
	const dy = (b) => (v ? 415 - (b[1] + b[3] / 2) : 0);
	const cen = m.centro;
	desp.centro = [1200 - (cen[0] + cen[2] / 2), dy(cen)];
	const izqBorde = cen[0] + desp.centro[0], derBorde = cen[0] + cen[2] + desp.centro[0];
	if (m.izq) desp.izq = [izqBorde / 2 - (m.izq[0] + m.izq[2] / 2), dy(m.izq)];
	if (m.der) desp.der = [(derBorde + 2400) / 2 - (m.der[0] + m.der[2] / 2), dy(m.der)];
	writeFileSync(new URL(`${slug}.svg`, DIR), armar(slug, desp));
	console.log(slug.padEnd(28), Object.entries(desp).map(([k, [x, y]]) => `${k} ${x.toFixed(0)},${y.toFixed(0)}`).join("  "));
}
