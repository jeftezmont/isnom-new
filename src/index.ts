// Los archivos estáticos (páginas, /img, /css…) se sirven antes de llegar aquí.
// Aquí llegan el formulario de contacto (/api/contacto) y lo que no existe (página 404).
import { env } from "cloudflare:workers";

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
	});

const limpiar = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);

const html = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mensaje = { fecha: string; nombre: string; correo: string; empresa: string; servicio: string; mensaje: string; pais: string };

// Aviso por correo con Resend (el mensaje ya quedó guardado en KV aunque esto falle)
async function avisar(m: Mensaje): Promise<void> {
	const clave = (env as { RESEND_API_KEY?: string }).RESEND_API_KEY;
	if (!clave) return console.warn("contacto: falta RESEND_API_KEY, no se mandó el aviso");
	const filas: [string, string][] = [["Nombre", m.nombre], ["Correo", m.correo], ["Empresa", m.empresa], ["Servicio", m.servicio], ["País", m.pais]];
	const fecha = new Date(m.fecha).toLocaleString("es-MX", { timeZone: "America/Mexico_City", dateStyle: "long", timeStyle: "short" });
	const cuerpo = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111;max-width:600px">
<p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6b7339">Nuevo mensaje · isnom.org</p>
<h1 style="margin:0 0 20px;font-size:22px;font-weight:600">${html(m.nombre)} te escribió</h1>
<table style="border-collapse:collapse;width:100%;margin-bottom:20px">${filas.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-top:1px solid #e5e5e5;color:#6b6b6b;width:110px;vertical-align:top">${k}</td><td style="padding:8px 0;border-top:1px solid #e5e5e5">${html(v)}</td></tr>`).join("")}</table>
<div style="white-space:pre-wrap;background:#f4f5ec;border-left:3px solid #6b7339;padding:16px">${html(m.mensaje)}</div>
<p style="margin:20px 0 0;font-size:13px;color:#6b6b6b">Recibido el ${html(fecha)}. Responde a este correo para contestarle directamente.</p>
</div>`;
	const texto = `${filas.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${m.mensaje}\n\nRecibido el ${fecha}.`;
	const r = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: { authorization: `Bearer ${clave}`, "content-type": "application/json" },
		body: JSON.stringify({
			from: env.CORREO_DE,
			to: env.CORREO_PARA.split(",").map((c: string) => c.trim()),
			reply_to: `${m.nombre.replace(/[<>",]/g, "")} <${m.correo}>`,
			subject: `Nuevo mensaje de ${m.nombre}${m.servicio ? ` · ${m.servicio}` : ""}`,
			html: cuerpo,
			text: texto,
			tags: [{ name: "tipo", value: "contacto" }],
		}),
	});
	if (!r.ok) console.error("contacto: Resend respondió", r.status, (await r.text()).slice(0, 300));
}

async function contacto(request: Request, ctx: ExecutionContext): Promise<Response> {
	if (request.method !== "POST") return json(405, { error: "Método no permitido." });

	// 1. Solo desde nuestro propio sitio
	const origen = request.headers.get("origin");
	if (origen && new URL(origen).host !== new URL(request.url).host) return json(403, { error: "Origen no permitido." });

	// 2. Límite de envíos por IP
	const ip = request.headers.get("cf-connecting-ip") ?? "0";
	const { success } = await env.LIMITE.limit({ key: ip });
	if (!success) return json(429, { error: "Demasiados intentos. Espera un minuto y vuelve a intentarlo." });

	let d: Record<string, unknown>;
	try {
		d = await request.json();
	} catch {
		return json(400, { error: "Activa JavaScript para enviar el formulario o escríbenos por correo." });
	}

	// 3. Trampas para bots: campo oculto, tiempo mínimo, interacción real y token generado en el navegador
	const inicio = Number(d.i);
	const tokenOk = typeof d.k === "string" && d.k === btoa(String(inicio)).split("").reverse().join("");
	const tiempo = Number(d.t);
	const esBot = limpiar(d.sitio_web, 200) !== "" || !tokenOk || !(tiempo >= 4000 && tiempo < 1000 * 60 * 60 * 6) || d.h !== "1";
	if (esBot) return json(200, { ok: true }); // al bot le decimos que sí, pero no guardamos nada

	// 4. Validación de campos
	const nombre = limpiar(d.nombre, 120);
	const correo = limpiar(d.correo, 200);
	const empresa = limpiar(d.empresa, 160);
	const servicio = limpiar(d.servicio, 120);
	const mensaje = limpiar(d.mensaje, 5000);
	if (nombre.length < 2) return json(400, { error: "Escribe tu nombre." });
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) return json(400, { error: "Escribe un correo válido." });
	if (mensaje.length < 10) return json(400, { error: "Cuéntanos un poco más en el mensaje." });
	if ((mensaje.match(/https?:\/\//g) ?? []).length > 3) return json(400, { error: "Tu mensaje tiene demasiados enlaces." });

	const fecha = new Date().toISOString();
	const m: Mensaje = { fecha, nombre, correo, empresa, servicio, mensaje, pais: request.headers.get("cf-ipcountry") ?? "" };
	await env.MENSAJES.put(`msg:${fecha}:${crypto.randomUUID()}`, JSON.stringify(m), { expirationTtl: 60 * 60 * 24 * 365 });
	ctx.waitUntil(avisar(m).catch((e) => console.error("contacto: no se mandó el aviso", String(e))));
	return json(200, { ok: true });
}

export default {
	async fetch(request, _env, ctx) {
		const url = new URL(request.url);
		if (url.pathname === "/api/contacto") return contacto(request, ctx);

		const pagina = await env.ASSETS.fetch(new URL("/404.html", request.url));
		return new Response(pagina.body, {
			status: 404,
			headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow" },
		});
	},
} satisfies ExportedHandler;
