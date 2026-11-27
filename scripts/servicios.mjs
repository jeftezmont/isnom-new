// Genera public/servicios/<slug>/index.html a partir de los datos de abajo.
// Uso: node scripts/servicios.mjs   (se ejecuta solo antes de `cf build` vía npm run build)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contenido as contenidoEs } from "./contenido.mjs"; import * as enContenido from "./en/contenido.mjs"; import * as enServicios from "./en/servicios.mjs"; import * as enCasos from "./en/casos.mjs"; import * as enLegales from "./en/legales.mjs";
import { legales as legalesEs } from "./legales.mjs"; let contenido = contenidoEs, legales = legalesEs;
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { MARCA, ORIGEN, OCULTO, SITIO } from "./sitio.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

let servicios = [
	{
		slug: "sitios-y-plataformas-web",
		grupo: "tec",
		num: "01",
		nombre: "Sitios y plataformas web",
		titulo: "Sitios rápidos y fáciles de administrar",
		lead: "Páginas corporativas, sitios con gestor de contenidos y tiendas en línea pensadas para crecer contigo.",
		tags: "Páginas · CMS · Tiendas",
		imagen: ["/img/servicios/sitios-y-plataformas-web.svg", "Sitio web en construcción: código, ventana de navegador y versión móvil"],
		descripcion: "Páginas corporativas, sitios con gestor de contenidos y tiendas en línea.",
		incluye: [
			["Sitios corporativos", "Un sitio claro que explica lo que haces y convierte visitas en contactos."],
			["Gestor de contenidos", "Tu equipo publica y edita sin depender de nosotros para cada cambio."],
			["Tiendas en línea", "Catálogo, carrito, pagos, envíos e inventario conectados."],
			["Varios idiomas", "Contenido en español, inglés u otros idiomas desde la misma plataforma."],
			["Velocidad, SEO y accesibilidad", "Carga rápida, metadatos correctos y páginas que cualquiera puede usar."],
			["Hospedaje y mantenimiento", "Nos encargamos de que el sitio siga en línea, seguro y actualizado."],
		],
		para: ["Empresas que renuevan su sitio", "Marcas que empiezan a vender en línea", "Organizaciones con mucho contenido que publicar", "Equipos que quieren editar su sitio sin ayuda"],
		pasos: [
			"Revisamos tu sitio actual, tu contenido y lo que tus visitantes buscan.",
			"Diseñamos y construimos por secciones, con avances que puedes revisar.",
			"Publicamos, capacitamos a tu equipo y seguimos mejorando el sitio.",
		],
		cta: "¿Es momento de renovar tu sitio?",
	},
	{
		slug: "software-a-la-medida",
		grupo: "tec",
		num: "02",
		nombre: "Software a la medida",
		titulo: "Sistemas y productos digitales hechos para ti",
		lead: "ERP, CRM y productos SaaS construidos alrededor de cómo trabajas, de la idea a producción.",
		tags: "ERP · CRM · SaaS · MVP",
		imagen: ["/img/servicios/software-a-la-medida.svg", "Sistema a la medida: esquema de base de datos, panel con indicadores y tablero de tareas"],
		descripcion: "ERP, CRM y productos SaaS construidos alrededor de cómo trabajas, de la idea a producción.",
		incluye: [
			["ERP", "Inventarios, compras, ventas y facturación en un mismo sistema."],
			["CRM", "Clientes, prospectos y seguimiento comercial con toda la historia a la mano."],
			["SaaS y MVP", "Llevamos tu idea de producto a una primera versión y de ahí a producción."],
			["Integraciones", "Conexión con facturación electrónica, contabilidad, pagos y tu tienda en línea."],
			["Paneles y reportes", "Los números que importan a cada área, actualizados sin armar hojas de cálculo."],
			["Migración de datos", "Traemos tu información desde hojas de cálculo o sistemas anteriores."],
		],
		para: ["Operaciones que hoy viven en hojas de cálculo", "Empresas cuyo software no se adapta a su proceso", "Fundadores con una idea de producto por validar", "Equipos que necesitan más capacidad de desarrollo"],
		pasos: [
			"Mapeamos tu operación o aterrizamos tu idea: problema, usuarios y alcance.",
			"Construimos por módulos o en ciclos cortos, con entregas que puedes probar.",
			"Lo ponemos en marcha, lo operamos contigo y seguimos mejorándolo.",
		],
		cta: "¿Qué necesitas construir?",
	},
	{
		slug: "automatizacion-con-ia",
		grupo: "tec",
		num: "03",
		nombre: "Automatización con IA",
		titulo: "Menos trabajo repetitivo para tu equipo",
		lead: "Agentes, flujos automatizados y asistentes internos conectados a tus herramientas y a tu información.",
		tags: "Agentes · Flujos · Asistentes",
		imagen: ["/img/servicios/automatizacion-con-ia.svg", "Flujo automatizado: un correo entra, un agente de IA lo clasifica y lo manda a cada sistema"],
		descripcion: "Agentes, flujos automatizados y asistentes internos conectados a tus herramientas.",
		incluye: [
			["Agentes", "Resuelven tareas completas: responden, clasifican y dan seguimiento."],
			["Flujos automatizados", "Conectan correo, CRM, hojas de cálculo y mensajería para que la información fluya sola."],
			["Asistentes internos", "Responden preguntas de tu equipo con los documentos y datos de tu empresa."],
			["Procesamiento de documentos", "Extraen datos de facturas, contratos y formularios."],
			["Integración con tus sistemas", "Trabajan dentro de las herramientas que ya usas."],
			["Supervisión humana", "Límites claros y revisión de personas donde hace falta."],
		],
		para: ["Equipos con tareas repetitivas", "Atención a clientes con mucho volumen", "Áreas que procesan muchos documentos", "Empresas que quieren aprovechar su información interna"],
		pasos: [
			"Identificamos las tareas que más tiempo consumen y dónde la IA sí ayuda.",
			"Construimos y probamos la automatización con casos reales de tu equipo.",
			"La ponemos en marcha, medimos el tiempo ahorrado y la seguimos afinando.",
		],
		cta: "¿Qué tarea le quitarías a tu equipo?",
	},
	{
		slug: "eventos-digitales",
		grupo: "tec",
		num: "04",
		nombre: "Eventos digitales",
		titulo: "Eventos que también suceden en línea",
		lead: "Micrositios, registro de asistentes y transmisión en vivo para que tu evento funcione antes, durante y después del día.",
		tags: "Micrositios · Registro · Streaming",
		imagen: ["/img/servicios/eventos-digitales.svg", "Evento digital: registro con boleto, transmisión en vivo y chat de asistentes"],
		descripcion: "Micrositios, registro de asistentes y streaming para eventos presenciales, híbridos y virtuales.",
		incluye: [
			["Micrositio del evento", "Programa, ponentes, sede y preguntas frecuentes en un sitio propio, listo para compartir."],
			["Registro y acreditación", "Formularios, confirmaciones por correo, códigos QR y listas de asistentes exportables."],
			["Transmisión en vivo", "Streaming y sala virtual para quien no puede estar presente, con grabaciones disponibles después."],
			["Boletos y pagos", "Venta de accesos en línea con distintos tipos de boleto y cupones."],
			["Comunicación", "Recordatorios, avisos de cambios y mensajes de seguimiento para asistentes."],
			["Reportes", "Registros, asistencia y audiencia de la transmisión en un solo lugar."],
		],
		para: ["Congresos y jornadas académicas", "Lanzamientos y eventos corporativos", "Conciertos y festivales", "Eventos híbridos con público en línea"],
		pasos: [
			"Definimos formato, público, fechas clave y lo que el evento necesita en línea.",
			"Montamos micrositio, registro y transmisión, y los probamos antes del día.",
			"Te acompañamos en vivo y entregamos reportes y grabaciones al cierre.",
		],
		cta: "¿Tienes un evento en puerta?",
	},
	{
		slug: "brand-studio",
		grupo: "cre",
		num: "05",
		nombre: "Brand Studio",
		titulo: "Marcas con carácter",
		lead: "Damos forma a lo que te hace único y lo compartimos con el mundo.",
		tags: "Identidad · Narrativa visual",
		imagen: ["/img/servicios/brand-studio.svg", "Construcción de una marca: retícula, tipografía y paleta de color"],
		descripcion: "Identidad y narrativa visual para marcas con carácter.",
		incluye: [
			["Estrategia de marca", "Qué dices, a quién y por qué importa decirlo."],
			["Identidad visual", "Logotipo, color, tipografía y los elementos que te hacen reconocible."],
			["Manual de marca", "Reglas claras para que tu marca se vea igual en todas partes."],
			["Dirección de arte", "Fotografía, campañas y piezas con una misma mirada."],
			["Contenido", "Piezas para redes y medios digitales que cuentan tu historia."],
			["Aplicaciones", "Papelería, empaques, señalización y todo lo que toca a tu público."],
		],
		para: ["Marcas nuevas que necesitan identidad", "Empresas que renuevan su imagen", "Proyectos culturales y musicales", "Productos que necesitan una narrativa propia"],
		pasos: [
			"Observamos, investigamos y cuestionamos el contexto para entender qué quieres decir.",
			"Experimentamos con formas y lenguajes hasta encontrar el punto donde el mensaje cobra sentido.",
			"Entregamos la marca lista para usarse y te acompañamos en sus primeras aplicaciones.",
		],
		cta: "¿Tu marca ya dice lo que eres?",
	},
	{
		slug: "foto-y-video",
		grupo: "cre",
		num: "06",
		nombre: "Foto y video",
		titulo: "Imágenes que cuentan tu historia",
		lead: "Fotografía y video para marcas, artistas, iglesias y eventos, de la idea a la edición final.",
		tags: "Fotografía · Video · Edición",
		imagen: ["/img/servicios/foto-y-video.svg", "Visor de cámara con regla de tercios, punto de enfoque, tira de película y línea de tiempo de edición"],
		descripcion: "Fotografía y video para marcas, artistas, iglesias y eventos, de la idea a la edición final.",
		incluye: [
			["Fotografía", "Retrato, producto, eventos y sesiones para marcas y artistas."],
			["Video para marcas", "Piezas promocionales, institucionales y para campañas."],
			["Videos musicales", "Videoclips y contenido para acompañar tus lanzamientos."],
			["Cobertura de eventos", "Foto y video de conciertos, conferencias, servicios y eventos especiales."],
			["Contenido para redes", "Videos cortos y fotos pensados para cada plataforma."],
			["Edición y postproducción", "Edición, color y sonido para que todo se vea y escuche terminado."],
		],
		para: ["Marcas y negocios", "Artistas y músicos", "Iglesias y ministerios", "Eventos, festivales y conferencias"],
		pasos: [
			"Definimos la idea, el guion o el plan de la sesión, y todo lo que hace falta para el día.",
			"Fotografiamos o grabamos cuidando luz, sonido y cada detalle.",
			"Editamos y entregamos en los formatos que necesitas para web, redes o pantallas.",
		],
		cta: "¿Qué historia quieres contar?",
	},
	{
		slug: "visuales-y-3d",
		grupo: "cre",
		num: "07",
		nombre: "Visuales y 3D",
		titulo: "Visuales que hacen que tu música se vea",
		lead: "Visuales y animación 3D para artistas, músicos, iglesias, eventos y marcas.",
		tags: "Visuales · 3D · Pantallas",
		imagen: ["/img/servicios/visuales-y-3d.svg", "Visuales 3D: esfera en malla sobre un piso en perspectiva, cubo isométrico y pantalla LED"],
		descripcion: "Visuales y animación 3D para artistas, músicos, iglesias, eventos y marcas.",
		incluye: [
			["Visuales para shows en vivo", "Contenido para pantallas que acompaña cada canción y cada momento del escenario."],
			["Visuales 3D", "Mundos, objetos y personajes en 3D con la estética de tu proyecto."],
			["Lanzamientos musicales", "Visualizers, videos con letra y piezas para estrenar tu música."],
			["Pantallas para iglesias", "Fondos para alabanza, letras y gráficos para tus servicios."],
			["Marca en movimiento", "Logos animados, intros y gráficos para eventos, redes y transmisiones."],
			["Listos para tus pantallas", "Entregamos en el formato y la resolución de tus pantallas y tu software de reproducción."],
		],
		para: ["Artistas y músicos", "Iglesias y ministerios de alabanza", "Festivales, conciertos y eventos", "Marcas que quieren contenido visual distinto"],
		pasos: [
			"Escuchamos tu música o tu idea y definimos la estética visual.",
			"Diseñamos, modelamos y animamos, con avances que puedes ver.",
			"Entregamos listo para tus pantallas, tu show o tus redes.",
		],
		cta: "¿Cómo se vería tu música?",
	},
	{
		slug: "produccion-musical",
		grupo: "cre",
		num: "08",
		nombre: "Producción musical",
		titulo: "De la idea al tema terminado",
		lead: "Producción, grabación, mezcla y masterización para artistas, iglesias y marcas.",
		tags: "Producción · Grabación · Mezcla",
		imagen: ["/img/servicios/produccion-musical.svg", "Producción musical: forma de onda, piano roll con notas y mezcladora con faders"],
		descripcion: "Producción, grabación, mezcla y masterización para artistas, iglesias y marcas.",
		incluye: [
			["Producción", "Damos forma a tu canción: sonido, arreglos y dirección para que suene como la imaginas."],
			["Grabación", "Voces e instrumentos grabados con cuidado, en sesiones pensadas para sacar lo mejor de ti."],
			["Mezcla", "Cada elemento en su lugar para que tu música suene clara, potente y con carácter."],
			["Masterización", "El acabado final para que tu tema esté listo para plataformas, radio y vivo."],
			["Música para marcas", "Identidad sonora, jingles y música para videos, eventos y campañas."],
			["Lanzamiento", "Te acompañamos a estrenar, con visuales y piezas para promover tu música."],
		],
		para: ["Artistas y bandas independientes", "Iglesias y ministerios de alabanza", "Marcas que necesitan música propia", "Proyectos audiovisuales y eventos"],
		pasos: [
			"Escuchamos tu demo o tu idea y definimos juntos el sonido.",
			"Producimos, grabamos y mezclamos, con avances que puedes escuchar.",
			"Masterizamos y te acompañamos a lanzar tu música al mundo.",
		],
		cta: "¿Tienes una canción esperando?",
	},
	{
		slug: "audio-e-iluminacion",
		grupo: "cre",
		num: "09",
		nombre: "Audio e iluminación",
		titulo: "Que se escuche claro y se vea increíble",
		lead: "Diseño, instalación y operación de audio e iluminación para eventos, conciertos e iglesias.",
		tags: "Sonido · Iluminación · En vivo",
		imagen: ["/img/servicios/audio-e-iluminacion.svg", "Escenario en vivo: truss con luminarias, haces de luz sobre el escenario y torres de bocinas"],
		descripcion: "Diseño, instalación y operación de audio e iluminación para eventos, conciertos e iglesias.",
		incluye: [
			["Sonido en vivo", "Audio para conferencias, conciertos y servicios, pensado para que todos escuchen bien."],
			["Diseño de iluminación", "Ambientes para cada momento, que se ven bien en la sala y en cámara."],
			["Mezcla para transmisión", "Una mezcla aparte para que en línea suene tan bien como en vivo."],
			["Programación y operación", "Escenas de luz y mezcla de sonido en vivo, o capacitación para tu equipo."],
			["Grabación de eventos", "Grabamos tus eventos y servicios para publicarlos o editarlos después."],
			["Equipo e instalación", "Asesoría, instalación y configuración de sistemas, con el respaldo de Tech Supply."],
		],
		para: ["Iglesias y ministerios de alabanza", "Conciertos, giras y artistas", "Conferencias y eventos corporativos", "Auditorios y espacios que quieren renovar su sonido y su luz"],
		pasos: [
			"Conocemos tu espacio, tu equipo actual y el tipo de eventos que haces.",
			"Diseñamos, configuramos y programamos, y lo probamos antes del día.",
			"Operamos en vivo o capacitamos a tu equipo para que todo suene y se vea bien.",
		],
		cta: "¿Cómo suena y se ve tu escenario?",
	},
	{
		slug: "infraestructura-y-soporte",
		grupo: "sop",
		num: "+",
		nombre: "Infraestructura y soporte",
		titulo: "Lo que mantiene todo funcionando",
		lead: "Soporte técnico, redes y servidores para que tus sistemas funcionen todos los días.",
		tags: "Soporte técnico · Redes · Servidores",
		imagen: ["/img/servicios/infraestructura-y-soporte.svg", "Infraestructura: diagrama de red, rack con switch y servidores, y terminal de monitoreo"],
		descripcion: "Soporte técnico, redes y servidores para que tus sistemas funcionen todos los días.",
		incluye: [
			["Soporte técnico", "Mantenimiento preventivo y correctivo de equipos y sistemas."],
			["Mesa de ayuda", "Atención a tu equipo cuando algo deja de funcionar."],
			["Redes y conectividad", "Instalación y configuración de redes para oficinas y centros de trabajo."],
			["Servidores", "Implementación y mantenimiento de servidores e infraestructura."],
			["Respaldos y seguridad", "Copias de seguridad, recuperación y protección de tus equipos."],
			["Instalación y configuración", "Puesta en marcha de equipos, software y periféricos."],
		],
		para: ["Oficinas y equipos de trabajo", "Empresas con servidores propios", "Comercios con punto de venta", "Equipos sin un área de sistemas propia"],
		pasos: [
			"Revisamos tus equipos, tu red y lo que tu operación necesita.",
			"Instalamos y configuramos con soluciones pensadas para crecer.",
			"Damos soporte continuo para que todo siga funcionando todos los días.",
		],
		cta: "¿Necesitas soporte?",
		cruce: ["¿También necesitas equipo?", "Hardware, equipamiento y licencias con asesoría técnica.", "/tech-supply/", "Ir a Tech Supply"],
	},
];

