// Configuración del sitio para SEO.
//
// OCULTO = true  → mientras vive en new.isnom.dev: nadie lo indexa (meta robots, encabezado
//                  X-Robots-Tag y robots.txt que bloquea todo, buscadores y bots de IA incluidos).
// OCULTO = false → al lanzarlo en isnom.org: se abre a buscadores y a bots de IA, con sitemap.
//
// Para lanzar: cambia OCULTO a false, cambia `domains` en cloudflare.config.ts a isnom.org
// y ejecuta `npm run deploy`.
export const OCULTO = false;

// Dominio definitivo: canonical, Open Graph, datos estructurados, sitemap y llms.txt ya apuntan aquí.
export const SITIO = "https://isnom.org";

// Origen desde el que se comparten los enlaces. Mientras está OCULTO, las miniaturas (og:image)
// y og:url apuntan a new.isnom.dev; si apuntaran a isnom.org, WhatsApp, Facebook o X leerían
// el sitio anterior y mostrarían su imagen vieja.
export const ORIGEN = OCULTO ? "https://new.isnom.dev" : SITIO;

export const MARCA = {
	nombre: "ISNOM",
	nombreLegal: "Grupo ISNOM",
	eslogan: "Haz ruido",
	lema: "Sueña, crea, inspira.",
	descripcion: "Laboratorio creativo de tecnología y diseño en México. Construimos plataformas, sistemas y productos digitales, y creamos marcas, contenido y producción en vivo.",
	logo: "/img/isnom.svg",
	imagen: "/img/og.jpg",
	pais: "MX",
};
