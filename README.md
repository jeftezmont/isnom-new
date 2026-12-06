<p align="center"><img src="public/favicon.svg" width="80" alt="ISNOM"></p>

<h1 align="center">ISNOM · isnom.org</h1>

<p align="center">
  <b>El sitio de ISNOM, laboratorio creativo de tecnología y diseño en México. «Haz ruido».</b><br>
  <i>The website of ISNOM, a creative technology and design lab in Mexico. "Make noise."</i><br><br>
  <a href="https://isnom.org">isnom.org</a> · <a href="https://isnom.org/en/">English</a>
</p>

<p align="center">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white">
  <img alt="KV" src="https://img.shields.io/badge/Mensajes-KV-F38020?logo=cloudflare&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white">
  <img alt="Resend" src="https://img.shields.io/badge/Email-Resend-000000">
  <img alt="ES / EN" src="https://img.shields.io/badge/ES%20%2F%20EN-biling%C3%BCe-2EA44F">
</p>

<p align="center">
  <a href="#-espa%C3%B1ol">🇲🇽 Español</a> · <a href="#-english">🇺🇸 English</a>
</p>

---

# 🇲🇽 Español

Sitio de **ISNOM** (Grupo ISNOM), un estudio en México que reúne tecnología, diseño y producción. Es un sitio estático bilingüe (español e inglés) servido por un Worker de Cloudflare, con un formulario de contacto que guarda los mensajes en KV y avisa por correo con Resend.

## ✨ Qué incluye

- **Portada** y páginas de **10 servicios**: sitios y plataformas web, software a la medida, automatización con IA, infraestructura y soporte, eventos digitales, Brand Studio, foto y video, visuales y 3D, producción musical, y audio e iluminación.
- **Proyectos**: Jeftezmont, Meneses Jaime, MIRSA Autopartes, Mosaic México, Semillita y Shalah.
- **Tech Supply**, **contacto** y páginas legales (privacidad, términos y condiciones, términos de venta).
- **Versión en inglés** en `/en/`, con selector ES/EN, `hreflang` y formulario bilingüe.
- **SEO e IAs**: canonical, Open Graph con miniaturas 1200×630, datos estructurados, `sitemap.xml`, `robots.txt`, `llms.txt` y `llms-full.txt`.
- **Formulario de contacto** con varias defensas contra bots y límite de envíos por IP.

## 🧭 Cómo funciona

Las páginas son archivos estáticos que se **generan con scripts** a partir de datos en `scripts/`; el Worker atiende solo el formulario y la página 404.

```mermaid
flowchart LR
    subgraph Build["Construcción"]
        D["scripts/<br/>servicios · contenido · legales<br/>en/ (inglés) · sitio.mjs"]
        G["node scripts/servicios.mjs"]
        P["public/<br/>servicios/ · proyectos/ · en/ …"]
        D --> G --> P
        B["scripts/banners.mjs"] --> IMG["public/img/servicios/*.svg"]
        O["scripts/og.mjs<br/>(Chrome sin interfaz)"] --> OG["public/img/og/*.jpg"]
    end

    V["Visitante"] --> CF
    subgraph CF["Cloudflare · Worker isnom-new"]
        AS["Assets estáticos<br/>HTML · CSS · JS"]
        W["src/index.ts<br/>/api/contacto y 404"]
    end
    P -.->|"cf build / deploy"| AS
    V --> AS
    V -->|"POST /api/contacto"| W
    W --> KV[("KV · MENSAJES<br/>guarda 1 año")]
    W --> RS["Resend<br/>aviso por correo"]
```

### Qué pasa al enviar el formulario de contacto

```mermaid
flowchart TD
    A["POST /api/contacto"] --> B{"¿Origen del mismo sitio?"}
    B -->|"No"| X1["403"]
    B -->|"Sí"| C{"¿Dentro del límite?<br/>3 envíos por minuto por IP"}
    C -->|"No"| X2["429"]
    C -->|"Sí"| D{"¿Parece bot?<br/>campo oculto · tiempo mínimo<br/>interacción · token"}
    D -->|"Sí"| X3["Responde ok, pero no guarda nada"]
    D -->|"No"| E{"¿Campos válidos?<br/>nombre · correo · mensaje · enlaces"}
    E -->|"No"| X4["400 con el error"]
    E -->|"Sí"| F["Guarda en KV"]
    F --> G["Aviso por correo con Resend"]
    F --> H["200 ok"]
```