// Tech Supply: línea de suministro, con su propia página en /tech-supply/
let techSupply = {
	slug: "tech-supply",
	grupo: "sop",
	num: "+",
	nombre: "Tech Supply",
	url: "/tech-supply/",
	titulo: "Hardware y equipamiento con criterio",
	lead: "Seleccionamos y distribuimos componentes tecnológicos confiables para construir, mantener y escalar tus sistemas.",
	tags: "Hardware · Equipamiento · Licencias",
	imagen: ["/img/servicios/tech-supply.svg", "Tarjeta de circuito con un procesador al centro, pistas, vías y componentes"],
	descripcion: "Hardware, equipamiento y licencias para equipos personales, estaciones de trabajo, servidores e infraestructura empresarial, con asesoría técnica.",
	pasos: [
		"Entendemos para qué se usará el equipo y con qué cuentas hoy.",
		"Cotizamos configuraciones compatibles, con marcas confiables y disponibilidad real.",
		"Entregamos con respaldo y, si lo necesitas, lo instalamos y le damos soporte.",
	],
	cta: "¿Necesitas cotizar equipo?",
	cruce: ["¿También necesitas soporte?", "Instalación, mantenimiento, redes y servidores para que todo funcione.", "/servicios/infraestructura-y-soporte/", "Ir a Infraestructura y soporte"],
};
// Casos (micrositios en /proyectos/<slug>/)
let casos = [
	{
		slug: "mirsa-autopartes",
		nombre: "MIRSA Autopartes",
		tipo: "Sitio web bilingüe",
		logo: "/img/casos/mirsa/logo.svg",
		sitio: "https://mirsautopartes.com.mx/",
		titulo: "Una autoparte mexicana merecía un sitio a su altura.",
		lead: "Le dimos a MIRSA Autopartes un sitio nuevo, bilingüe y hecho para vender: hoy distribuidores y mayoristas encuentran en segundos qué fabrican, para qué marcas y cómo pedir cotización.",
		descripcion: "Caso de ISNOM: sitio web bilingüe (español e inglés) hecho para vender, para MIRSA Autopartes, fabricante e importador mexicano de autopartes de reposición para distribuidores y mayoristas.",
		ficha: [["Cliente", "MIRSA Autopartes, S.A. de C.V."], ["Industria", "Autopartes de reposición"], ["Ubicación", "Cuautitlán Izcalli, Estado de México"], ["Año", "2026"], ["Servicio", ["Sitios y plataformas web", "/servicios/sitios-y-plataformas-web/"]]],
		reto: [
			"MIRSA fabrica e importa autopartes de reposición desde 2008 para mayoristas, distribuidores, refaccionarias y flotillas de todo México. Su producto ya competía con los mejores; su presencia digital, que no se renovaba desde 2008, tenía que estar al mismo nivel.",
			"El objetivo era claro: que un comprador profesional entendiera en segundos qué hace MIRSA y para qué vehículos, que confiara desde el primer vistazo, que pudiera leerlo en español o en inglés y que llegara directo a pedir una cotización.",
		],
		solucion: [
			"Pusimos la pieza al centro. Diseñamos un sitio sobrio, oscuro y con acentos en rojo, con fotografía de producto como protagonista, que se siente industrial, mexicano y confiable desde la primera pantalla.",
			"Ordenamos todo como lo busca un comprador: quién es MIRSA, las 18 marcas con aplicaciones, sus diferenciadores, las líneas de producto y las cifras que respaldan su experiencia. Los teléfonos, el horario y la dirección están siempre a la mano, y cada sección lleva a la cotización.",
			"Lo construimos en español e inglés, rápido y pensado para el teléfono, y lo preparamos para que Google y los asistentes de IA recomienden a MIRSA cuando alguien busca un proveedor de autopartes. Hoy su sitio trabaja tanto como su planta.",
		],
		incluye: [
			["Español e inglés", "Dos versiones completas, con selector de idioma y enlaces alternos para que cada buscador muestre la correcta."],
			["18 marcas a la vista", "Logos de Nissan, Toyota, Ford, Volkswagen, Chevrolet y más, ordenados para que el comprador confirme cobertura de un vistazo."],
			["Líneas de producto", "Clutch, frenos, suspensión y rodamientos, cada una con su descripción para el mercado de reposición."],
			["Ruta a cotización", "Botón de cotización siempre visible, teléfonos destacados y página de contacto con dirección y horario."],
			["SEO y lectura para IA", "Datos estructurados (empresa, catálogo, preguntas frecuentes), sitemap, robots y llms.txt para buscadores y asistentes."],
			["Rápido y ligero", "HTML, CSS y JavaScript sin dependencias, imágenes en WebP y página 404 propia."],
		],
		cifras: [["2", "idiomas"], ["18", "marcas con aplicaciones"], ["4", "líneas de producto"], ["3", "páginas por idioma"]],
		largo: ["/img/casos/mirsa/largo.webp", 1920, 4313, "Página de inicio completa de MIRSA Autopartes: portada, marcas, diferenciadores, líneas de producto, cifras y cotización"],
		movil: ["/img/casos/mirsa/movil.webp", 390, 844, "Sitio de MIRSA Autopartes en un teléfono"],
		diagramas: [{"nombre": "La ruta del comprador", "porque": "Un comprador profesional decide rápido. Si en segundos no encuentra qué fabricas, para qué vehículos y cómo contactarte, se va con otro proveedor. Por eso diseñamos cada pantalla como un paso hacia la cotización.", "titulo": "Del primer clic a la cotización", "pasos": [["01", "Busca", ["Google", "Asistentes de IA", "Español o inglés"]], ["02", "Llega", ["Quién es MIRSA", "Qué fabrica", "Desde dónde"]], ["03", "Confirma", ["18 marcas", "4 líneas de producto"]], ["04", "Confía", ["Garantía de un año", "Cifras y experiencia"]], ["05", "Cotiza", ["Teléfonos a la vista", "Formulario de contacto"]]]}, {"nombre": "Cómo construimos un sitio que vende", "porque": "Un sitio bonito no basta: tiene que estar ordenado para quien compra, cargar rápido en cualquier teléfono y aparecer cuando alguien busca. Trabajamos por etapas para que cada decisión tenga una razón.", "titulo": "Nuestro proceso para sitios web", "pasos": [["01", "Descubrir", ["Negocio y clientes", "Qué buscan y cómo compran"]], ["02", "Ordenar", ["Mapa del sitio", "Mensajes clave por sección"]], ["03", "Diseñar", ["Identidad aplicada", "Fotografía y jerarquía"]], ["04", "Construir", ["Español e inglés", "Rápido y adaptable"]], ["05", "Posicionar", ["SEO y datos estructurados", "Lectura para IA"]]], "ciclo": "Después del lanzamiento medimos, ajustamos y seguimos mejorando."}],
		banner: { foto: "/img/casos/mirsa/banner.webp?v=20261116215847", logo: "/img/casos/mirsa/logo-blanco.svg", w: 1414, h: 301 },
		portadaTexto: "Un sitio nuevo, en español e inglés, que pone a la vista la calidad de MIRSA y convierte visitas de distribuidores y mayoristas en solicitudes de cotización.",
		og: ["/img/casos/mirsa/og.jpg", "Logo de MIRSA sobre autopartes: tapa de transmisión, horquilla, resorte y pernos"],
	},
	{
		slug: "shalah",
		nombre: "Shalah",
		tipo: "Plataforma web",
		logo: "/img/casos/shalah/logo.svg",
		logoWH: [832, 148],
		sitio: "https://send.isnom.org/",
		titulo: "Enviar archivos grandes, con tu nube y tus reglas.",
		lead: "Diseñamos y construimos Shalah, nuestra plataforma para enviar y compartir archivos grandes con enlaces privados. Los archivos viven en tu propio Google Drive, Dropbox o servidor, y cada envío se entrega como una carta: con contraseña, fecha de vencimiento y aviso cuando lo descargan.",
		descripcion: "Caso de ISNOM: Shalah, plataforma propia para enviar y compartir archivos grandes con enlaces privados, almacenamiento en Google Drive, Dropbox o servidor propio, passkeys y avisos por correo.",
		portadaTexto: "Nuestra plataforma para enviar archivos grandes con enlaces privados, guardados en tu propio Google Drive, Dropbox o servidor, con contraseña, vencimiento y passkeys.",
		ficha: [["Cliente", "ISNOM (producto propio)"], ["Proyecto", "Plataforma para enviar archivos"], ["Plataforma", "Next.js, Prisma y MySQL"], ["Año", "2026"], ["Servicio", ["Software a la medida", "/servicios/software-a-la-medida/"]]],
		reto: [
			"Mandar archivos pesados es parte del trabajo diario: videos, fotos en alta, mezclas de audio, diseños. Las plataformas de siempre funcionan, pero se quedan con una copia de tus archivos, limitan el tamaño, llenan la pantalla de anuncios y deciden por ti cuánto tiempo duran.",
			"Queríamos lo contrario: una forma de enviar que se sintiera cuidada y propia, donde los archivos se queden en la nube que ya pagas, donde tú decidas quién descarga y hasta cuándo, y que cualquier persona pudiera usar sin instrucciones.",
		],
		solucion: [
			"Le pusimos nombre con intención. Shalah viene del hebreo שָׁלַח: enviar con un propósito, poner algo en camino para que llegue a su destino. Esa idea guió todo el diseño: cada transferencia se entrega como una carta digital, con una experiencia sobria, cálida y sin anuncios.",
			"Detrás hay una plataforma completa. Los archivos se guardan directo en Google Drive, Dropbox o almacenamiento local, y se pueden mezclar en un mismo envío, incluso reusando archivos que ya están en tu nube sin volver a subirlos. Cada enlace puede llevar contraseña, fecha de vencimiento y límite de descargas, y el remitente recibe un correo cuando alguien descarga.",
			"La blindamos desde el inicio: inicio de sesión con passkeys (Touch ID, Face ID o llave física) o contraseña, Cloudflare Turnstile contra bots, enlaces con tokens imposibles de adivinar y un panel de salud que revisa base de datos, almacenamiento y correo. Se instala en cualquier servidor con un asistente guiado y hoy funciona en send.isnom.org.",
		],
		incluye: [
			["Tu propia nube", "Google Drive, Dropbox o almacenamiento local, bajo una misma interfaz; Shalah no se queda con tus archivos."],
			["Envíos mixtos", "Archivos nuevos y archivos que ya están en tu nube, de distintos servicios, en una sola transferencia."],
			["Enlaces privados", "Contraseña, fecha de vencimiento y límite de descargas para cada envío."],
			["Avisos por correo", "El remitente sabe cuándo descargan sus archivos; el destinatario recibe un sobre digital."],
			["Passkeys y Turnstile", "Inicio de sesión con Touch ID, Face ID o llave física, y protección contra bots en cada formulario."],
			["Instalación guiada", "Asistente inicial, panel de salud del sistema y marca personalizable para cualquier organización."],
		],
		diagramas: [{"nombre": "Cómo viaja un archivo", "porque": "Enviar un archivo debería ser tan simple como mandar una carta, pero con más control. Por eso cada paso del envío protege el archivo y le avisa a quien lo mandó, sin que nadie tenga que pensar en la parte técnica.", "titulo": "De tu nube a quien lo recibe", "pasos": [["01", "Elegir", ["Archivos nuevos", "O ya guardados en tu nube"]], ["02", "Guardar", ["Google Drive o Dropbox", "O tu propio servidor"]], ["03", "Proteger", ["Contraseña", "Vencimiento y límite"]], ["04", "Enviar", ["Enlace privado", "Sobre digital por correo"]], ["05", "Confirmar", ["Aviso de descarga", "Registro del envío"]]]}, {"tipo": "centro", "nombre": "Todo lo que hace Shalah", "porque": "Una plataforma para enviar archivos no es solo un botón de subir: es almacenamiento, seguridad, correo y administración funcionando juntos. Así se puede instalar para cualquier equipo y confiar en ella todos los días.", "titulo": "Una plataforma completa para enviar", "centro": ["Shalah", "sendOS por ISNOM Studios"], "nodos": [["Almacenamiento", "Google Drive, Dropbox y local"], ["Enlaces privados", "Contraseña, vencimiento y límites"], ["Correo", "Avisos de descarga con Resend"], ["Acceso", "Passkeys y contraseña"], ["Protección", "Cloudflare Turnstile"], ["Administración", "Asistente inicial y panel de salud"]]}],
		cifras: [["3", "opciones de almacenamiento"], ["2", "formas de iniciar sesión"], ["3", "candados por enlace"], ["0", "anuncios"]],
		galeria: [
			["/img/casos/shalah/home.webp", 1440, 813, "Portada de Shalah para enviar archivos"],
			["/img/casos/shalah/login.webp", 1440, 813, "Inicio de sesión con contraseña o passkey"],
		],
		banner: { fondo: "linear-gradient(135deg,#5f978e 0%,#a9d3cc 55%,#d9efea 100%)", logo: "/img/casos/shalah/logo.svg", w: 832, h: 148, ancho: "40%", anchoCard: "56%" },
		og: ["/img/casos/shalah/og.jpg", "Logo de Shalah sobre fondo verde agua"],
	},
	{
		slug: "semillita",
		nombre: "Semillita",
		tipo: "Identidad visual",
		logo: "/img/casos/semillita/logo.svg",
		logoWH: [3716, 2573],
		tags: "Logo · Símbolo · Logotipo · Paleta de color · Guía de uso",
		titulo: "Una identidad que crece, como lo que se siembra en casa.",
		lead: "Diseñamos la identidad visual de Semillita, un proyecto de enseñanza para niños desde una perspectiva cristiana, con crianza respetuosa y escuela en casa: una marca cálida, memorable y lista para crecer en cualquier formato.",
		descripcion: "Caso de ISNOM: identidad visual de Semillita, proyecto de enseñanza para niños desde una perspectiva cristiana, con crianza respetuosa y escuela en casa.",
		portadaTexto: "Una identidad cálida y memorable para un proyecto de enseñanza cristiana para niños, con crianza respetuosa y escuela en casa: logo, símbolo, paleta y guía de uso listos para crecer.",
		ficha: [["Cliente", "Semillita"], ["Proyecto", "Identidad visual"], ["Enfoque", "Educación infantil cristiana, crianza respetuosa y escuela en casa"], ["Año", "2026"], ["Servicio", ["Brand Studio", "/servicios/brand-studio/"]]],
		reto: [
			"Semillita acompaña a familias que educan a sus hijos en casa, desde la fe y con una crianza respetuosa. Su mensaje es tierno y profundo a la vez: formar el corazón y la mente de los niños con paciencia, cuidado y propósito.",
			"Necesitaban una marca que los niños quisieran y en la que los papás confiaran; que se sintiera hecha a mano sin verse genérica, y que luciera igual de bien en un cuaderno, un sticker, una foto de perfil o una presentación.",
		],
		solucion: [
			"Partimos del nombre. Una semilla es algo pequeño que, con tiempo y cuidado, crece. La convertimos en una espiral que se abre y termina en hojas nuevas: un solo trazo que cuenta la historia de crecer paso a paso.",
			"La acompañamos con una letra manuscrita, suave y legible, como la de alguien que escribe en el pizarrón de casa, y con una paleta de verde olivo y crema que transmite calma, naturaleza y calidez.",
			"Entregamos un sistema completo y fácil de usar: logo principal, símbolo y logotipo, en olivo, blanco y negro, en SVG y PNG, con una guía breve para que cualquier persona del equipo aplique la marca bien desde el primer día.",
		],
		incluye: [
			["Logo principal", "Espiral y nombre juntos, para portadas, papelería, letreros, presentaciones, sitio web y material impreso."],
			["Símbolo", "La espiral sola, para foto de perfil, ícono de app, favicon, sellos, stickers, marcas de agua y textiles."],
			["Logotipo", "El nombre solo, para encabezados, firmas de correo, pies de página, banners delgados y bordados."],
			["Paleta de color", "Olivo como color principal, crema para fondos, y blanco y negro para fotos, sellos y una sola tinta."],
			["Guía de uso", "Un identikit breve con cuándo usar cada versión, el espacio mínimo alrededor y lo que no se debe hacer."],
			["Archivos listos", "Cada versión en SVG y PNG, en olivo, blanco y negro, para imprenta, web y redes."],
		],
		identidad: {
			versiones: [
				["Logo principal", "Espiral + Semillita. La versión que se usa siempre que hay espacio.", "/img/casos/semillita/logo.svg", 3716, 2573, "#F0E9DA"],
				["Símbolo", "La espiral sola, para espacios chicos o cuadrados.", "/img/casos/semillita/espiral.svg", 1700, 1885, "#F0E9DA"],
				["Logotipo", "Semillita sola, para espacios alargados.", "/img/casos/semillita/texto.svg", 3716, 899, "#F0E9DA"],
			],
			colores: [
				["Olivo", "#7F8040", "Color principal", "#ffffff"],
				["Crema", "#F0E9DA", "Fondos", "#3d3d1f"],
				["Blanco", "#FFFFFF", "Sobre fondos oscuros y fotos", "#3d3d1f"],
				["Negro", "#000000", "Una tinta, sellos y fotocopias", "#ffffff"],
			],
			aplicaciones: [
				["/img/casos/semillita/logo-blanco.svg", "#7F8040", "Logo de Semillita en blanco sobre olivo", "58%"],
				["/img/casos/semillita/espiral.svg", "#F0E9DA", "Símbolo de Semillita en olivo sobre crema", "34%"],
				["/img/casos/semillita/logo-negro.svg", "#ffffff", "Logo de Semillita en negro, una sola tinta", "58%"],
			],
			guia: "Junto con los archivos entregamos una guía breve para que el logo se vea siempre bien, la use quien la use.",
			cuidados: [
				"Dejar aire alrededor del logo: como mínimo, la altura de la letra «S» por cada lado.",
				"No cambiar los colores, no estirarlo ni deformarlo, y no agregarle sombras, contornos ni efectos.",
				"No ponerlo sobre fondos saturados o fotos con mucho detalle sin un área limpia.",
				"Usar siempre los archivos originales en SVG o PNG; no redibujarlo.",
			],
		},
		cifras: [["3", "versiones del logo"], ["4", "colores"], ["3", "tintas por versión"], ["2", "formatos: SVG y PNG"]],
		diagramas: [{"nombre": "Del nombre a la marca", "porque": "Una buena identidad no se elige al azar: se construye desde lo que el proyecto cree y a quién le habla. Así el logo no solo se ve bien, también cuenta la historia correcta y dura años.", "titulo": "Nuestro proceso de identidad", "pasos": [["01", "Escuchar", ["Misión y valores", "A quién le habla"]], ["02", "Concepto", ["La idea central", "Semilla que crece"]], ["03", "Bocetar", ["Espiral y hojas", "Pruebas de trazo"]], ["04", "Definir", ["Letra manuscrita", "Olivo y crema"]], ["05", "Sistematizar", ["3 versiones del logo", "Guía de uso"]]]}, {"tipo": "centro", "nombre": "Una marca, muchos lugares", "porque": "Una marca vive en todas partes: en papel, en pantalla, en tela y en tamaños muy distintos. Por eso diseñamos versiones pensadas para cada espacio, y una guía para que siempre se vea igual de bien.", "titulo": "Dónde vive la identidad de Semillita", "centro": ["Semillita", "Logo, símbolo y logotipo"], "nodos": [["Papelería", "Portadas, cuadernos y material impreso"], ["Redes sociales", "Foto de perfil y publicaciones"], ["Sitio web", "Encabezado, favicon y pie"], ["Stickers y sellos", "El símbolo en tamaño pequeño"], ["Textiles", "Bordados y estampados"], ["Presentaciones", "Clases, talleres y eventos"]]}],
		banner: { fondo: "#F0E9DA", logo: "/img/casos/semillita/logo.svg", w: 3716, h: 2573, ancho: "34%" },
		og: ["/img/casos/semillita/og.jpg", "Logo de Semillita en verde olivo sobre fondo crema"],
	},
	{
		slug: "meneses-jaime",
		nombre: "Meneses Jaime",
		tipo: "Identidad visual",
		logo: "/img/casos/meneses-jaime/horizontal-negro.svg",
		logoWH: [4356, 1002],
		tags: "Logo · Monograma · Tipografía · Blanco y negro · Guía de uso",
		titulo: "Una identidad sobria para quien cuida los números de otros.",
		lead: "Diseñamos la identidad visual de Meneses Jaime, despacho de contabilidad y asesoría fiscal: un monograma MJ con carácter, tipografía de corte suizo y un sistema estrictamente en blanco y negro que transmite orden, precisión y confianza.",
		descripcion: "Caso de ISNOM: identidad visual de Meneses Jaime, despacho contable de contabilidad y asesoría fiscal, con monograma MJ, tipografía Klein y sistema monocromo.",
		portadaTexto: "Identidad visual para un despacho de contabilidad y asesoría fiscal: monograma MJ, tipografía Klein y un sistema en blanco y negro con guía de uso.",
		ficha: [["Cliente", "Meneses Jaime"], ["Proyecto", "Identidad visual"], ["Giro", "Contabilidad y asesoría fiscal"], ["Año", "2026"], ["Servicio", ["Brand Studio", "/servicios/brand-studio/"]]],
		reto: [
			"A un despacho contable se le confía lo más delicado de un negocio o de una familia: sus números, sus impuestos y sus decisiones. Antes de leer una sola propuesta, el cliente ya debe sentir que está en manos serias.",
			"Meneses Jaime necesitaba una marca que se viera profesional sin ser fría, que funcionara igual en una hoja membretada, en un sello o en una foto de perfil, y que fuera fácil de aplicar bien por cualquier persona del despacho.",
		],
		solucion: [
			"Partimos de las iniciales. Construimos un monograma en el que la M y la J se encajan como piezas de un mismo bloque: trazos firmes, con contraste entre gruesos y delgados, que se reconocen incluso en tamaños muy pequeños.",
			"Lo acompañamos con un bloque de tres líneas en Klein, una palo seco de corte suizo: el nombre en peso medio y las líneas de apoyo en peso ligero, con el interletrado ajustado para que las tres midan exactamente lo mismo. El resultado es preciso, ordenado y fácil de leer, como debe ser una buena contabilidad.",
			"Definimos un sistema estrictamente monocromo, sin grises ni colores intermedios, y lo entregamos en tres versiones, en negro y en blanco, con una guía breve que fija el área de protección, los tamaños mínimos y lo que nunca se debe hacer con el logo.",
		],
		incluye: [
			["Logo horizontal", "La versión principal: monograma, línea divisoria y nombre, para papelería, sitio, presentaciones y letreros."],
			["Logo vertical", "Para formatos estrechos o centrados: portadas, documentos, perfiles y aplicaciones en columna."],
			["Monograma", "MJ solo, para perfil, favicon, sello y marca de agua, cuando la marca ya se reconoce."],
			["Blanco y negro", "Un solo negro sobre fondos claros y un solo blanco sobre fondos oscuros o fotografías."],
			["Tipografía Klein", "Nombre en Klein 65 Medium y líneas de apoyo en Klein 45 Light, con interletrado justificado."],
			["Guía de uso", "Área de protección, tamaños mínimos en impresión y pantalla, y usos incorrectos."],
		],
		identidad: {
			versiones: [
				["Horizontal", "La versión principal. Se usa siempre que hay espacio suficiente.", "/img/casos/meneses-jaime/horizontal-negro.svg", 4356, 1002, "#f4f4f2"],
				["Vertical", "Para formatos estrechos o centrados.", "/img/casos/meneses-jaime/vertical-negro.svg", 2133, 1708, "#f4f4f2"],
				["Monograma", "Para espacios chicos o cuadrados.", "/img/casos/meneses-jaime/monograma-negro.svg", 1376, 1001, "#f4f4f2"],
			],
			colores: [
				["Negro", "#000000", "Color por defecto sobre fondos claros", "#ffffff"],
				["Blanco", "#FFFFFF", "Sobre fondos oscuros y fotografías", "#000000"],
			],
			aplicaciones: [
				["/img/casos/meneses-jaime/horizontal-blanco.svg", "#000000", "Logo horizontal de Meneses Jaime en blanco sobre negro", "70%"],
				["/img/casos/meneses-jaime/monograma-blanco.svg", "#000000", "Monograma MJ en blanco sobre negro", "34%"],
				["/img/casos/meneses-jaime/vertical-negro.svg", "#ffffff", "Logo vertical de Meneses Jaime en negro sobre blanco", "48%"],
			],
			guia: "Junto con los archivos entregamos una guía breve para que la marca se vea siempre igual, la aplique quien la aplique.",
			cuidados: [
				"Dejar alrededor del logo un área de protección igual a la distancia entre el monograma y la línea divisoria (27 % de la altura del monograma).",
				"Respetar los tamaños mínimos: 20 mm de altura del monograma en impresión para el logo completo y 8 mm para el monograma solo; en pantalla, 128 px y 32 px.",
				"Usarlo solo en negro o en blanco: sin grises, colores intermedios ni sombras.",
				"No estirarlo, rotarlo ni alterar el interletrado; usar siempre los archivos originales.",
			],
		},
		cifras: [["3", "versiones del logo"], ["2", "colores: negro y blanco"], ["2", "pesos de Klein en el logo"], ["32 px", "tamaño mínimo del monograma"]],
		diagramas: [{"nombre": "De las iniciales a la marca", "porque": "Una marca para un despacho contable tiene que ganarse la confianza a primera vista. Por eso cada decisión, del trazo de las letras al interletrado, busca transmitir orden y precisión.", "titulo": "Nuestro proceso de identidad", "pasos": [["01", "Escuchar", ["Giro y clientes", "Qué debe transmitir"]], ["02", "Concepto", ["Iniciales M y J", "Confianza y precisión"]], ["03", "Monograma", ["Letras que se encajan", "Pruebas de proporción"]], ["04", "Tipografía", ["Klein Medium y Light", "Interletrado justificado"]], ["05", "Sistematizar", ["3 versiones en negro y blanco", "Guía breve de uso"]]]}, {"tipo": "centro", "nombre": "Una marca, muchos formatos", "porque": "Un despacho firma, sella y presenta documentos todos los días, en papel y en pantalla. Por eso cada versión del logo tiene un lugar claro y la guía evita que se deforme en el camino.", "titulo": "Dónde vive la identidad de Meneses Jaime", "centro": ["Meneses Jaime", "Horizontal, vertical y monograma"], "nodos": [["Papelería", "Hojas membretadas, sobres y tarjetas"], ["Documentos", "Portadas, propuestas y reportes"], ["Sitio web", "Encabezado, favicon y pie"], ["Perfiles", "Foto de perfil con el monograma"], ["Sellos", "Sello y marca de agua"], ["Letreros", "Oficina y presentaciones"]]}],
		banner: { fondo: "#000000", logo: "/img/casos/meneses-jaime/horizontal-blanco.svg", w: 4356, h: 1002, ancho: "46%", anchoCard: "68%" },
		og: ["/img/casos/meneses-jaime/og.jpg", "Logo de Meneses Jaime en blanco sobre fondo negro"],
	},
	{
		slug: "mosaic-mexico",
		nombre: "Mosaic México",
		tipo: "Red e infraestructura",
		logo: "/img/casos/mosaic/logo.svg",
		logoWH: [1056, 347],
		tags: "Gateway · Switch PoE · Wifi por zonas · Firmware al día · Administración centralizada",
		titulo: "Una red a la altura de la comunidad que la usa.",
		lead: "Mosaic México es una comunidad de fe, creatividad y esperanza en Polanco, Ciudad de México. Configuramos y optimizamos su red de punta a punta para que cada reunión, cada transmisión y cada visita funcionen sin interrupciones.",
		descripcion: "Caso de ISNOM: configuración y optimización de punta a punta de la red de Mosaic México en Polanco, Ciudad de México, con gateway, switch PoE y wifi por zonas administrados desde un solo panel.",
		portadaTexto: "Configuramos y optimizamos su red de punta a punta: gateway, switch PoE y wifi por zonas para auditorio, Kids y lobby, con todo actualizado y administrado desde un solo panel.",
		ficha: [["Cliente", "Mosaic México"], ["Proyecto", "Optimización de red"], ["Ubicación", "Polanco, Ciudad de México"], ["Año", "2026"], ["Servicio", ["Infraestructura y soporte", "/servicios/infraestructura-y-soporte/"]]],
		reto: [
			"Cada semana, Mosaic recibe a cientos de personas: familias en el auditorio, niños en Mosaic Kids, voluntarios, el equipo de producción y quienes llegan por primera vez al lobby. Para todos ellos, la conexión tiene que estar ahí, sin que nadie tenga que pensar en ella.",
			"Mosaic ya contaba con buen equipo UniFi instalado. Lo que necesitaba era sacarle todo su potencial: una red configurada a la medida del espacio, con cobertura donde se concentra la gente, estable durante las reuniones y fácil de cuidar.",
		],
		solucion: [
			"Empezamos por entender el espacio y cómo se vive: dónde se reúne la gente, qué zonas piden más cobertura y qué equipos son críticos durante una reunión.",
			"Con eso, configuramos la red de punta a punta. El UniFi Cloud Gateway Ultra quedó como el corazón de la red; el switch US 8 60W reparte conexión y energía PoE con un solo cable; y tres AC Pro dan cobertura dedicada al auditorio, a Kids y al lobby. Actualizamos el firmware de todos los equipos y centralizamos su administración en un solo panel.",
			"El resultado: una red ordenada, estable y lista para crecer con Mosaic, que monitoreamos y ajustamos cuando hace falta. La tecnología dejó de ser una preocupación y se volvió una herramienta más para servir a la comunidad.",
		],
		incluye: [
			["Diagnóstico", "Revisión del equipo instalado y de cómo se usa cada espacio, para configurar con un plan claro."],
			["Gateway configurado", "El Cloud Gateway Ultra como centro de la red: salida a internet, ruteo y seguridad en un solo equipo."],
			["Switch PoE", "El US 8 60W conecta y alimenta los puntos de acceso con un solo cable, sin adaptadores extra."],
			["Wifi por zonas", "Tres puntos de acceso AC Pro para auditorio, Kids y lobby, ajustados para cada espacio."],
			["Firmware al día", "Todos los equipos actualizados y al corriente, para ganar estabilidad y seguridad."],
			["Administración central", "Toda la red visible y administrable desde un solo panel, lista para monitorearse y crecer."],
		],
		red: {
			titulo: "Cómo quedó la red de Mosaic",
			internet: ["Internet", "Proveedor de servicio"],
			gateway: ["Gateway", "UniFi Cloud Gateway Ultra", "Mosaic Polanco · ruteo, seguridad y administración"],
			switch: ["Switch PoE", "UniFi Switch 8 60W", "Conexión y energía para los puntos de acceso"],
			aps: [
				["Punto de acceso", "AC Pro", "Auditorio", "Reuniones, producción y asistentes"],
				["Punto de acceso", "AC Pro", "Kids", "Salones y registro de Mosaic Kids"],
				["Punto de acceso", "AC Pro", "Lobby", "Recepción, café y visitas"],
			],
			nota: "Cinco equipos UniFi configurados, actualizados y administrados desde un solo panel.",
		},
		cifras: [["5", "equipos configurados"], ["3", "zonas con wifi"], ["100%", "firmware al día"], ["1", "panel para administrar todo"]],
		diagramas: [{"nombre": "Cómo optimizamos una red", "porque": "Una red no se arregla solo con equipo nuevo: se arregla entendiendo cómo se usa el espacio. Por eso empezamos por las personas y las zonas, configuramos con un plan y lo probamos en condiciones reales, durante una reunión.", "titulo": "Nuestro proceso para redes", "pasos": [["01", "Diagnóstico", ["Equipo instalado", "Cómo se usa cada espacio"]], ["02", "Plan por zonas", ["Auditorio, Kids y lobby", "Equipos críticos"]], ["03", "Configuración", ["Gateway y switch", "Puntos de acceso"]], ["04", "Actualización", ["Firmware al día", "Seguridad"]], ["05", "Prueba real", ["Durante una reunión", "Ajustes finos"]]], "ciclo": "Monitoreamos la red y la ajustamos conforme la comunidad crece."}],
		banner: { fondo: "#1f1b18", logo: "/img/casos/mosaic/logo-crema.svg", w: 1056, h: 347, ancho: "36%" },
		og: ["/img/casos/mosaic/og.jpg", "Logo de Mosaic México en crema sobre fondo oscuro"],
	},
	{
		slug: "jeftezmont",
		nombre: "jeftezmont.me",
		tipo: "Sitio personal + CMS",
		logo: "/img/casos/jeftezmont/marca.webp",
		logoWH: [1916, 330],
		sitio: "https://jeftezmont.me/",
		titulo: "Un sitio personal con un CMS completo detrás.",
		lead: "Diseñamos y construimos jeftezmont.me, el sitio de Jefté Montenegro, sobre isnomCMS: un administrador de contenidos propio, seguro y rápido, con blog, podcast, medios, roles y respaldos. Todo se publica en minutos, sin tocar código.",
		descripcion: "Caso de ISNOM: jeftezmont.me, sitio personal con blog y podcast construido sobre isnomCMS, un CMS propio en PHP y MySQL con roles, passkeys, 2FA, RSS para podcasts y respaldos.",
		portadaTexto: "Sitio personal con blog y podcast sobre isnomCMS, nuestro CMS propio: editor con vista previa, RSS para Apple Podcasts y Spotify, passkeys, 2FA, roles y respaldos.",
		ficha: [["Cliente", "Jefté Montenegro"], ["Proyecto", "Sitio personal, blog y podcast"], ["Plataforma", "isnomCMS (PHP y MySQL)"], ["Año", "2026"], ["Servicio", ["Software a la medida", "/servicios/software-a-la-medida/"]]],
		reto: [
			"Un sitio personal tiene que decir quién eres en un vistazo, pero también tiene que crecer contigo: artículos sobre tecnología, teología y música, un podcast con temporadas y episodios, fotos, enlaces y lo que venga después.",
			"Las plataformas genéricas resuelven una parte, pero cobran por cada función, llenan el sitio de complementos y dejan la seguridad en manos de terceros. La meta era un sitio con identidad propia y un administrador hecho a la medida, que fuera rápido, seguro y fácil de usar todos los días.",
		],
		solucion: [
			"Diseñamos un sitio editorial y limpio: tipografía protagonista, retrato en duotono y una navegación simple entre inicio, blog y podcast. Cada página se lee bien en cualquier pantalla y carga rápido.",
			"Detrás está isnomCMS, nuestro administrador de contenidos. Tiene editor con vista previa, biblioteca de medios, categorías y etiquetas, publicaciones programadas, embeds de YouTube, Spotify y Apple Music, y un módulo de podcast con varios programas, temporadas y feeds RSS listos para Apple Podcasts y Spotify.",
			"Lo blindamos desde el inicio: inicio de sesión con passkeys o contraseña, verificación en dos pasos, Cloudflare Turnstile, roles y permisos validados en el servidor, respaldos en un clic y un panel de salud que revisa todo antes de cada despliegue. Un CMS que se puede llevar a cualquier proyecto.",
		],
		incluye: [
			["Sitio editorial", "Inicio, blog y podcast con diseño propio, rápido y adaptable a cualquier pantalla."],
			["Editor con vista previa", "Formato ligero, imágenes de la biblioteca, embeds y vista previa antes de publicar."],
			["Podcast nativo", "Varios programas, temporadas y episodios, reproductor propio y RSS para Apple Podcasts y Spotify."],
			["Roles y permisos", "Super Admin, Admin, Editor y Autor, con permisos validados en el servidor."],
			["Seguridad de verdad", "Passkeys, verificación en dos pasos, Turnstile, sesiones seguras y registro de errores."],
			["Respaldos y salud", "Respaldo en ZIP, JSON o SQL, panel de salud y checklist de despliegue."],
		],
		diagramas: [{"tipo": "centro", "nombre": "Todo lo que hace isnomCMS", "porque": "Un buen CMS no es una lista de funciones sueltas: es un solo sistema donde todo funciona junto. Así un equipo publica más rápido, con menos errores y sin depender de complementos que se rompen.", "titulo": "Un solo administrador para todo el contenido", "centro": ["isnomCMS", "Hecho a la medida, en PHP y MySQL"], "nodos": [["Blog", "Editor, categorías, etiquetas y búsqueda"], ["Podcast", "Programas, temporadas y RSS"], ["Medios", "Biblioteca de imágenes y audio"], ["Roles", "Super Admin, Admin, Editor y Autor"], ["Seguridad", "Passkeys, 2FA y Turnstile"], ["Respaldos", "ZIP, JSON o SQL y panel de salud"]]}, {"nombre": "De la idea a publicado", "porque": "Publicar debe ser tan simple como escribir. Por eso el flujo va del borrador a la página en vivo sin pasos técnicos: la vista previa evita sorpresas, y el sitemap y los feeds se actualizan solos.", "titulo": "Cómo se publica en isnomCMS", "pasos": [["01", "Escribir", ["Editor con formato ligero", "Vista previa en vivo"]], ["02", "Enriquecer", ["Imágenes de la biblioteca", "YouTube, Spotify, Apple Music"]], ["03", "Organizar", ["Categorías", "Etiquetas"]], ["04", "Programar", ["Fecha y hora", "Borrador o publicado"]], ["05", "Publicar", ["Sitemap y RSS al día", "Caché para cargar rápido"]]]}, {"nombre": "Seguridad en capas", "porque": "La seguridad no depende de una sola cerradura. Cada capa detiene un tipo de riesgo distinto, desde bots hasta errores humanos, y si algo falla, queda registrado para resolverlo rápido.", "titulo": "Lo que protege cada inicio de sesión", "pasos": [["01", "Filtro de bots", ["Cloudflare Turnstile", "Límite de intentos"]], ["02", "Identidad", ["Passkey o contraseña", "Sesión segura"]], ["03", "Segundo paso", ["Verificación en dos pasos", "Códigos TOTP"]], ["04", "Permisos", ["Roles validados en servidor", "Nada fuera de su rol"]], ["05", "Registro", ["Errores con ID", "Sin exponer datos"]]]}],
		cifras: [["4", "roles con permisos"], ["3", "formatos de respaldo"], ["2", "feeds RSS: blog y podcast"], ["3", "plataformas de embeds"]],
		galeria: [
			["/img/casos/jeftezmont/blog.webp", 1440, 813, "Blog con buscador y categorías"],
			["/img/casos/jeftezmont/podcast.webp", 1440, 813, "Portada del podcast Fusion Drive"],
			["/img/casos/jeftezmont/episodio.webp", 1440, 813, "Página de episodio con reproductor y forma de onda"],
		],
		largo: ["/img/casos/jeftezmont/largo.webp", 1440, 2313, "Página de inicio completa de jeftezmont.me"],
		movil: ["/img/casos/jeftezmont/movil.webp", 500, 757, "Episodio del podcast en un teléfono"],
		banner: { fondo: "#fbfbfa", logo: "/img/casos/jeftezmont/marca.webp", w: 1916, h: 330, ancho: "46%", anchoCard: "62%" },
		og: ["/img/casos/jeftezmont/og.jpg", "jefté montenegro"],
	}
];
const urlCaso = (c) => P(`/proyectos/${c.slug}/`);
const urlDeEs = (s) => s.url ?? `/servicios/${s.slug}/`; const urlDe = (s) => P(urlDeEs(s));
let grupos = [
	{ id: "tec", nombre: "Tecnología", corto: "Tecnología" },
	{ id: "cre", nombre: "Creativo y producción", corto: "Creativo" },
	{ id: "sop", nombre: "Soporte y equipo", corto: "Soporte y equipo" },
];
let todos = [...servicios, techSupply];

