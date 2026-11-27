// Los archivos estáticos (páginas, /img, /css…) se sirven antes de llegar aquí.
// Aquí llegan el formulario de contacto (/api/contacto) y lo que no existe (página 404).
import { env } from "cloudflare:workers";
import { correoContacto, type Mensaje } from "./correo";

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
	});

const limpiar = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);

// Aviso por correo con Resend (el mensaje ya quedó guardado en KV aunque esto falle)
async function avisar(m: Mensaje, origen: string): Promise<void> {
	const clave = (env as { RESEND_API_KEY?: string }).RESEND_API_KEY;
	if (!clave) return console.warn("contacto: falta RESEND_API_KEY, no se mandó el aviso");
	const c = correoContacto(m, origen);
	const r = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: { authorization: `Bearer ${clave}`, "content-type": "application/json" },
		body: JSON.stringify({
			from: env.CORREO_DE,
			to: env.CORREO_PARA.split(",").map((x: string) => x.trim()),
			reply_to: `${m.nombre.replace(/[<>",]/g, "")} <${m.correo}>`,
			subject: c.asunto,
			html: c.html,
			text: c.texto,
			tags: [{ name: "tipo", value: "contacto" }],
		}),
	});
	if (!r.ok) console.error("contacto: Resend respondió", r.status, (await r.text()).slice(0, 300));
	else console.log("contacto: aviso enviado");
}

async function contacto(request: Request, ctx: ExecutionContext): Promise<Response> {
	// Idioma del formulario (llega en el cuerpo; mientras tanto, por la página de origen)
	let en = (request.headers.get("referer") ?? "").includes("/en/");
	const t = (es: string, ingles: string) => (en ? ingles : es);
	if (request.method !== "POST") return json(405, { error: t("Método no permitido.", "Method not allowed.") });

	// 1. Solo desde nuestro propio sitio
	const origen = request.headers.get("origin");
	if (origen && new URL(origen).host !== new URL(request.url).host) return json(403, { error: t("Origen no permitido.", "Origin not allowed.") });

	// 2. Límite de envíos por IP
	const ip = request.headers.get("cf-connecting-ip") ?? "0";
	const { success } = await env.LIMITE.limit({ key: ip });
	if (!success) return json(429, { error: t("Demasiados intentos. Espera un minuto y vuelve a intentarlo.", "Too many attempts. Wait a minute and try again.") });

	let d: Record<string, unknown>;
	try {
		d = await request.json();
	} catch {
		return json(400, { error: t("Activa JavaScript para enviar el formulario o escríbenos por correo.", "Turn on JavaScript to send the form, or email us.") });
	}
	if (d.idioma === "en") en = true;
	else if (d.idioma === "es") en = false;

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
	if (nombre.length < 2) return json(400, { error: t("Escribe tu nombre.", "Please enter your name.") });
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) return json(400, { error: t("Escribe un correo válido.", "Please enter a valid email.") });
	if (mensaje.length < 10) return json(400, { error: t("Cuéntanos un poco más en el mensaje.", "Tell us a bit more in your message.") });
	if ((mensaje.match(/https?:\/\//g) ?? []).length > 3) return json(400, { error: t("Tu mensaje tiene demasiados enlaces.", "Your message has too many links.") });

	const fecha = new Date().toISOString();
	const m: Mensaje = { fecha, nombre, correo, empresa, servicio, mensaje, pais: request.headers.get("cf-ipcountry") ?? "", idioma: en ? "en" : "es" };
	await env.MENSAJES.put(`msg:${fecha}:${crypto.randomUUID()}`, JSON.stringify(m), { expirationTtl: 60 * 60 * 24 * 365 });
	ctx.waitUntil(avisar(m, new URL(request.url).origin).catch((e) => console.error("contacto: no se mandó el aviso", String(e))));
	return json(200, { ok: true });
}

export default {
	async fetch(request, _env, ctx) {
		const url = new URL(request.url);
		if (url.pathname === "/api/contacto") return contacto(request, ctx);

		// Página 404 en el idioma de la ruta
		const pagina = await env.ASSETS.fetch(new URL(url.pathname.startsWith("/en/") || url.pathname === "/en" ? "/en/404.html" : "/404.html", request.url));
		return new Response(pagina.body, {
			status: 404,
			headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow" },
		});
	},
} satisfies ExportedHandler;