## 🗂️ Estructura

```
.
├── index.html                portada (ES)
├── public/                   sitio generado y estáticos
│   ├── servicios/ · proyectos/ · contacto/ · tech-supply/
│   ├── privacy/ · terms/ · tyc/ · anterior/
│   ├── en/                   versión en inglés
│   ├── css/ · js/ · fonts/ · img/
│   └── robots.txt · sitemap.xml · llms.txt · llms-full.txt · _headers · _redirects
├── scripts/
│   ├── servicios.mjs         genera las páginas (servicios, casos, legales, SEO…)
│   ├── contenido.mjs · legales.mjs · en/   datos del contenido en ES y EN
│   ├── sitio.mjs             dominio, marca y modo OCULTO/visible para buscadores
│   ├── banners.mjs · og.mjs  banners SVG y miniaturas para compartir
│   └── plantillas/en.html
├── src/index.ts · correo.ts  Worker: formulario de contacto y 404
├── cloudflare.config.ts      Worker, assets, KV, límite de envíos y dominios
└── vite.config.ts
```

## 🛠️ Desarrollo

Necesitas Node y las dependencias (`npm install`). El proyecto usa la CLI `cf` de Cloudflare.

```bash
npm run dev         # servidor local (cf dev)
npm run pages       # regenera las páginas desde scripts/ (node scripts/servicios.mjs)
npm run build       # regenera las páginas y compila (cf build)
npm run typecheck   # cf workers types + tsc
npm run og          # regenera las miniaturas para compartir (necesita Google Chrome)
```

Los textos viven en `scripts/` (por servicio y por idioma); después de editarlos, corre `npm run pages` para regenerar el HTML.

## 🚀 Despliegue

```bash
npm run deploy      # regenera las páginas y corre: cf deploy --zone isnom.dev
```

`cloudflare.config.ts` declara el Worker `isnom-new` con los dominios `isnom.org` y `new.isnom.dev`, un KV para los mensajes (`MENSAJES`), un límite de 3 envíos por minuto por IP (`LIMITE`) y las variables `CORREO_DE` y `CORREO_PARA` del aviso por correo. El secreto `RESEND_API_KEY` se carga aparte (nunca en el repositorio); sin él, el mensaje se guarda igual pero no se manda el aviso.

`scripts/sitio.mjs` controla la visibilidad para buscadores: con `OCULTO = true` el sitio no se indexa (meta robots, `X-Robots-Tag` y `robots.txt`); con `false` se abre a buscadores y a bots de IA.

## 📄 Licencia y autoría