// Lista de servicios de la portada, agrupada
// Portada: servicios en lista de dos columnas (Tecnología | Creativo) y Soporte y equipo abajo.
// La descripción aparece al pasar el mouse; completa, en la página de cada servicio.
const filaPortada = (s) => `      <li><a class="svc2-fila" href="${urlDe(s)}">
        <span class="svc2-num">${esc(s.num)}</span>
        <span class="svc2-cuerpo"><span class="svc2-nombre">${esc(s.nombre)}</span><span class="svc2-tags">${esc(s.tags)}</span><span class="svc2-desc"><span>${esc(s.descripcion)}</span></span></span>
        <span class="svc2-flecha" aria-hidden="true">→</span>
      </a></li>`;
const listaPortada = () => `<div class="svc2">
${grupos.map((g, i) => `  <div class="svc2-grupo${i === grupos.length - 1 ? " svc2-soporte" : ""}">
    <h3 class="label svc2-titulo">${esc(g.nombre)}</h3>
    <ul class="svc2-lista">
${todos.filter((s) => s.grupo === g.id).map(filaPortada).join("\n")}
    </ul>
  </div>`).join("\n")}
</div>`;

let productos = [
	"Discos duros HDD y SSD", "Unidades NVMe y almacenamiento externo", "Memorias RAM (DDR4 / DDR5)",
	"Tarjetas lógicas / placas base", "Procesadores (CPU)", "Tarjetas gráficas (GPU)",
	"Fuentes de poder certificadas", "Gabinetes y sistemas de ventilación", "Tarjetas de red y conectividad",
	"Servidores y componentes para servidores", "Equipos de cómputo y estaciones de trabajo", "Impresoras y consumibles",
	"Equipos de punto de venta (POS)", "Lectores de códigos de barras", "Dispositivos de seguridad y respaldo",
	"Software y licenciamiento", "Soluciones de seguridad informática", "Accesorios y periféricos",
];

