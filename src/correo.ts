// Correo de aviso cuando alguien escribe en el formulario de contacto.
// HTML con tablas y estilos en línea para que se vea bien en Gmail, Outlook y Apple Mail.

export type Mensaje = { fecha: string; nombre: string; correo: string; empresa: string; servicio: string; mensaje: string; pais: string; idioma?: "es" | "en" };

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const pais = (codigo: string) => {
	if (!/^[A-Z]{2}$/.test(codigo) || codigo === "XX" || codigo === "T1") return "";
	try {
		return new Intl.DisplayNames(["es"], { type: "region" }).of(codigo) ?? codigo;
	} catch {
		return codigo;
	}
};

const OLIVO = "#6b7339";
const OLIVO_CLARO = "#e3e6cf";
const TINTA = "#111111";
const GRIS = "#6b6b6b";
const LINEA = "#e6e6e1";
const FUENTE = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif";

export function correoContacto(m: Mensaje, origen: string) {
	const fecha = new Date(m.fecha).toLocaleString("es-MX", { timeZone: "America/Mexico_City", dateStyle: "full", timeStyle: "short" });
	const primerNombre = m.nombre.split(/\s+/)[0];
	const nombrePais = pais(m.pais);
	// Si escribió desde la versión en inglés, el borrador de respuesta va en inglés
	const en = m.idioma === "en";
	const asuntoRespuesta = encodeURIComponent(en ? "Re: your message to ISNOM" : "Re: tu mensaje a ISNOM");
	const cuerpoRespuesta = encodeURIComponent(en ? `Hi ${primerNombre},\n\nThanks for reaching out. ` : `Hola, ${primerNombre}:\n\nGracias por escribirnos. `);
	const responder = `mailto:${encodeURIComponent(m.correo)}?subject=${asuntoRespuesta}&body=${cuerpoRespuesta}`;

	const filas: [string, string][] = [
		["Correo", `<a href="mailto:${esc(m.correo)}" style="color:${TINTA};text-decoration:underline">${esc(m.correo)}</a>`],
		...(m.empresa ? [["Empresa", esc(m.empresa)] as [string, string]] : []),
		...(m.servicio ? [["Servicio", esc(m.servicio)] as [string, string]] : []),
		...(nombrePais ? [["Desde", esc(nombrePais)] as [string, string]] : []),
		...(m.idioma === "en" ? [["Idioma", "Inglés: escribió desde isnom.org/en/"] as [string, string]] : []),
		["Recibido", esc(fecha.charAt(0).toUpperCase() + fecha.slice(1))],
	];

	const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Nuevo mensaje de ${esc(m.nombre)}</title>
</head>
<body style="margin:0;padding:0;background:#f3f3ef;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(m.mensaje.slice(0, 120))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f3ef">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${LINEA}">

  <tr><td style="padding:28px 36px;border-bottom:1px solid ${TINTA}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td><img src="${origen}/img/email/isnom.png" width="132" height="20" alt="ISNOM" style="display:block;border:0;width:132px;height:auto"></td>
      <td align="right" style="font-family:${FUENTE};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${TINTA}">Nuevo mensaje</td>
    </tr></table>
  </td></tr>

  <tr><td style="background:${OLIVO_CLARO};padding:36px 36px 32px">
    <p style="margin:0 0 14px;font-family:${FUENTE};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${OLIVO}">Formulario de contacto · isnom.org</p>
    <h1 style="margin:0;font-family:${FUENTE};font-size:30px;line-height:36px;font-weight:500;letter-spacing:-.8px;color:${TINTA}">${esc(m.nombre)} quiere hablar contigo.</h1>
    ${m.servicio ? `<p style="margin:18px 0 0"><span style="display:inline-block;background:${OLIVO};color:#ffffff;font-family:${FUENTE};font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:7px 12px">${esc(m.servicio)}</span></p>` : ""}
  </td></tr>

  <tr><td style="padding:32px 36px 8px">
    <p style="margin:0 0 12px;font-family:${FUENTE};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${TINTA}">Mensaje</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="border-left:3px solid ${OLIVO};padding:4px 0 4px 18px;font-family:${FUENTE};font-size:16px;line-height:25px;color:${TINTA};white-space:pre-wrap">${esc(m.mensaje)}</td>
    </tr></table>
  </td></tr>

  <tr><td style="padding:28px 36px 8px">
    <p style="margin:0 0 4px;font-family:${FUENTE};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${TINTA}">Datos</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${filas.map(([k, v]) => `      <tr><td width="110" valign="top" style="padding:12px 16px 12px 0;border-top:1px solid ${LINEA};font-family:${FUENTE};font-size:13px;line-height:20px;color:${GRIS}">${k}</td><td valign="top" style="padding:12px 0;border-top:1px solid ${LINEA};font-family:${FUENTE};font-size:15px;line-height:20px;color:${TINTA}">${v}</td></tr>`).join("\n")}
    </table>
  </td></tr>

  <tr><td style="padding:28px 36px 40px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="background:${TINTA}"><a href="${responder}" style="display:inline-block;padding:15px 26px;font-family:${FUENTE};font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#ffffff;text-decoration:none">Responder a ${esc(primerNombre)} →</a></td>
    </tr></table>
    <p style="margin:14px 0 0;font-family:${FUENTE};font-size:13px;line-height:19px;color:${GRIS}">También puedes contestar este correo: la respuesta le llega directo a ${esc(primerNombre)}.</p>
  </td></tr>

  <tr><td style="padding:22px 36px;border-top:1px solid ${TINTA}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="font-family:${FUENTE};font-size:12px;line-height:18px;color:${GRIS}">Aviso automático del sitio de ISNOM. El mensaje también queda guardado en Cloudflare durante un año.</td>
      <td align="right" valign="top" style="padding-left:16px;font-family:${FUENTE};font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${OLIVO};white-space:nowrap">Haz ruido</td>
    </tr></table>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

	const texto = [
		`${m.nombre} quiere hablar contigo.`,
		"",
		m.mensaje,
		"",
		`Correo: ${m.correo}`,
		...(m.empresa ? [`Empresa: ${m.empresa}`] : []),
		...(m.servicio ? [`Servicio: ${m.servicio}`] : []),
		...(nombrePais ? [`Desde: ${nombrePais}`] : []),
		...(m.idioma === "en" ? ["Idioma: inglés (isnom.org/en/)"] : []),
		`Recibido: ${fecha}`,
		"",
		`Responde a este correo para contestarle directo a ${primerNombre}.`,
	].join("\n");

	return {
		asunto: `${m.nombre} te escribió${m.servicio ? ` · ${m.servicio}` : ""}`,
		html,
		texto,
	};
}
