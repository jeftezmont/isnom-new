// Los archivos estáticos (páginas, /img, /css…) se sirven antes de llegar aquí.
// Aquí llegan el formulario de contacto (/api/contacto) y lo que no existe (página 404).
import { env } from "cloudflare:workers";

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
	});

const limpiar = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);

async function contacto(request: Request): Promise<Response> {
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
	await env.MENSAJES.put(
		`msg:${fecha}:${crypto.randomUUID()}`,
		JSON.stringify({ fecha, nombre, correo, empresa, servicio, mensaje, pais: request.headers.get("cf-ipcountry") ?? "" }),
		{ expirationTtl: 60 * 60 * 24 * 365 },
	);
	return json(200, { ok: true });
}

export default {
	async fetch(request) {
		const url = new URL(request.url);
		if (url.pathname === "/api/contacto") return contacto(request);

		const pagina = await env.ASSETS.fetch(new URL("/404.html", request.url));
		return new Response(pagina.body, {
			status: 404,
			headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow" },
		});
	},
} satisfies ExportedHandler;