// Orden alfabético. Ancho y alto compensados por proporción (alto = 44 / √proporción)
// para que logotipos anchos y símbolos cuadrados se vean del mismo peso.
const marcas = [
	["acer", "Acer", 90, 22], ["apple", "Apple", 36, 44], ["asus", "ASUS", 97, 20],
	["bitdefender", "Bitdefender", 115, 17], ["canon", "Canon", 96, 20], ["dell", "Dell", 44, 44],
	["honeywell", "Honeywell", 105, 19], ["hp", "HP", 44, 44], ["hpe", "Hewlett Packard Enterprise", 96, 40],
	["huawei", "Huawei", 51, 38], ["ibm", "IBM", 72, 27], ["lenovo", "Lenovo", 96, 20], ["zebra", "Zebra Technologies", 77, 25],
];

const ROBOTS = OCULTO ? "noindex, nofollow, noarchive, nosnippet, noimageindex" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const abs = (ruta) => SITIO + ruta;

// Miniaturas al compartir (Open Graph / X): URL absoluta en el origen que sirve el sitio, con
// ?v=<hash del archivo> para que WhatsApp, Facebook, X y LinkedIn refresquen la vista previa
// cuando cambia la imagen. Las de servicios, portada y contacto las genera scripts/og.mjs.
const ogImg = (ruta) => {
	const f = join(root, "public", ruta);
	const v = existsSync(f) ? createHash("sha1").update(readFileSync(f)).digest("hex").slice(0, 10) : "1";
	return `${ORIGEN}${ruta}?v=${v}`;
};
const metaOG = ({ tipo = "website", url, titulo, desc, img, alt }) => {
	// En inglés usa su propia miniatura si existe (public/img/og/en/...); si no, la de español
	const imgEn = LANG === "en" && img.startsWith("/img/og/") ? img.replace("/img/og/", "/img/og/en/") : null;
	const imagen = ogImg(imgEn && existsSync(join(root, "public", imgEn)) ? imgEn : img);
	return `<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="${tr("es_MX", "en_US")}">
<meta property="og:locale:alternate" content="${tr("en_US", "es_MX")}">
<meta property="og:site_name" content="ISNOM">
<meta property="og:url" content="${ORIGEN + url}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${imagen}">
<meta property="og:image:secure_url" content="${imagen}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${imagen}">
<meta name="twitter:image:alt" content="${esc(alt)}">`;
};
// Lo que scripts/og.mjs necesita para dibujar cada miniatura
const ogPaginas = [];
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
const ORG_ID = SITIO + "/#organizacion";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ── Idiomas ──────────────────────────────────────────────────────────────────
// El español vive en la raíz; el inglés en /en/ con rutas propias. Las plantillas escriben siempre
// la ruta en español y P() la convierte cuando se genera la versión en inglés.
let LANG = "es";
const tr = (es, en) => (LANG === "en" ? en : es);
const SLUG_EN = {
	"sitios-y-plataformas-web": "websites-and-platforms",
	"software-a-la-medida": "custom-software",
	"automatizacion-con-ia": "ai-automation",
	"eventos-digitales": "digital-events",
	"brand-studio": "brand-studio",
	"foto-y-video": "photo-and-video",
	"visuales-y-3d": "visuals-and-3d",
	"produccion-musical": "music-production",
	"audio-e-iluminacion": "sound-and-lighting",
	"infraestructura-y-soporte": "infrastructure-and-support",
};
const LEGAL_EN = { privacy: "privacy", terms: "terms", tyc: "sales-terms" };
const ANCLA_EN = { servicios: "services", proyectos: "projects", productos: "products", contacto: "contact", inicio: "home" };
// Ruta en español → ruta en inglés
const aEn = (p) => {
	const [ruta, ancla] = p.split("#");
	let r, m;
	if (ruta === "/") r = "/en/";
	else if ((m = ruta.match(/^\/servicios\/([^/]+)\/$/)) && SLUG_EN[m[1]]) r = `/en/services/${SLUG_EN[m[1]]}/`;
	else if ((m = ruta.match(/^\/proyectos\/([^/]+)\/$/))) r = `/en/projects/${m[1]}/`;
	else if (ruta === "/contacto/") r = "/en/contact/";
	else if (ruta === "/tech-supply/") r = "/en/tech-supply/";
	else if ((m = ruta.match(/^\/([a-z]+)\/$/)) && LEGAL_EN[m[1]]) r = `/en/${LEGAL_EN[m[1]]}/`;
	else throw new Error("Ruta sin versión en inglés: " + p);
	return ancla ? `${r}#${ANCLA_EN[ancla] ?? ancla}` : r;
};
const P = (p) => (LANG === "en" ? aEn(p) : p);
// canonical + versiones alternas para buscadores
const alternos = (rutaEs) => `<link rel="canonical" href="${abs(P(rutaEs))}">
<link rel="alternate" hreflang="es-MX" href="${abs(rutaEs)}">
<link rel="alternate" hreflang="en" href="${abs(aEn(rutaEs))}">
<link rel="alternate" hreflang="x-default" href="${abs(rutaEs)}">`;
const contactoDirecto = () => `<p class="label contacto-directo"><a class="js-mail" data-u="hola" data-d="isnom.org" href="${P("/contacto/")}">hola [${tr("arroba", "at")}] isnom.org</a> · <a class="js-wa" data-n="722782456525" href="${P("/contacto/")}">WhatsApp</a></p>`;
// Selector de idioma: discreto, en el encabezado
const selector = (rutaEs) => `<nav class="idioma" aria-label="${tr("Idioma", "Language")}"><a href="${rutaEs}" lang="es" hreflang="es"${LANG === "es" ? ' aria-current="true"' : ""}>ES</a><a href="${aEn(rutaEs)}" lang="en" hreflang="en"${LANG === "en" ? ' aria-current="true"' : ""}>EN</a></nav>`;