Repositorio privado de Grupo ISNOM; sin licencia pública. Hecho por [Jefté Montenegro](https://github.com/jeftezmont).

---

# 🇺🇸 English

Website of **ISNOM** (Grupo ISNOM), a studio in Mexico that brings together technology, design and production. It is a bilingual (Spanish and English) static site served by a Cloudflare Worker, with a contact form that stores messages in KV and sends an email notice through Resend.

## ✨ What's included

- **Home page** and pages for **10 services**: websites and platforms, custom software, AI automation, infrastructure and support, digital events, Brand Studio, photo and video, visuals and 3D, music production, and audio and lighting.
- **Projects**: Jeftezmont, Meneses Jaime, MIRSA Autopartes, Mosaic México, Semillita and Shalah.
- **Tech Supply**, **contact** and legal pages (privacy, terms and conditions, sales terms).
- **English version** under `/en/`, with an ES/EN switcher, `hreflang` and a bilingual form.
- **SEO and AI discovery**: canonical, Open Graph with 1200×630 thumbnails, structured data, `sitemap.xml`, `robots.txt`, `llms.txt` and `llms-full.txt`.
- **Contact form** with several bot defenses and a per-IP rate limit.

## 🧭 How it works

Pages are static files **generated by scripts** from data in `scripts/`; the Worker only handles the form and the 404 page.

```mermaid
flowchart LR
    subgraph Build["Build"]
        D["scripts/<br/>servicios · contenido · legales<br/>en/ (English) · sitio.mjs"]
        G["node scripts/servicios.mjs"]
        P["public/<br/>servicios/ · proyectos/ · en/ …"]
        D --> G --> P
        B["scripts/banners.mjs"] --> IMG["public/img/servicios/*.svg"]
        O["scripts/og.mjs<br/>(headless Chrome)"] --> OG["public/img/og/*.jpg"]
    end

    V["Visitor"] --> CF
    subgraph CF["Cloudflare · Worker isnom-new"]
        AS["Static assets<br/>HTML · CSS · JS"]
        W["src/index.ts<br/>/api/contacto and 404"]
    end
    P -.->|"cf build / deploy"| AS
    V --> AS
    V -->|"POST /api/contacto"| W
    W --> KV[("KV · MENSAJES<br/>kept 1 year")]
    W --> RS["Resend<br/>email notice"]
```

### What happens when the contact form is sent

```mermaid
flowchart TD
    A["POST /api/contacto"] --> B{"Same-site origin?"}
    B -->|"No"| X1["403"]
    B -->|"Yes"| C{"Within the limit?<br/>3 sends per minute per IP"}
    C -->|"No"| X2["429"]
    C -->|"Yes"| D{"Looks like a bot?<br/>hidden field · minimum time<br/>interaction · token"}
    D -->|"Yes"| X3["Replies ok but stores nothing"]
    D -->|"No"| E{"Valid fields?<br/>name · email · message · links"}
    E -->|"No"| X4["400 with the error"]
    E -->|"Yes"| F["Stores in KV"]
    F --> G["Email notice via Resend"]
    F --> H["200 ok"]
```

## 🗂️ Structure

```
.
├── index.html                home page (ES)
├── public/                   generated site and static files
│   ├── servicios/ · proyectos/ · contacto/ · tech-supply/
│   ├── privacy/ · terms/ · tyc/ · anterior/
│   ├── en/                   English version
│   ├── css/ · js/ · fonts/ · img/
│   └── robots.txt · sitemap.xml · llms.txt · llms-full.txt · _headers · _redirects
├── scripts/
│   ├── servicios.mjs         generates the pages (services, cases, legal, SEO…)
│   ├── contenido.mjs · legales.mjs · en/   content data in ES and EN
│   ├── sitio.mjs             domain, brand and hidden/visible-to-search-engines switch
│   ├── banners.mjs · og.mjs  SVG banners and share thumbnails
│   └── plantillas/en.html
├── src/index.ts · correo.ts  Worker: contact form and 404
├── cloudflare.config.ts      Worker, assets, KV, rate limit and domains
└── vite.config.ts
```

## 🛠️ Development

You need Node and the dependencies (`npm install`). The project uses Cloudflare's `cf` CLI.

```bash
npm run dev         # local server (cf dev)
npm run pages       # regenerate pages from scripts/ (node scripts/servicios.mjs)
npm run build       # regenerate pages and build (cf build)
npm run typecheck   # cf workers types + tsc
npm run og          # regenerate share thumbnails (needs Google Chrome)
```

Copy lives in `scripts/` (per service and per language); after editing it, run `npm run pages` to regenerate the HTML.

## 🚀 Deploy

```bash
npm run deploy      # regenerates pages and runs: cf deploy --zone isnom.dev
```

`cloudflare.config.ts` declares the `isnom-new` Worker with the domains `isnom.org` and `new.isnom.dev`, a KV namespace for messages (`MENSAJES`), a limit of 3 sends per minute per IP (`LIMITE`) and the `CORREO_DE` and `CORREO_PARA` variables for the email notice. The `RESEND_API_KEY` secret is loaded separately (never in the repository); without it the message is still stored but no notice is sent.

`scripts/sitio.mjs` controls search-engine visibility: with `OCULTO = true` the site is not indexed (meta robots, `X-Robots-Tag` and `robots.txt`); with `false` it opens to search engines and AI bots.

## 📄 License and author

Private repository of Grupo ISNOM; no public license. Made by [Jefté Montenegro](https://github.com/jeftezmont).