const header = (actual, rutaEs) => `<a class="skip" href="#contenido">${tr("Saltar al contenido", "Skip to content")}</a>
<div class="wrap">
<header class="site-header">
  <a href="${P("/")}" aria-label="${tr("ISNOM, ir al inicio", "ISNOM, go to home")}"><img src="/img/isnom.svg" alt="ISNOM" width="200" height="30"></a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu">${tr("Menú", "Menu")}</button>
  <nav id="menu" aria-label="${tr("Principal", "Main")}">
    <ul>
      <li><a class="label" href="${P("/#servicios")}"${actual ? ' aria-current="true"' : ""}>${tr("Servicios", "Services")}</a></li>
      <li><a class="label" href="${P("/#proyectos")}">${tr("Proyectos", "Projects")}</a></li>
      <li><a class="label" href="${P("/#productos")}">${tr("Productos", "Products")}</a></li>
      <li><a class="label" href="${P("/contacto/")}">${tr("Contacto", "Contact")}</a></li>
    </ul>
  </nav>
  ${selector(rutaEs)}
</header>`;

const footerHtml = () => `<footer class="site-footer">
  <div class="footer-top grid">
    <div class="footer-brand">
      <img src="/img/isnom.svg" alt="ISNOM" width="220" height="33" loading="lazy">
      <p class="footer-typed">${tr(`<span class="sr-only">Laboratorio creativo de ideas, sueños, proyectos, sonidos, historias, visiones, experimentos, ecos, armonías, memorias, voces, conceptos, productos y plataformas</span><span aria-hidden="true">Laboratorio creativo de <span class="typed" data-words="ideas, sueños, proyectos, sonidos, historias, visiones, experimentos, ecos, armonías, memorias, voces, conceptos, productos, plataformas">ideas</span><span class="cursor"></span></span>`, `<span class="sr-only">A creative lab for ideas, dreams, projects, sounds, stories, visions, experiments, echoes, harmonies, memories, voices, concepts, products and platforms</span><span aria-hidden="true">A creative lab for <span class="typed" data-words="ideas, dreams, projects, sounds, stories, visions, experiments, echoes, harmonies, memories, voices, concepts, products, platforms">ideas</span><span class="cursor"></span></span>`)}</p>
      <p class="footer-tagline">${tr("Sueña, crea, inspira.", "Dream, create, inspire.")}</p>
    </div>
${grupos.map((g) => `    <nav class="footer-col" aria-label="${esc(g.nombre)}">
      <span class="label">${esc(g.corto)}</span>
${todos.filter((s) => s.grupo === g.id).map((s) => `      <a href="${urlDe(s)}">${esc(s.nombre)}</a>`).join("\n")}${g.id === "sop" ? `
      <span class="label footer-sub">ISNOM</span>
      <a href="${P("/#proyectos")}">${tr("Proyectos", "Projects")}</a>
      <a href="${P("/#productos")}">${tr("Productos", "Products")}</a>
      <a href="${P("/contacto/")}">${tr("Contacto", "Contact")}</a>` : ""}
    </nav>`).join("\n")}
    <form class="newsletter" id="boletin" method="post" action="https://cvltmag.net/newsletter/api/suscribir" target="_blank">
      <span class="label">${tr("Boletín", "Newsletter")}</span>
      <a class="itl-marca" href="https://cvltmag.net/newsletter" target="_blank" rel="noopener" aria-label="${tr("in the loop, el boletín diario de cvltmag", "in the loop, the daily newsletter from cvltmag")}">in the loop<i>.</i></a>
      <p class="itl-texto">${tr("Tecnología, cine, cómics y todo lo que hace clic. Todos los días a las 8 PM.", "Tech, film, comics and everything that clicks. Every day at 8 PM, in Spanish.")}</p>
      <input type="hidden" name="source" value="isnom">
      <label class="sr-only" for="itl-nombre">${tr("Nombre", "Name")}</label>
      <div class="newsletter-row"><input id="itl-nombre" name="nombre" type="text" placeholder="${tr("Tu nombre", "Your name")}" autocomplete="given-name" maxlength="80" required></div>
      <label class="sr-only" for="itl-correo">${tr("Correo", "Email")}</label>
      <div class="newsletter-row">
        <input id="itl-correo" name="correo" type="email" placeholder="${tr("tu@correo.com", "you@email.com")}" autocomplete="email" inputmode="email" required>
        <button type="submit">${tr("Suscribirme", "Subscribe")}</button>
      </div>
      <div class="itl-turnstile" hidden></div>
      <p class="itl-nota">${tr("Una publicación de", "A")} <a href="https://cvltmag.net/newsletter" target="_blank" rel="noopener">cvltmag</a>${tr(". Te mandamos un correo para confirmar.", " publication. We’ll email you to confirm.")}</p>
      <script>
      (function () {
        var f = document.getElementById('boletin'), caja = f.querySelector('.itl-turnstile'), cargado = false, token = '';
        function landing() { window.open('https://cvltmag.net/newsletter?utm_source=isnom#registro', '_blank', 'noopener'); }
        function cargar() {
          if (cargado) return; cargado = true;
          window.itlListo = function () {
            try {
              caja.hidden = false;
              turnstile.render(caja, { sitekey: '0x4AAAAAAGBTEFr_e2RVWBxW', size: 'flexible', appearance: 'interaction-only',
                callback: function (t) { token = t; }, 'error-callback': function () { caja.hidden = true; token = 'error'; } });
            } catch (e) { token = 'error'; }
          };
          var s = document.createElement('script');
          s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=itlListo&render=explicit';
          s.async = true; s.onerror = function () { token = 'error'; };
          document.head.appendChild(s);
        }
        f.addEventListener('focusin', cargar);
        f.addEventListener('submit', function (e) {
          cargar();
          if (token === 'error') { e.preventDefault(); landing(); return; }
          if (!token) { e.preventDefault(); f.querySelector('button').textContent = '${tr("Verificando…", "Verifying…")}'; setTimeout(function () { f.querySelector('button').textContent = '${tr("Suscribirme", "Subscribe")}'; if (token && token !== 'error') f.requestSubmit(); else landing(); }, 2500); return; }
          setTimeout(function () { f.reset(); token = ''; try { turnstile.reset(caja); } catch (x) {} f.querySelector('.itl-nota').textContent = '${tr("Listo: revisa tu correo para confirmar la suscripción.", "Done: check your email to confirm your subscription.")}'; }, 300);
        });
      })();
      </script>
    </form>
  </div>
  <div class="footer-bottom label">
    <span>© 2026 Grupo ISNOM</span>
    ${tr(`<a class="verse" href="https://www.biblegateway.com/passage/?search=Salmos+33%3A3&amp;version=NTV" target="_blank" rel="noopener">Salmo 33:3 NTV</a>`, `<a class="verse" href="https://www.biblegateway.com/passage/?search=Psalm+33%3A3&amp;version=NLT" target="_blank" rel="noopener">Psalm 33:3 NLT</a>`)}
    <span>${tr("Haz ruido", "Be yourself")}</span>
  </div>
  <nav class="footer-legal label" aria-label="Legal">
${legales.map((d) => `    <a href="${P(`/${d.slug}/`)}">${esc(d.corto)}</a>`).join("\n")}
  </nav>
</footer>`;

const footer = () => `${footerHtml()}
</div>
<script>
(function () {
  var t = document.querySelector('.menu-toggle'), m = document.getElementById('menu');
  t.addEventListener('click', function () { var o = m.classList.toggle('open'); t.setAttribute('aria-expanded', o ? 'true' : 'false'); });
})();
</script>
<script src="/js/typed.js?v=202611160207" defer></script>
<script src="/js/contacto.js?v=20261127000809" defer></script>`;

const diagrama = (d) => {
	if (d.tipo === "centro") {
		const izq = d.nodos.slice(0, Math.ceil(d.nodos.length / 2));
		const der = d.nodos.slice(Math.ceil(d.nodos.length / 2));
		const nodo = ([t, x]) => `<li class="hub-node"><span class="hub-title">${esc(t)}</span><span class="hub-text">${esc(x)}</span></li>`;
		return `<figure class="diagram">
  <figcaption class="label">${esc(d.titulo)}</figcaption>
  <div class="hub" style="--rows:${izq.length}">
    <ul class="hub-side hub-left">${izq.map(nodo).join("")}</ul>
    <div class="hub-core"><span class="h3s">${esc(d.centro[0])}</span><span>${esc(d.centro[1])}</span></div>
    <ul class="hub-side hub-right">${der.map(nodo).join("")}</ul>
  </div>
</figure>`;
	}
	return `<figure class="diagram">
  <figcaption class="label">${esc(d.titulo)}</figcaption>
  <ol class="flow" style="--n:${d.pasos.length}">
${d.pasos.map(([k, t, items]) => `    <li class="flow-step">
      <span class="label grey">${esc(k)}</span>
      <span class="flow-title">${esc(t)}</span>
      <ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
    </li>`).join("\n")}
  </ol>${d.ciclo ? `
  <p class="flow-loop"><span aria-hidden="true">↺</span> ${esc(d.ciclo)}</p>` : ""}
</figure>`;
};

// Separa la primera frase (hasta ":" o ".") para usarla como titular.
const fraseDe = (p) => {
	const frase = p.split(":")[0].split(".")[0];
	let resto = p.slice(frase.length + 1).trim();
	if (resto) resto = resto.charAt(0).toUpperCase() + resto.slice(1);
	return { frase, resto };
};

const introSection = (c) => `
<section class="section" style="padding-top:120px" aria-labelledby="resumen-titulo">
  <div class="section-head">
    <h2 class="h2" id="resumen-titulo">${tr("En pocas palabras", "In a nutshell")}</h2>
  </div>
  <div class="split grid">
    <div class="split-head">
      <p class="h3">${esc(fraseDe(c.intro[0]).frase)}.</p>
    </div>
    <div class="split-body">
${[fraseDe(c.intro[0]).resto, ...c.intro.slice(1)].filter(Boolean).map((p) => `      <p class="lead">${esc(p)}</p>`).join("\n")}
    </div>
  </div>
  ${diagrama(c.diagrama)}
</section>`;

const faqSection = (c) => `
<section class="section" aria-labelledby="faq-titulo">
  <div class="section-head">
    <h2 class="h2" id="faq-titulo">${tr("Preguntas frecuentes", "Frequently asked questions")}</h2>
  </div>
  <div class="faq">
${c.faq.map(([q, a]) => `    <details>
      <summary><span>${esc(q)}</span><span class="faq-icon" aria-hidden="true"></span></summary>
      <p>${esc(a)}</p>
    </details>`).join("\n")}
  </div>
</section>`;

const faqLd = (c) => `<script type="application/ld+json">${JSON.stringify({
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
}).replace(/</g, "\\u003c")}</script>`;

const servicioLd = (s) => ld({
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "Service",
			"@id": abs(urlDe(s)) + "#servicio",
			name: s.nombre,
			serviceType: s.nombre,
			description: s.descripcion,
			url: abs(urlDe(s)),
			provider: { "@id": ORG_ID },
			areaServed: { "@type": "Country", name: tr("México", "Mexico") },
			inLanguage: tr("es-MX", "en"),
			...(s.incluye ? { hasOfferCatalog: { "@type": "OfferCatalog", name: s.nombre, itemListElement: s.incluye.map(([n, d]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n, description: d } })) } } : {}),
		},
		{
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: tr("Inicio", "Home"), item: abs(P("/")) },
				...(s === techSupply ? [] : [{ "@type": "ListItem", position: 2, name: tr("Servicios", "Services"), item: abs(P("/#servicios")) }]),
				{ "@type": "ListItem", position: s === techSupply ? 2 : 3, name: s.nombre, item: abs(urlDe(s)) },
			],
		},
	],
});

const supplySections = () => `
<section class="section" style="padding-top:120px" aria-labelledby="ts-titulo">
  <div class="section-head">
    <h2 class="h2" id="ts-titulo">${tr("Qué ofrecemos", "What we offer")}</h2>
    <span class="label">${tr("18 categorías", "18 categories")}</span>
  </div>
  <div class="split grid">
    <div class="split-head">
      <p class="h3">${tr(`Más que vender piezas, <span class="grey">soluciones listas para operar y crecer.</span>`, `More than selling parts: <span class="grey">solutions ready to run and grow.</span>`)}</p>
    </div>
    <div class="split-body">
      ${tr(`<p>Seleccionamos y distribuimos componentes tecnológicos con criterio y propósito. Reunimos hardware confiable para construir, mantener y escalar sistemas de forma eficiente, ya sea para equipos personales, entornos empresariales o infraestructuras más exigentes.</p>
      <p>Proveemos equipos personales, estaciones de trabajo, servidores e infraestructura empresarial, con asesoría técnica especializada para asegurar configuraciones óptimas, compatibles y escalables.</p>`, `<p>We select and supply technology components with judgment and purpose. We bring together reliable hardware to build, maintain and scale systems efficiently, whether for personal computers, business environments or more demanding infrastructure.</p>
      <p>We supply personal computers, workstations, servers and enterprise infrastructure, with expert technical advice to make sure every configuration is optimal, compatible and scalable.</p>`)}
    </div>
  </div>
  <ul class="products" aria-label="${tr("Productos de Tech Supply", "Tech Supply products")}">
${productos.map((p) => `    <li>${esc(p)}</li>`).join("\n")}
  </ul>
</section>

<section class="section" aria-labelledby="marcas-titulo">
  <div class="section-head">
    <h2 class="h2" id="marcas-titulo">${tr("Marcas con las que trabajamos", "Brands we work with")}</h2>
  </div>
  <ul class="brands">
${marcas.map(([f, n, w, h]) => `    <li><img src="/img/marcas/${f}.svg" alt="${esc(n)}" loading="lazy" width="${w}" height="${h}" style="width:${w}px;height:${h}px"></li>`).join("\n")}
    <li class="more">${tr("Y otras marcas", "And other brands")}</li>
  </ul>
  <p class="brands-note">${tr("Garantizamos disponibilidad, integración adecuada y respaldo en cada implementación. Las marcas mencionadas pertenecen a sus respectivos dueños.", "We guarantee availability, proper integration and backing on every deployment. All brands mentioned belong to their respective owners.")}</p>
</section>`;

const page = (s) => {
	const otros = todos.filter((o) => o.slug !== s.slug);
	const c = contenido[s.slug];
	const desc = `${s.nombre} ${tr("en", "at")} ISNOM: ${s.descripcion}`;
	return `<!doctype html>
<html lang="${LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.nombre)} · ISNOM</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${ROBOTS}">
${alternos(urlDeEs(s))}
${metaOG({ url: urlDe(s), titulo: `${s.nombre} · ISNOM`, desc: s.lead, img: `/img/og/${s.slug}.jpg`, alt: `${s.nombre} · ${s.titulo} · ISNOM` })}
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg?v=1" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1"><meta name="theme-color" content="#6b7339">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Karla:wght@400;700&display=swap">
<link rel="stylesheet" href="/css/site.css?v=CSSV">
${c ? faqLd(c) : ""}
${servicioLd(s)}
</head>
<body>
${header(true, urlDeEs(s))}

<main id="contenido">
<nav class="crumbs label" aria-label="${tr("Ruta", "Breadcrumb")}">
  <ol>
    <li><a href="${P("/")}">${tr("Inicio", "Home")}</a></li>
${s === techSupply ? "" : `    <li><a href="${P("/#servicios")}">${tr("Servicios", "Services")}</a></li>\n`}    <li><span aria-current="page">${esc(s.nombre)}</span></li>
  </ol>
</nav>

<section class="svc-hero grid">
  <div class="svc-hero-title">
    <span class="label">${s.num ? esc(s.num) + " / " : ""}${esc(s.nombre)}</span>
    <h1 class="display">${esc(s.titulo)}</h1>
  </div>
  <div class="svc-hero-side">
    <p class="lead">${esc(s.lead)}</p>
    <div class="actions">
      <a class="btn btn-fill" href="${P("/contacto/")}">${s === techSupply ? tr("Pedir cotización", "Request a quote") : tr("Cuéntanos tu proyecto", "Tell us about your project")}</a>
    </div>
    <p class="tag">${esc(s.tags)}</p>${s === techSupply ? `
    <a class="tag legal-enlace" href="${P("/tyc/")}">${tr("Términos y condiciones de venta", "Terms and conditions of sale")} →</a>` : ""}
  </div>
</section>
${s.imagen ? `
<figure style="margin:0">
  <img class="svc-img" src="${s.imagen[0]}" alt="${esc(s.imagen[1])}" width="2400" height="830" fetchpriority="high">
</figure>` : ""}

${c ? introSection(c) : ""}
${s.incluye ? `<section class="section" aria-labelledby="incluye-titulo">
  <div class="section-head">
    <h2 class="h2" id="incluye-titulo">${tr("Qué incluye", "What’s included")}</h2>
  </div>
  <div class="includes" style="padding-top:48px">
${s.incluye.map(([t, d], i) => `    <article class="include">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h3 class="h3s">${esc(t)}</h3>
      <p>${esc(d)}</p>
    </article>`).join("\n")}
  </div>
</section>` : ""}
${s === techSupply ? supplySections() : ""}
${s.cruce ? `
<section class="section" aria-label="${esc(s.cruce[0])}">
  <a class="crosslink" href="${P(s.cruce[2])}">
    <span class="crosslink-text"><span class="h3">${esc(s.cruce[0])}</span><span class="lead grey">${esc(s.cruce[1])}</span></span>
    <span class="btn btn-line">${esc(s.cruce[3])} →</span>
  </a>
</section>` : ""}

${s.para ? `<section class="section" aria-labelledby="para-titulo">
  <div class="section-head">
    <h2 class="h2" id="para-titulo">${tr("Para quién es", "Who it’s for")}</h2>
  </div>
  <div class="split grid">
    <div class="split-head">
      <p class="lead">${tr("Si te identificas con alguno de estos casos, podemos ayudarte.", "If any of these sound like you, we can help.")}</p>
    </div>
    <div class="split-body">
      <ul class="audience">
${s.para.map((p) => `        <li>${esc(p)}</li>`).join("\n")}
      </ul>
    </div>
  </div>
</section>` : ""}

<section class="process" aria-labelledby="proceso-titulo">
  <div class="grid">
    <div class="process-head">
      <span class="label">${tr("Cómo trabajamos", "How we work")}</span>
      <h2 class="h2" id="proceso-titulo">${tr("Sueña, crea, inspira.", "Dream, create, inspire.")}</h2>
    </div>
    <p class="process-intro">${tr("El mismo proceso de siempre, aplicado a", "Our same process, applied to")} ${esc(s === techSupply || s.slug === "brand-studio" ? s.nombre : s.nombre.charAt(0).toLowerCase() + s.nombre.slice(1))}.</p>
${(LANG === "en" ? ["Dream", "Create", "Inspire"] : ["Sueña", "Crea", "Inspira"]).map((n, i) => `    <div class="step"><span class="num">0${i + 1}</span><h3 class="h3">${n}</h3><p>${esc(s.pasos[i])}</p></div>`).join("\n")}
  </div>
</section>

${c ? faqSection(c) : ""}

<section class="section" aria-labelledby="otros-titulo">
  <div class="section-head">
    <h2 class="h2" id="otros-titulo">${tr("Otros servicios", "Other services")}</h2>
  </div>
  <div class="others">
${otros.map((o) => `    <a href="${urlDe(o)}"><span>${esc(o.nombre)}</span><span aria-hidden="true">→</span></a>`).join("\n")}
  </div>
</section>

<section id="contacto" class="cta" aria-labelledby="cta-titulo">
  <div class="grid">
    <div class="cta-head">
      <span class="label">${tr("Contacto", "Contact")}</span>
      <h2 class="display" id="cta-titulo">${esc(s.cta)}</h2>
    </div>
    <div class="cta-side">
      <p class="lead">${s === techSupply ? tr("Dinos qué equipo necesitas y para qué.", "Tell us what equipment you need and what it’s for.") : tr("Cuéntanos qué necesitas.", "Tell us what you need.")} ${tr("Te respondemos con una propuesta de siguiente paso.", "We’ll get back to you with a proposed next step.")}</p>
      <a class="btn btn-inv" href="${P("/contacto/")}">${s === techSupply ? tr("Pedir cotización", "Request a quote") : tr("Cuéntanos tu proyecto", "Tell us about your project")}</a>
      ${contactoDirecto()}
    </div>
  </div>
</section>
</main>

${footer()}
</body>
</html>
`;
};

const escribirServicios = () => { for (const s of todos) {
	const out = join(root, "public", ...urlDe(s).split("/").filter(Boolean), "index.html");
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, page(s).replaceAll("CSSV", (readFileSync(join(root, "index.html"), "utf8").match(/site\.css\?v=(\d+)/) ?? [, "1"])[1]));
	console.log(urlDe(s));
} };

const bannerCaso = (k, enlace) => {
	const b = k.banner;
	const inner = b.captura
		? `<img class="caso-banner-foto caso-banner-captura" src="${b.captura}" width="2880" height="1626" alt="${esc(b.alt ?? k.nombre)}"${enlace ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`
		: b.foto
		? `<img class="caso-banner-foto" src="${b.foto}" width="1878" height="786" alt=""${enlace ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>
  <img class="caso-banner-logo" src="${b.logo}" width="${b.w}" height="${b.h}" alt="${esc(k.nombre)}">`
		: `<img class="caso-banner-logo caso-banner-centro" src="${b.logo}" width="${b.w}" height="${b.h}" alt="${esc(k.nombre)}" style="width:${enlace ? (b.anchoCard ?? "44%") : b.ancho}">`;
	const cls = `caso-banner${b.foto ? "" : b.captura ? " caso-banner-cap" : " caso-banner-liso"}`;
	const style = b.fondo ? ` style="background:${b.fondo}"` : "";
	return enlace
		? `<a class="shot ${cls}"${style} href="${urlCaso(k)}">${inner}</a>`
		: `<figure class="${cls}"${style}>\n  ${inner}\n</figure>`;
};

const redSection = (k) => {
	const r = k.red;
	const nodo = ([tipo, modelo, extra], cls = "") => `<div class="red-nodo ${cls}"><span class="label">${esc(tipo)}</span><span class="h3s">${esc(modelo)}</span>${extra ? `<span class="tag">${esc(extra)}</span>` : ""}</div>`;
	return `
<section class="section" aria-labelledby="red-titulo">
  <div class="section-head"><h2 class="h2" id="red-titulo">${esc(r.titulo)}</h2></div>
  <figure class="red" role="group" aria-label="Diagrama: internet, gateway, switch PoE y tres puntos de acceso para auditorio, Kids y lobby">
    <div class="red-nodo red-nube"><span class="h3s">${esc(r.internet[0])}</span><span class="tag">${esc(r.internet[1])}</span></div>
    <div class="red-linea" aria-hidden="true"></div>
    ${nodo(r.gateway, "red-clave")}
    <div class="red-linea" aria-hidden="true"></div>
    ${nodo(r.switch)}
    <div class="red-linea" aria-hidden="true"></div>
    <div class="red-ramas" style="--n:${r.aps.length}">
${r.aps.map(([tipo, modelo, zona, uso]) => `      <div class="red-rama">${nodo([tipo, modelo, "PoE"])}<div class="red-zona"><span class="h3s">${esc(zona)}</span><span class="tag grey">${esc(uso)}</span></div></div>`).join("\n")}
    </div>
    <figcaption class="red-nota lead">${esc(r.nota)}</figcaption>
  </figure>
</section>`;
};

const diagramasSection = (k) => `
<section class="section" aria-labelledby="como-titulo">
  <div class="section-head"><h2 class="h2" id="como-titulo">${tr("Cómo lo hacemos y por qué", "How we do it, and why")}</h2></div>
${k.diagramas.map((d) => `  <div class="caso-diagrama">
    <div class="split grid">
      <div class="split-head"><h3 class="h3">${esc(d.nombre)}</h3></div>
      <div class="split-body caso-texto"><p class="lead">${esc(d.porque)}</p></div>
    </div>
    ${diagrama(d)}
  </div>`).join("\n")}
</section>`;

const identidadSection = (k) => {
	const id = k.identidad;
	return `
<section class="section" aria-labelledby="sistema-titulo">
  <div class="section-head"><h2 class="h2" id="sistema-titulo">${tr("El sistema", "The system")}</h2></div>
  <div class="id-versiones">
${id.versiones.map(([titulo, uso, src, w, h, fondo]) => `    <figure class="id-version">
      <div class="id-lamina" style="background:${fondo}"><img src="${src}" width="${w}" height="${h}" alt="${esc(k.nombre)}: ${esc(titulo.toLowerCase())}" loading="lazy" decoding="async"></div>
      <figcaption><span class="h3s">${esc(titulo)}</span><span>${esc(uso)}</span></figcaption>
    </figure>`).join("\n")}
  </div>
</section>

<section class="section" aria-labelledby="color-titulo">
  <div class="section-head"><h2 class="h2" id="color-titulo">Color</h2></div>
  <div class="id-colores">
${id.colores.map(([n, hex, uso, tinta]) => `    <div class="id-color" style="background:${hex};color:${tinta}">
      <span class="h3s">${esc(n)}</span>
      <span class="label">${hex}</span>
      <span>${esc(uso)}</span>
    </div>`).join("\n")}
  </div>
</section>

<section class="section" aria-label="${tr("Versiones de color", "Color versions")}">
  <div class="id-aplicaciones">
${id.aplicaciones.map(([src, fondo, alt, ancho]) => `    <div class="id-aplicacion" style="background:${fondo}"><img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async" style="width:${ancho}"></div>`).join("\n")}
  </div>
</section>

<section class="section" aria-labelledby="cuidados-titulo">
  <div class="split grid">
    <div class="split-head"><h2 class="h2" id="cuidados-titulo">${tr("Guía de uso", "Usage guide")}</h2></div>
    <div class="split-body caso-texto">
      <p class="lead">${esc(id.guia)}</p>
      <ul class="audience">
${id.cuidados.map((c) => `        <li>${esc(c)}</li>`).join("\n")}
      </ul>
    </div>
  </div>
</section>`;
};

const casoPage = (k) => `<!doctype html>
<html lang="${LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(k.nombre)} · ${tr("Caso", "Case study")} · ISNOM</title>
<meta name="description" content="${esc(k.descripcion)}">
<meta name="robots" content="${ROBOTS}">
${alternos(`/proyectos/${k.slug}/`)}
${metaOG({ tipo: "article", url: urlCaso(k), titulo: `${k.nombre} · ${tr("Caso", "Case study")} · ISNOM`, desc: k.lead, img: k.og[0], alt: k.og[1] })}
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg?v=1" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1"><meta name="theme-color" content="#6b7339">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Karla:wght@400;700&display=swap">
<link rel="stylesheet" href="/css/site.css?v=CSSV">
${ld({
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "CreativeWork",
			"@id": abs(urlCaso(k)) + "#caso",
			name: `${k.nombre} · ${k.tipo}`,
			headline: k.titulo,
			description: k.descripcion,
			url: abs(urlCaso(k)),
			image: abs(k.og[0]),
			inLanguage: tr("es-MX", "en"),
			dateCreated: "2026",
			creator: { "@id": ORG_ID, "@type": "Organization", name: MARCA.nombre },
			about: { "@type": "Organization", name: k.ficha[0][1], ...(k.sitio ? { url: k.sitio } : {}), logo: abs(k.logo) },
			...(k.sitio ? { workExample: { "@type": "WebSite", name: k.nombre, url: k.sitio, inLanguage: ["es-MX", "en"] } } : {}),
		},
		{
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: tr("Inicio", "Home"), item: abs(P("/")) },
				{ "@type": "ListItem", position: 2, name: tr("Proyectos", "Projects"), item: abs(P("/#proyectos")) },
				{ "@type": "ListItem", position: 3, name: k.nombre, item: abs(urlCaso(k)) },
			],
		},
	],
})}
</head>
<body>
${header(true, `/proyectos/${k.slug}/`)}

<main id="contenido">
<nav class="crumbs label" aria-label="${tr("Ruta", "Breadcrumb")}">
  <ol>
    <li><a href="${P("/")}">${tr("Inicio", "Home")}</a></li>
    <li><a href="${P("/#proyectos")}">${tr("Proyectos", "Projects")}</a></li>
    <li><span aria-current="page">${esc(k.nombre)}</span></li>
  </ol>
</nav>

<section class="svc-hero grid">
  <div class="svc-hero-title">
    <img class="caso-logo${k.logoWH && k.logoWH[0] / k.logoWH[1] < 2 ? " caso-logo-alto" : ""}" src="${k.logo}" alt="${esc(k.nombre)}" width="${(k.logoWH ?? [1414, 301])[0]}" height="${(k.logoWH ?? [1414, 301])[1]}">
    <span class="label">${tr("Caso", "Case study")} / ${esc(k.tipo)}</span>
    <h1 class="display">${esc(k.titulo)}</h1>
  </div>
  <div class="svc-hero-side">
    <p class="lead">${esc(k.lead)}</p>
${k.sitio ? `    <div class="actions">
      <a class="btn btn-fill" href="${k.sitio}" target="_blank" rel="noopener">${tr("Visitar el sitio", "Visit the site")} →</a>
    </div>` : `    <p class="tag">${esc(k.tags ?? "")}</p>`}
  </div>
</section>

${bannerCaso(k, false)}

<section class="section" aria-label="${tr("Ficha del proyecto", "Project details")}">
  <dl class="caso-ficha">
${k.ficha.map(([t, v]) => `    <div><dt class="label">${esc(t)}</dt><dd>${Array.isArray(v) ? `<a href="${P(v[1])}">${esc(v[0])}</a>` : esc(v)}</dd></div>`).join("\n")}
${k.sitio ? `    <div><dt class="label">${tr("Sitio", "Website")}</dt><dd><a href="${k.sitio}" target="_blank" rel="noopener">${esc(k.sitio.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a></dd></div>` : ""}
  </dl>
</section>

<section class="section" aria-labelledby="reto-titulo">
  <div class="split grid">
    <div class="split-head"><h2 class="h2" id="reto-titulo">${tr("El reto", "The challenge")}</h2></div>
    <div class="split-body caso-texto">
${k.reto.map((p) => `      <p class="lead">${esc(p)}</p>`).join("\n")}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="solucion-titulo">
  <div class="split grid">
    <div class="split-head"><h2 class="h2" id="solucion-titulo">${tr("Lo que hicimos", "What we did")}</h2></div>
    <div class="split-body caso-texto">
${k.solucion.map((p) => `      <p class="lead">${esc(p)}</p>`).join("\n")}
    </div>
  </div>
</section>

${k.diagramas ? diagramasSection(k) : ""}
${k.largo ? `<section class="section caso-largo" aria-label="${tr("Página de inicio completa", "Full home page")}">
  <h2 class="sr-only">${tr("Página de inicio", "Home page")}</h2>
  <figure><img src="${k.largo[0]}" width="${k.largo[1]}" height="${k.largo[2]}" alt="${esc(k.largo[3])}" loading="lazy" decoding="async"></figure>
  <figure class="caso-movil"><img src="${k.movil[0]}" width="${k.movil[1]}" height="${k.movil[2]}" alt="${esc(k.movil[3])}" loading="lazy" decoding="async"><figcaption class="tag grey">${tr("También pensado para el teléfono, donde cotizan muchos compradores.", "Designed for phones too, where many buyers request quotes.")}</figcaption></figure>
</section>` : ""}
${k.identidad ? identidadSection(k) : ""}
${k.red ? redSection(k) : ""}

<section class="section" aria-labelledby="incluye-titulo">
  <div class="section-head"><h2 class="h2" id="incluye-titulo">${tr("Qué construimos", "What we built")}</h2></div>
  <div class="includes" style="padding-top:48px">
${k.incluye.map(([t, d], i) => `    <article class="include">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h3 class="h3s">${esc(t)}</h3>
      <p>${esc(d)}</p>
    </article>`).join("\n")}
  </div>
</section>

<section class="section" aria-label="${tr("El proyecto en cifras", "The project in numbers")}">
  <div class="caso-cifras">
${k.cifras.map(([n, t]) => `    <div><span class="display">${esc(n)}</span><span class="label">${esc(t)}</span></div>`).join("\n")}
  </div>
</section>

${k.galeria ? `<section class="section" aria-labelledby="galeria-titulo">
  <div class="section-head"><h2 class="h2" id="galeria-titulo">${tr("Más pantallas", "More screens")}</h2></div>
  <div class="caso-galeria">
${k.galeria.map(([src, w, h, alt]) => `    <figure><img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"><figcaption class="tag grey">${esc(alt.replace(/ de MIRSA Autopartes.*$/, "").replace(/ del sitio.*$/, ""))}</figcaption></figure>`).join("\n")}
  </div>
</section>` : ""}

<section id="contacto" class="cta" aria-labelledby="cta-titulo">
  <div class="grid">
    <div class="cta-head">
      <span class="label">${tr("Contacto", "Contact")}</span>
      <h2 class="display" id="cta-titulo">${tr("¿Tu empresa también merece hacer ruido?", "Is your company ready to make some noise too?")}</h2>
    </div>
    <div class="cta-side">
      <p class="lead">${tr("Cuéntanos qué hace tu empresa y a quién le vende. Te respondemos con una propuesta de siguiente paso.", "Tell us what your company does and who it sells to. We’ll get back to you with a proposed next step.")}</p>
      <a class="btn btn-inv" href="${P("/contacto/")}">${tr("Cuéntanos tu proyecto", "Tell us about your project")}</a>
      ${contactoDirecto()}
    </div>
  </div>
</section>
</main>

${footer()}
</body>
</html>
`;

const escribirCasos = () => { for (const k of casos) {
	const out = join(root, "public", ...urlCaso(k).split("/").filter(Boolean), "index.html");
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, casoPage(k).replace("CSSV", (readFileSync(join(root, "index.html"), "utf8").match(/site\.css\?v=(\d+)/) ?? [, "1"])[1]));
	console.log(urlCaso(k));
} };

// Contacto
const contactoPage = () => `<!doctype html>
<html lang="${LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tr("Contacto", "Contact")} · ISNOM</title>
<meta name="description" content="${tr("Cuéntanos tu proyecto. Escríbenos por el formulario, por correo o por WhatsApp y te respondemos con una propuesta de siguiente paso. ISNOM, Ciudad de México.", "Tell us about your project. Write to us through the form, by email or on WhatsApp and we’ll get back to you with a proposed next step. ISNOM, Mexico City.")}">
<meta name="robots" content="${ROBOTS}">
${alternos("/contacto/")}
${metaOG({ url: P("/contacto/"), titulo: `${tr("Contacto", "Contact")} · ISNOM`, desc: tr("Cuéntanos tu proyecto y te respondemos con una propuesta de siguiente paso.", "Tell us about your project and we’ll get back to you with a proposed next step."), img: "/img/og/contacto.jpg", alt: tr("¿Tienes una idea que aún no tiene forma? Contacto · ISNOM", "Got an idea that hasn’t taken shape yet? Contact · ISNOM") })}
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg?v=1" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1"><meta name="theme-color" content="#6b7339">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Karla:wght@400;700&display=swap">
<link rel="stylesheet" href="/css/site.css?v=CSSV">
${ld({
	"@context": "https://schema.org",
	"@type": "ContactPage",
	name: `${tr("Contacto", "Contact")} · ISNOM`,
	url: abs(P("/contacto/")),
	inLanguage: tr("es-MX", "en"),
	about: { "@id": ORG_ID, "@type": "Organization", name: MARCA.nombre, address: { "@type": "PostalAddress", addressLocality: tr("Ciudad de México", "Mexico City"), addressCountry: "MX" } },
})}
</head>
<body>
${header(true, "/contacto/")}

<main id="contenido">
<nav class="crumbs label" aria-label="${tr("Ruta", "Breadcrumb")}">
  <ol>
    <li><a href="${P("/")}">${tr("Inicio", "Home")}</a></li>
    <li><span aria-current="page">${tr("Contacto", "Contact")}</span></li>
  </ol>
</nav>

<section class="svc-hero grid">
  <div class="svc-hero-title">
    <span class="label">${tr("Contacto", "Contact")}</span>
    <h1 class="display">${tr("Cuéntanos tu proyecto.", "Tell us about your project.")}</h1>
  </div>
  <div class="svc-hero-side">
    <p class="lead">${tr("Una idea, un problema por resolver o algo que todavía no tiene nombre. Escríbenos y te respondemos con una propuesta de siguiente paso.", "An idea, a problem to solve or something that doesn’t have a name yet. Write to us and we’ll get back to you with a proposed next step.")}</p>
  </div>
</section>

<section class="section contacto grid" aria-label="${tr("Formulario y datos de contacto", "Contact form and details")}">
  <div class="contacto-form">
    <form id="form-contacto" action="/api/contacto" method="post" novalidate data-lang="${LANG}">
      <input type="hidden" name="idioma" value="${LANG}">
      <div class="campo-doble">
        <label class="campo"><span class="label">${tr("Nombre", "Name")}</span><input name="nombre" type="text" autocomplete="name" required minlength="2" maxlength="120"></label>
        <label class="campo"><span class="label">${tr("Correo", "Email")}</span><input name="correo" type="email" autocomplete="email" required maxlength="200"></label>
      </div>
      <div class="campo-doble">
        <label class="campo"><span class="label">${tr("Empresa u organización", "Company or organization")} <span class="grey">(${tr("opcional", "optional")})</span></span><input name="empresa" type="text" autocomplete="organization" maxlength="160"></label>
        <label class="campo"><span class="label">${tr("¿En qué te ayudamos?", "How can we help?")}</span>
          <select name="servicio">
            <option value="">${tr("Elige una opción", "Choose an option")}</option>
${grupos.map((g) => `            <optgroup label="${esc(g.nombre)}">${todos.filter((x) => x.grupo === g.id).map((x) => `<option>${esc(x.nombre)}</option>`).join("")}</optgroup>`).join("\n")}
            <option>${tr("Otro / todavía no lo sé", "Other / not sure yet")}</option>
          </select>
        </label>
      </div>
      <label class="campo"><span class="label">${tr("Mensaje", "Message")}</span><textarea name="mensaje" rows="7" required minlength="10" maxlength="5000" placeholder="${tr("Cuéntanos qué quieres construir, para cuándo y cualquier detalle que nos ayude.", "Tell us what you want to build, when you need it and any detail that helps.")}"></textarea></label>
      <div class="trampa" aria-hidden="true"><label>${tr("No llenes este campo", "Leave this field empty")} <input name="sitio_web" type="text" tabindex="-1" autocomplete="off"></label></div>
      <div class="form-pie">
        <button class="btn btn-fill" type="submit">${tr("Enviar mensaje", "Send message")}</button>
        <p class="tag grey">${tr("Solo usamos tus datos para responderte.", "We only use your details to reply to you.")}</p>
      </div>
    </form>
    <p id="form-estado" class="form-estado" role="status" aria-live="polite"></p>
    <noscript><p class="form-estado error">${tr("Para enviar el formulario activa JavaScript, o escríbenos a hola [arroba] isnom.org.", "Turn on JavaScript to send the form, or email us at hola [at] isnom.org.")}</p></noscript>
  </div>
  <aside class="contacto-datos" aria-label="${tr("Datos de contacto", "Contact details")}">
    <div><span class="label">${tr("Correo", "Email")}</span><a class="h3s js-mail" data-u="hola" data-d="isnom.org" href="#">hola [${tr("arroba", "at")}] isnom.org</a><a class="js-mail" data-u="jefte" data-d="isnom.org" href="#">jefte [${tr("arroba", "at")}] isnom.org</a></div>
    <div><span class="label">${tr("Teléfono y WhatsApp", "Phone and WhatsApp")}</span><a class="h3s js-tel" data-n="722782456525" href="#">+52 56 [${tr("número protegido", "protected number")}]</a><a class="js-wa" data-n="722782456525" href="#">${tr("Escríbenos por WhatsApp", "Message us on WhatsApp")} →</a></div>
    <div><span class="label">${tr("Estudio", "Studio")}</span><span>And. 28 del Temoluco, ${tr("Ciudad de México", "Mexico City")}</span></div>
    <div><span class="label">${tr("Redes", "Social")}</span><a href="https://www.instagram.com/isnommedia/" target="_blank" rel="noopener">Instagram · @isnommedia</a></div>
  </aside>
</section>

<section class="cta" aria-labelledby="cta-titulo">
  <div class="grid">
    <div class="cta-head">
      <span class="label">${tr("Mientras tanto", "Meanwhile")}</span>
      <h2 class="display" id="cta-titulo">${tr("Mira cómo hacemos ruido.", "See how we make noise.")}</h2>
    </div>
    <div class="cta-side">
      <p class="lead">${tr("Mientras te respondemos, revisa nuestros casos reales y los servicios con los que le damos forma a las ideas.", "While we get back to you, take a look at our case studies and the services we use to give ideas their shape.")}</p>
      <div class="actions">
        <a class="btn btn-inv" href="${P("/#proyectos")}">${tr("Ver casos reales", "See case studies")}</a>
        <a class="btn btn-inv-line" href="${P("/#servicios")}">${tr("Ver servicios", "See services")}</a>
      </div>
    </div>
  </div>
</section>
</main>

${footer()}
</body>
</html>
`;
const escribirContacto = () => {
	const out = join(root, "public", ...P("/contacto/").split("/").filter(Boolean), "index.html");
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, contactoPage().replaceAll("CSSV", (readFileSync(join(root, "index.html"), "utf8").match(/site\.css\?v=(\d+)/) ?? [, "1"])[1]));
	console.log(P("/contacto/"));
};

// Páginas legales: /privacy/, /terms/, /tyc/ (mismas rutas que en isnom.org; solo se enlazan en el pie
// y, la de venta, desde Tech Supply)
const enlazar = (t) => esc(t)
	.replace(/https:\/\/[a-z.]+\.org\/?/g, (u) => `<a href="${u}">${u.replace(/\/$/, "")}</a>`)
	.replace(/\(\/privacy\/\)/, () => `(<a href="${P("/privacy/")}">${tr("ver política", "see policy")}</a>)`);
const legalPage = (d) => {
	const rutaEs = `/${d.slug}/`;
	const url = P(rutaEs);
	const otros = legales.filter((o) => o !== d);
	return `<!doctype html>
<html lang="${LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.titulo)} · ISNOM</title>
<meta name="description" content="${esc(d.descripcion)}">
<meta name="robots" content="${ROBOTS}">
${alternos(rutaEs)}
${metaOG({ url, titulo: `${d.titulo} · ISNOM`, desc: d.lead, img: `/img/og/${d.slug}.jpg`, alt: `${d.titulo} · ISNOM` })}
<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg?v=1" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=1"><meta name="theme-color" content="#6b7339">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Karla:wght@400;700&display=swap">
<link rel="stylesheet" href="/css/site.css?v=CSSV">
${ld({
	"@context": "https://schema.org",
	"@graph": [
		{ "@type": "WebPage", "@id": abs(url) + "#pagina", name: d.titulo, description: d.descripcion, url: abs(url), inLanguage: tr("es-MX", "en"), publisher: { "@id": ORG_ID, "@type": "Organization", name: MARCA.nombre } },
		{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: tr("Inicio", "Home"), item: abs(P("/")) }, { "@type": "ListItem", position: 2, name: d.titulo, item: abs(url) }] },
	],
})}
</head>
<body>
${header(false, rutaEs)}

<main id="contenido">
<nav class="crumbs label" aria-label="${tr("Ruta", "Breadcrumb")}">
  <ol>
    <li><a href="${P("/")}">${tr("Inicio", "Home")}</a></li>
    <li><span aria-current="page">${esc(d.corto)}</span></li>
  </ol>
</nav>

<section class="svc-hero grid">
  <div class="svc-hero-title">
    <span class="label">Legal · ${esc(d.titulo)}</span>
    <h1 class="display">${esc(d.h1)}</h1>
  </div>
  <div class="svc-hero-side">
    <p class="lead">${esc(d.lead)}</p>
    ${d.actualizado ? `<p class="tag grey">${tr("Última actualización", "Last updated")}: ${esc(d.actualizado)}</p>` : `<p class="tag grey">Grupo ISNOM</p>`}
  </div>
</section>

<section class="section" aria-labelledby="corto-titulo">
  <div class="section-head"><h2 class="h2" id="corto-titulo">${tr("En corto", "In short")}</h2></div>
  <ul class="legal-resumen">
${d.resumen.map(([t, x], i) => `    <li${i % 2 ? ' class="alt"' : ""}><span class="label">${String(i + 1).padStart(2, "0")}</span><span class="legal-resumen-t">${esc(t)}</span><span>${esc(x)}</span></li>`).join("\n")}
  </ul>
  <p class="tag grey legal-nota">${tr("Este resumen es una guía rápida; lo que aplica es el texto completo de abajo.", "This summary is a quick guide; the full text below is what applies.")}</p>
</section>

<section class="section" aria-labelledby="diag-titulo">
  <div class="section-head"><h2 class="h2" id="diag-titulo">${tr("Cómo funciona", "How it works")}</h2></div>
${d.diagramas.map((x) => `  <div class="caso-diagrama">${diagrama(x)}</div>`).join("\n")}
</section>

<section class="section legal grid" aria-labelledby="texto-titulo">
  <aside class="legal-indice">
    <h2 class="label" id="texto-titulo">${tr("Contenido", "Contents")}</h2>
    <ol>
${d.secciones.map((x, i) => `      <li><a href="#s${i + 1}">${esc(x.t)}</a></li>`).join("\n")}
      <li><a href="#contacto-legal">${tr("Contacto", "Contact")}</a></li>
    </ol>
  </aside>
  <article class="legal-texto">
${d.intro.map((p) => `    <p class="lead">${enlazar(p)}</p>`).join("\n")}
${d.secciones.map((x, i) => `    <section id="s${i + 1}">
      <h3 class="h3s"><span class="legal-num">${i + 1}.</span> ${esc(x.t)}</h3>
${x.b.map((b) => Array.isArray(b) ? `      <ul>${b.map((li) => `<li>${enlazar(li)}</li>`).join("")}</ul>` : `      <p>${enlazar(b)}</p>`).join("\n")}
    </section>`).join("\n")}
    <section id="contacto-legal" class="legal-contacto">
      <h3 class="h3s"><span class="legal-num">${d.secciones.length + 1}.</span> ${tr("Contacto", "Contact")}</h3>
      <p>${esc(d.contacto)}</p>
      <p><strong>${d.slug === "tyc" ? tr("Grupo ISNOM · Relaciones Comerciales", "Grupo ISNOM · Business Relations") : "ISNOM Studios · Shalah · Polaris"}</strong><br>
      ${tr("Correo", "Email")}: <a class="js-mail" data-u="${d.slug === "tyc" ? "hola" : "jefte"}" data-d="isnom.org" href="${P("/contacto/")}">${d.slug === "tyc" ? "hola" : "jefte"} [${tr("arroba", "at")}] isnom.org</a><br>
      ${tr("Sitio web", "Website")}: <a href="https://isnom.org">https://isnom.org</a>${d.slug === "tyc" ? `<br>${tr("Formulario", "Form")}: <a href="${P("/contacto/")}">isnom.org${P("/contacto/").replace(/\/$/, "")}</a>` : `<br>Shalah: <a href="https://send.isnom.org">https://send.isnom.org</a><br>Polaris: <a href="https://polaris.isnom.dev">https://polaris.isnom.dev</a>`}</p>
    </section>
  </article>
</section>

<section class="section" aria-label="${tr("Otros documentos legales", "Other legal documents")}">
  <div class="others">
${otros.map((o) => `    <a href="${P(`/${o.slug}/`)}"><span>${esc(o.titulo)}</span><span aria-hidden="true">→</span></a>`).join("\n")}
  </div>
</section>
</main>

${footer()}
</body>
</html>
`;
};
const escribirLegales = () => { for (const d of legales) {
	const out = join(root, "public", ...P(`/${d.slug}/`).split("/").filter(Boolean), "index.html");
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, legalPage(d).replaceAll("CSSV", (readFileSync(join(root, "index.html"), "utf8").match(/site\.css\?v=(\d+)/) ?? [, "1"])[1]));
	console.log(P(`/${d.slug}/`));
} };

// Portada: tarjetas de casos en una fila (imagen, tipo y nombre; el detalle está en cada caso)
const tarjetasCasos = () => casos.map((k) => `    <article class="case">
      ${bannerCaso(k, true)}
      <div class="case-meta label"><span>${esc(k.tipo)}</span><span class="grey">${esc(k.nombre)}</span></div>
      <h3 class="h3">${esc(k.nombre)}</h3>
    </article>`).join("\n");

const versionCss = () => (readFileSync(join(root, "index.html"), "utf8").match(/site\.css\?v=(\d+)/) ?? [, "1"])[1];
const descripcionMarca = () => tr(MARCA.descripcion, "A creative technology and design lab in Mexico. We build platforms, systems and digital products, and create brands, content and live production.");

// Portada: metadatos y datos estructurados
const seoPortada = () => `<meta name="robots" content="${ROBOTS}">
${alternos("/")}
${metaOG({ url: P("/"), titulo: tr("ISNOM · Laboratorio creativo", "ISNOM · Creative lab"), desc: tr("Le damos forma a lo que todavía no existe. De la idea al producto en producción.", "We give shape to what doesn’t exist yet. From idea to product in production."), img: "/img/og/inicio.jpg", alt: tr("ISNOM · Laboratorio creativo. Sueña, crea, inspira.", "ISNOM · Creative lab. Dream, create, inspire.") })}
${ld({
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "Organization",
			"@id": ORG_ID,
			name: MARCA.nombre,
			legalName: MARCA.nombreLegal,
			alternateName: MARCA.nombreLegal,
			url: abs("/"),
			logo: abs(MARCA.logo),
			image: abs("/img/og/inicio.jpg"),
			slogan: tr(MARCA.eslogan, "Be yourself"),
			description: descripcionMarca(),
			address: { "@type": "PostalAddress", addressCountry: MARCA.pais },
			areaServed: { "@type": "Country", name: tr("México", "Mexico") },
			knowsAbout: servicios.map((s) => s.nombre).concat(["Tech Supply"]),
			hasOfferCatalog: {
				"@type": "OfferCatalog",
				name: tr("Servicios de ISNOM", "ISNOM services"),
				itemListElement: grupos.map((g) => ({
					"@type": "OfferCatalog",
					name: g.nombre,
					itemListElement: todos.filter((s) => s.grupo === g.id).map((s) => ({ "@type": "Offer", itemOffered: { "@id": abs(urlDe(s)) + "#servicio", "@type": "Service", name: s.nombre, url: abs(urlDe(s)) } })),
				})),
			},
		},
		{
			"@type": "WebSite",
			"@id": SITIO + "/#sitio",
			url: abs("/"),
			name: MARCA.nombre,
			description: descripcionMarca(),
			inLanguage: ["es-MX", "en"],
			publisher: { "@id": ORG_ID },
		},
	],
})}`;

// Portada: el español se edita en index.html; el inglés en scripts/plantillas/en.html y se publica en
// /en/. Aquí se rellenan los marcadores (servicios, casos, pie, SEO y selector de idioma).
const escribirPortada = () => {
	const plantilla = LANG === "en" ? join(root, "scripts", "plantillas", "en.html") : join(root, "index.html");
	const destino = LANG === "en" ? join(root, "public", "en", "index.html") : plantilla;
	let html = readFileSync(plantilla, "utf8");
	const swap = (name, content) => {
		const re = new RegExp(`<!-- ${name}:inicio -->[\\s\\S]*?<!-- ${name}:fin -->`);
		if (!re.test(html)) throw new Error(`Falta el marcador ${name} en ${plantilla}`);
		html = html.replace(re, `<!-- ${name}:inicio -->\n${content}\n<!-- ${name}:fin -->`);
	};
	swap("seo", seoPortada());
	swap("idioma", selector("/"));
	swap("servicios", listaPortada());
	swap("casos", tarjetasCasos());
	swap("pie", footerHtml());
	const n = String(servicios.length - 1).padStart(2, "0");
	html = html.replace(/\d+ servicios \+ soporte y equipo/, `${n} servicios + soporte y equipo`).replace(/\d+ services \+ support and equipment/, `${n} services + support and equipment`);
	if (LANG === "en") html = html.replace(/site\.css\?v=\d+/, `site.css?v=${versionCss()}`);
	mkdirSync(dirname(destino), { recursive: true });
	writeFileSync(destino, html);
	console.log(LANG === "en" ? "/en/ (public/en/index.html)" : "index.html");
};

// 404: misma versión de estilos que la portada; la de inglés la sirve el Worker para rutas /en/
const escribir404 = () => {
	const p404 = join(root, "public", "404.html");
	const es = readFileSync(p404, "utf8").replace(/site\.css\?v=\d+/, `site.css?v=${versionCss()}`);
	if (LANG === "es") return writeFileSync(p404, es);
	const en = es
		.replace('<html lang="es">', '<html lang="en">')
		.replace("<title>Página no encontrada · ISNOM</title>", "<title>Page not found · ISNOM</title>")
		.replace('href="/" aria-label="ISNOM, ir al inicio"', 'href="/en/" aria-label="ISNOM, go to home"')
		.replace("<h1 class=\"display\">Esta página no hace ruido.</h1>", "<h1 class=\"display\">This page isn’t making any noise.</h1>")
		.replace(/<p class="lead"([^>]*)>No encontramos[^<]*<\/p>/, "<p class=\"lead\"$1>We couldn’t find what you were looking for. The address may have changed, or the page no longer exists.</p>")
		.replace('<a class="btn btn-fill" href="/">Ir al inicio</a>', '<a class="btn btn-fill" href="/en/">Go to home</a>')
		.replace('<a class="btn btn-line" href="/#servicios">Ver servicios</a>', '<a class="btn btn-line" href="/en/#services">See services</a>');
	if (/Página no encontrada|Ir al inicio|No encontramos/.test(en)) throw new Error("404 en inglés incompleta");
	mkdirSync(join(root, "public", "en"), { recursive: true });
	writeFileSync(join(root, "public", "en", "404.html"), en);
};

// ── Generación: primero español, luego inglés ───────────────────────────────
const ES = { servicios, techSupply, casos, grupos, productos, contenido, legales };
const EN = { ...enServicios, ...enCasos, ...enContenido, ...enLegales };
const usar = (lang) => {
	LANG = lang;
	const d = lang === "en" ? EN : ES;
	({ servicios, techSupply, casos, grupos, productos, contenido, legales } = d);
	todos = [...servicios, techSupply];
};
for (const lang of ["es", "en"]) {
	usar(lang);
	escribirServicios();
	escribirCasos();
	escribirContacto();
	escribirLegales();
	escribirPortada();
	escribir404();
}

// SEO: robots.txt, sitemap.xml, llms.txt, llms-full.txt, miniaturas y encabezados
{
	const pub = (f) => join(root, "public", f);
	const hoy = new Date().toISOString().slice(0, 10);
	usar("es");
	const rutasEs = ["/", ...todos.map(urlDeEs), ...casos.map((k) => `/proyectos/${k.slug}/`), "/contacto/", ...legales.map((d) => `/${d.slug}/`)];

	// Datos para scripts/og.mjs (miniaturas de servicios, portada, contacto y legales; en inglés en img/og/en/)
	const og = (pre) => [
		{ archivo: `${pre}inicio`, etiqueta: tr("Laboratorio creativo", "Creative lab"), titulo: tr("Le damos forma a lo que todavía no existe", "We give shape to what doesn’t exist yet"), lead: tr("Sueña, crea, inspira.", "Dream, create, inspire.") },
		...todos.map((s) => ({ archivo: pre + s.slug, etiqueta: s.num === "+" ? s.nombre : `${s.num} / ${s.nombre}`, titulo: s.titulo, lead: s.lead, imagen: s.imagen?.[0] })),
		{ archivo: `${pre}contacto`, etiqueta: tr("Contacto", "Contact"), titulo: tr("¿Tienes una idea que aún no tiene forma?", "Got an idea that hasn’t taken shape yet?"), lead: tr("Cuéntanos tu proyecto y te respondemos con una propuesta de siguiente paso.", "Tell us about your project and we’ll get back to you with a proposed next step.") },
		...legales.map((d) => ({ archivo: pre + d.slug, etiqueta: `Legal · ${d.corto}`, titulo: d.h1, lead: d.titulo })),
	];
	ogPaginas.push(...og(""));
	usar("en");
	ogPaginas.push(...og("en/").map((p) => ({ ...p, lang: "en" })));
	usar("es");
	writeFileSync(join(root, "scripts", "og-paginas.json"), JSON.stringify(ogPaginas, null, "\t") + "\n");

	// robots.txt (en modo oculto solo entran los bots que arman la vista previa al compartir;
	// no indexan nada, solo leen título, descripción e imagen)
	writeFileSync(pub("robots.txt"), OCULTO
		? `# Sitio en preparación: no indexar hasta el lanzamiento en ${SITIO}\n# Vistas previas al compartir enlaces\nUser-agent: facebookexternalhit\nUser-agent: Facebot\nUser-agent: Twitterbot\nUser-agent: LinkedInBot\nUser-agent: WhatsApp\nUser-agent: TelegramBot\nUser-agent: Slackbot-LinkExpanding\nUser-agent: Discordbot\nAllow: /\n\nUser-agent: *\nDisallow: /\n`
		: `# ${MARCA.nombre} · ${SITIO}\n# Buscadores y asistentes de IA son bienvenidos.\nUser-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`);

	// sitemap.xml: cada página en los dos idiomas, con sus versiones alternas
	const alt = (u) => `<xhtml:link rel="alternate" hreflang="es-MX" href="${abs(u)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(aEn(u))}"/><xhtml:link rel="alternate" hreflang="x-default" href="${abs(u)}"/>`;
	writeFileSync(pub("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${rutasEs.flatMap((u) => [u, aEn(u)].map((loc) => `  <url><loc>${abs(loc)}</loc>${alt(u)}<lastmod>${hoy}</lastmod><changefreq>monthly</changefreq><priority>${u === "/" ? "1.0" : "0.8"}</priority></url>`)).join("\n")}
</urlset>
`);

	// llms.txt (resumen para asistentes de IA, formato llmstxt.org)
	const linea = (s) => `- [${s.nombre}](${abs(urlDe(s))}): ${s.descripcion}`;
	writeFileSync(pub("llms.txt"), `# ${MARCA.nombre}

> ${MARCA.descripcion} Lema: «${MARCA.lema}» Eslogan: «${MARCA.eslogan}».

${MARCA.nombreLegal} es un estudio en México que reúne en un solo equipo tecnología, diseño y producción. Trabaja con empresas, marcas, artistas, músicos, iglesias y organizadores de eventos.

${grupos.map((g) => `## ${g.nombre}\n\n${todos.filter((s) => s.grupo === g.id).map(linea).join("\n")}`).join("\n\n")}

## Proyectos

${casos.map((k) => `- [${k.nombre}](${abs(urlCaso(k))}): ${k.descripcion}`).join("\n")}

## Más información

- [Detalle completo de servicios y preguntas frecuentes](${abs("/llms-full.txt")})
- [Inicio](${abs("/")})
- [English version](${abs("/en/")})
`);

	// llms-full.txt (todo el contenido de servicios en texto plano)
	const bloque = (s) => {
		const c = contenido[s.slug] ?? {};
		return [`## ${s.nombre}`, ``, `URL: ${abs(urlDe(s))}`, ``, s.lead, ``,
			...(c.intro ?? []).flatMap((p) => [p, ""]),
			...(s.incluye ? ["### Qué incluye", "", ...s.incluye.map(([n, d]) => `- ${n}: ${d}`), ""] : []),
			...(s.para ? ["### Para quién es", "", ...s.para.map((p) => `- ${p}`), ""] : []),
			...(c.diagrama?.pasos ? ["### Cómo funciona", "", ...c.diagrama.pasos.map(([k, t, it]) => `- ${t}: ${it.join(", ")}`), ""] : []),
			...(c.diagrama?.nodos ? ["### Cómo funciona", "", ...c.diagrama.nodos.map(([t, x]) => `- ${t}: ${x}`), ""] : []),
			...(c.faq ? ["### Preguntas frecuentes", "", ...c.faq.flatMap(([q, a]) => [`**${q}**`, a, ""])] : []),
		].join("\n");
	};
	writeFileSync(pub("llms-full.txt"), `# ${MARCA.nombre} · servicios en detalle\n\n> ${MARCA.descripcion}\n\nProceso de trabajo: Sueña (entender la idea y el contexto), Crea (diseñar y construir por etapas, con entregas que se pueden probar), Inspira (lanzar, acompañar y seguir mejorando).\n\n${todos.map(bloque).join("\n\n")}\n`);

	// _headers: refuerza el modo oculto en todas las respuestas
	writeFileSync(pub("_headers"), OCULTO
		? `/*\n  X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex\n`
		: `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);

	console.log(`SEO: ${OCULTO ? "OCULTO (no indexable)" : "PÚBLICO"} · ${rutasEs.length * 2} URLs`);
}
