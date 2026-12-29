/* Dekalo — panel del taller (admin de Shopify).
 * Página estática: usa App Bridge + "Direct API access", así que no necesita servidor.
 * El archivo de impresión de 300 DPI se genera en la computadora del taller.
 */
const API = "shopify:admin/api/graphql.json";
const TAG = "dekalo";
const BLOCK = "gang-sheet-builder";
// Handle del listado en la App Store (lo da Shopify al crear el listado). Si cambia, actualízalo aquí.
const APP_HANDLE = "dekalo";
// Planes sin comisión: Básico (clave "free"), Pro y Master. Todos con 14 días gratis en Shopify App Pricing.
const RATES = { free: 0, pro: 0, taller: 0 }, PRO_FREE_ORDERS = 0;
// Hojas que se pueden descargar por mes en cada plan.
const LIMITS = { none: 0, free: 150, pro: 500, taller: Infinity };
// Ponlo en true cuando los planes estén creados en el Partner Dashboard: sin plan activo no se descarga.
const PLANS_LIVE = true;
// Dirección del puente de cobro por uso (App Events API). Vacío = solo se registra en el panel.
const USAGE_ENDPOINT = "";
const PLANS = [
  { key: "free", m: 12.99, y: 129, feats: ["studio", "lib", "builder", "arrange", "dpi", "png", "sizesU", "bg", "text", "lim150", "nofee", "wm"] },
  { key: "pro", m: 29.99, y: 299, best: true, feats: ["allBasic", "studio", "libP", "lim500", "nowm", "custom", "ai", "support"] },
  { key: "taller", m: 59.99, y: 599, feats: ["all", "studio", "libM", "limU", "white", "batch", "priority"] },
];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- textos ---------- */
const L = {
  es: {
    tagline: "Gang sheets DTF para tu tienda", hiM: "Buenos días", hiA: "Buenas tardes", hiN: "Buenas noches",
    welcome: "Te damos la bienvenida a Dekalo. Tus clientes arman sus hojas en tu tienda y tú recibes el archivo listo para imprimir.",
    welcomeDone: "Todo está listo. Aquí tienes tus hojas por imprimir y cómo va tu negocio.",
    progress: "pasos listos", stPend: "Hojas por imprimir", stSold: "Ventas en hojas (30 días)", stFee: "Hojas descargadas este mes", stPlan: "Tu plan",
    feeNote: "2% por hoja vendida", feeNotePro: "1% por hoja · órdenes sin comisión que te quedan:", feeNotePro2: "1% por hoja vendida", noFee: "0% de comisión", limitHit: "Llegaste al límite de hojas de tu plan este mes. Sube de plan para seguir descargando.", needPlan: "Activa tu plan para descargar hojas. Todos tienen 14 días gratis.", unl: "sin límite",
    setupT: "Configura en 3 pasos", setupS: "Toma menos de 5 minutos. Puedes volver aquí cuando quieras.",
    s1: "Escoge tu producto Gang Sheet", s1t: "Cada variante es un tamaño de hoja con su precio. Puedes cambiar los precios después en Shopify.", s1done: "Producto listo:",
    s2: "Pon el builder en tu tienda", s2t: "Abre el editor de temas con el bloque ya añadido. Solo dale Guardar.", s2b: "Abrir editor de temas",
    s3: "Pruébalo como cliente", s3t: "Arma una hoja de prueba y añádela al carrito.", s3b: "Ver producto en la tienda",
    selT: "Seleccionar", selHelp: "Marca uno o varios productos y conéctalos juntos. Usa «Revisar medidas» si a alguno le faltan medidas en las variantes.", seeSizes: "Ver medidas", fixSizes: "Revisar medidas", useN: "Usar estos {n} productos", clearSel: "Quitar selección", linkedN: "Builder conectado a {n} productos", pubOnlineMany: "Mostrar en la Tienda online los que todavía no están publicados ahí",
    ackOk: "Calidad aceptada por el cliente", fromLink: "Desde enlace", stLinkSales: "Ventas por enlace (30 días)", stLinkN: "órdenes", stLinkN1: "orden",
    feeT: "Cargo de servicio", feeGuard: "Protege el cargo: si el cliente lo borra del carrito, Dekalo lo vuelve a poner. Actívalo una vez en tu tema y guarda.", feeGuardB: "Activar protección", feeDefName: "Cargo de servicio", feeOffTxt: "Cobra un monto extra a tus clientes por usar el builder de gang sheets.", feeOnTxt: "Se añade al carrito:", feePerCart: "una vez por carrito", feePerSheet: "por cada hoja",
    feeSetup: "Configurar", feeChange: "Cambiar", feeHelp: "Escoge cuánto cobrar por usar el builder. Dekalo crea un producto escondido con ese precio y lo añade al carrito junto con la hoja, como una línea aparte. Tu cliente ve el cargo antes de pagar.",
    feeToggle: "Cobrar cargo de servicio", feeName: "Nombre que verá tu cliente", feeAmount: "Monto", feeMode: "Cobrar", feeModeCart: "Una vez por carrito", feeModeSheet: "Por cada hoja",
    feeNote: "El producto del cargo no aparece en tu tienda, búsquedas ni colecciones. Puedes cambiar el monto o apagarlo cuando quieras.", feeSaveB: "Guardar cargo", saving: "Guardando…", feeBadAmt: "Escribe un monto mayor que 0.",
    feeSaved: "Cargo de servicio guardado", feeOffSaved: "Cargo de servicio apagado", feeDesc: "Cargo por usar el builder de gang sheets.",
    revT: "¿Te está gustando Dekalo?", revS: "Tu reseña en el Shopify App Store ayuda a otras tiendas DTF a encontrarnos. Toma 1 minuto.", revYes: "Sí, dejar reseña", revNo: "Algo puede mejorar", revLater: "Ahora no", revBtn: "Deja tu reseña", revThanks: "¡Gracias por tu reseña!", revBadT: "Cuéntanos qué mejorar", revBadS: "Escríbenos y lo arreglamos. Leemos cada mensaje.",
    tabHome: "Inicio", tabProd: "Producción", tabPlan: "Planes", tabHelp: "Ayuda", goProd: "Ir a Producción",
    styT: "Cómo se ve el botón en tu producto", styS: "Escoge entre 5 estilos y, si quieres, usa los colores y las esquinas de tu tema.", styB: "Cambiar cómo se ve", styHow: "En el editor, haz clic en el bloque «Dekalo Gang Sheet» y cambia «Estilo». Luego dale Guardar.", styList: "Botón simple|Botón + pasos|Dos botones|Franja compacta|Tarjeta|Barra fija en celular",
    liveT: "Tu builder", liveS: "Estos productos tienen el builder de gang sheets. Puedes conectar otro producto o quitar el builder de uno cuando quieras.", liveTag: "Activo", guideB: "Ver guía de configuración", guideHide: "Ocultar guía",
    modeNew: "Crear uno nuevo", modePick: "Usar uno que ya tengo", s1ok: "Productos con el builder",
    pickT: "Escoge los productos que ya vendes como gang sheet. Cada variante debe tener la medida de la hoja en el nombre, por ejemplo 22 x 24 o 58 x 100 cm. Tus precios, fotos y descripción no cambian.",
    pickPh: "Buscar por nombre", pickSearch: "Buscar", pickLoading: "Buscando productos…", pickNone: "No encontramos productos con ese nombre.", variants: "variantes", variant1: "variante", withSize: "con medida", noSizes: "sin medidas en el nombre",
    linked: "Ya conectado", choose1: "Escoger", change: "Cambiar", variant: "Variante", sizeIn: "Medida", noSize1: "Sin medida",
    fixHelp: "Algunas variantes no tienen la medida en el nombre. Escribe ancho × largo y Dekalo les cambia el nombre a «ancho x largo». Las que dejes vacías no aparecerán en el builder.",
    multiOpt: "Las variantes marcadas no tienen la medida en el nombre y no aparecerán en el builder. Como este producto tiene más de una opción, cámbiales el nombre en Shopify (por ejemplo 22 x 24 o 58 x 100 cm) y vuelve a conectarlo.",
    multiOpt0: "Ninguna variante tiene la medida en el nombre. Cámbiales el nombre en Shopify (por ejemplo 22 x 24 o 58 x 100 cm) y vuelve aquí.",
    allSizes: "Todas las variantes tienen medida. Listo para conectar.", notActive: "Este producto no está activo: tus clientes no lo verán hasta que lo actives en Shopify.",
    pubOnline: "Mostrarlo también en la Tienda online (ahora no está publicado ahí)", useThis: "Usar este producto", linking: "Conectando…", linkedOk: "Builder conectado a", needOne: "Escribe la medida de al menos una variante.",
    addMore: "+ Conectar otro producto", cancel: "Cancelar", unlink: "Quitar", unlinkT: "Quita el builder de este producto. No se borra nada.", unlinkSure: "Sí, quitar builder", unlinkedOk: "Builder quitado del producto",
    badLinked: "Este producto no tiene medidas en sus variantes y el builder no podrá mostrar tamaños:", s2multi: "Si tus productos usan plantillas distintas, añade el bloque en cada plantilla.",
    st_DRAFT: "Borrador", st_ARCHIVED: "Archivado", st_UNLISTED: "No listado",
    w: "Ancho (in)", h: "Largo (in)", p: "Precio", create: "Crear producto", creating: "Creando…", addRow: "+ Tamaño", edit: "Editar producto",
    ordersT: "Producción", ordersS: "Tus gang sheets vendidas. Descarga cada hoja a 300 DPI y márcala cuando la imprimas.", kPend: "Hojas por imprimir", kFilm: "Film necesario", kDes: "Diseños por imprimir", fTodo: "Por imprimir", fHecho: "Impresas", search: "Buscar orden #", vGrid: "Cuadrícula", vList: "Lista", stNew: "Nueva", stDown: "Descargada", stPrinted: "Impresa", stShip: "Enviada", mark: "Marcar como impresa", unmark: "Volver a pendiente", markedP: "Hoja marcada como impresa", markedU: "Hoja de vuelta en pendientes", openOrder: "Ver orden en Shopify", allDone: "¡Todo al día!", allDoneS: "No tienes hojas por imprimir. Las nuevas aparecerán aquí.", noneDone: "Todavía no hay hojas impresas", noneDoneS: "Cuando marques una hoja como impresa, aparecerá aquí.", noMatch: "No hay órdenes con ese número", pending: "Pendientes", all: "Todas", refresh: "Actualizar", more: "Cargar más",
    none: "Todavía no hay hojas por imprimir", noneS: "Cuando un cliente compre una gang sheet, aparecerá aquí lista para descargar.",
    designs: "diseños", qty: "Cantidad", download: "Descargar PNG 300 DPI", files: "Archivos", generating: "Generando…", done: "Listo", saveB: "Guardar PNG en tu computadora", focusT: "Mostrando la orden", focusAll: "Ver todas", saveT: "Hoja lista: toca «Guardar PNG» si no se descargó sola",
    corsErr: "No se pudo leer un archivo del pedido. Abre los archivos y descárgalos manualmente.", apiErr: "No se pudo conectar con Shopify:",
    unfulfilled: "Sin preparar", fulfilled: "Preparado", partial: "Parcial", charged: "Comisión",
    helpT: "Preguntas frecuentes", q1: "¿Dónde quedan los archivos de mis clientes?", a1: "Shopify los guarda con cada orden, igual que cualquier archivo subido en la página de producto. Dekalo no los guarda en ningún servidor.",
    q2: "¿Cómo cambio tamaños o precios?", a2: "Edita las variantes de tu producto Gang Sheet en Shopify. También puedes conectar un producto que ya tengas desde el paso 1. El nombre de cada variante debe tener la medida, por ejemplo: 22 x 24 o 58 x 100 cm.",
    q3: "¿Puedo cambiar colores, textos y funciones del builder?", a3: "Sí. En el editor de temas, selecciona el bloque Dekalo Gang Sheet. Ahí cambias textos y funciones, y en los planes Pro y Master también subes tu logo y escoges el color de fondo y de acento del builder.",
    q4: "¿Qué formato es el archivo de impresión?", a4: "PNG con fondo transparente a 300 DPI, del tamaño exacto de la hoja, listo para tu software RIP.",
    q5: "¿Dekalo cobra comisión por orden?", a5: "No. Pagas solo tu plan, mensual o anual, y cada plan empieza con 14 días gratis. 0% de comisión en todos los planes. Shopify lo cobra en tu factura de siempre.",
    q6: "¿Puedo cobrar un cargo por usar el builder?", a6: "Sí. En Inicio → Tu builder → Cargo de servicio escoges el nombre, el monto y si se cobra una vez por carrito o por cada hoja. Dekalo crea un producto escondido con ese precio y lo añade al carrito junto con la hoja.",
    q7: "¿Cómo me protejo de diseños de baja calidad?", a7: "El builder muestra la calidad de cada diseño y, antes de añadir al carrito, el cliente debe marcar que sus diseños están en calidad de impresión (300 DPI). La aceptación queda guardada en la orden y la ves en Producción. Puedes cambiar el texto en el editor de temas.",
    planT: "Planes", planS: "Shopify cobra en tu factura de siempre. Cambia o cancela cuando quieras.", current: "Tu plan", choose: "Ver y cambiar planes", month: "/mes", year: "/año", save2: "2 meses gratis", trial: "14 días gratis", best: "Más popular",
    payAsYouSell: "Paga solo cuando vendes", nm_none: "Sin plan", nm_free: "Básico", nm_pro: "Pro", nm_taller: "Master", noPlanT: "Escoge tu plan para empezar", noPlanS: "Todavía no tienes un plan activo. Escoge uno en Shopify: todos tienen 14 días gratis y puedes cancelar cuando quieras.", noPlanB: "Escoger plan",
    f_builder: "Builder en tu página de producto", f_arrange: "Acomodo automático y hoja más barata", f_dpi: "Alertas de calidad (DPI y fondo)", f_png: "PNG 300 DPI listo para imprimir", f_sizesU: "Tamaños de hoja ilimitados", f_bg: "Recorte automático de bordes", f_text: "Herramienta de texto con fuentes",
    f_fee: "2% por hoja vendida", f_wm: "Marca pequeña «Hecho con Dekalo»", f_allFree: "Todo lo del plan Básico", f_allBasic: "Todo lo del plan Básico", f_lim150: "Hasta 150 hojas al mes", f_lim500: "Hasta 500 hojas al mes", f_limU: "Hojas ilimitadas", f_nofee: "0% de comisión", f_fee1: "1% por hoja vendida", f_free20: "Tus primeras 20 órdenes sin comisión", f_nowm: "Sin la insignia «Hecho con Dekalo»", f_custom: "Tu logo y tus colores en el builder", f_ai: "Quitar fondo con IA, limpiar diseño y mejorar resolución", f_studio: "Estudio: monta hojas para tus propios pedidos, sin pagar", isNew: "Nuevo",
    llT: "Hoja de largo libre", llS: "Tu cliente paga solo el largo que usa. Mientras más largo, más barato por pulgada (descuento por volumen).", llOn: "Activar", llEdit: "Cambiar precios", llFrom: "Desde", llBase: "Precio base", llEx: "Ejemplos:", llSee: "Ver en la tienda", llW: "Ancho (in)", llMin: "Largo mínimo (in)", llMax: "Largo máximo (in)", llStep: "Cada (in)", llRates: "Precio por pulgada de largo", llRatesCm: "Precio por centímetro de largo", llRatesS: "Pon tramos para dar mejor precio a las hojas largas. Deja vacío lo que no uses.", llMinP: "Precio mínimo de una hoja", llSizes: "tamaños", llMany: "Máximo 240 tamaños: sube el «Cada» o baja el largo máximo.", llCreate: "Crear producto", llUpdate: "Guardar precios", llSaving: "Guardando…", llSaved: "Listo: la hoja de largo libre ya está en tu tienda.", lbWs: "Ancho",
    tabLib: "Biblioteca", lbEy: "Biblioteca", lbT: "Tus diseños para tus clientes", lbS: "Crea catálogos y sube tus diseños. Tus clientes los añaden a su hoja con un toque desde el builder, y tú también los tienes en tu Estudio.", lbDesigns: "diseños", lbCats: "catálogos", lbMore: "Más espacio con Pro y Master", lbNew: "Nuevo catálogo", lbNamePh: "Nombre del catálogo (ej. Equipos)", lbCreate: "Crear", lbEmptyT: "Crea tu primer catálogo", lbEmptyS: "Por ejemplo «Equipos», «Navidad» o «Logos de clientes».", lbUpload: "Subir diseños", lbUploading: "Subiendo", lbDelCat: "Borrar catálogo", lbDelCatQ: "¿Borrar todo el catálogo?", lbW: "Ancho al añadir", lbDel: "Quitar diseño", lbDropT: "Sube tus diseños aquí", lbDropS: "PNG transparente a 300 DPI es lo ideal. Puedes subir varios a la vez.", lbNote: "Sube solo diseños que tengas derecho a usar. Se guardan en tu Shopify como un producto en borrador «Dekalo · Biblioteca»: no lo borres.", lbLimC: "Llegaste al máximo de catálogos de tu plan.", lbLimD: "Llegaste al máximo de diseños de tu plan.", lbOnly: "Tu plan solo deja subir", lbType: "Sube imágenes PNG, JPG o WEBP.", lbBig: "El diseño es demasiado grande.", lbFail: "Shopify no pudo procesar la imagen.", lbAdded: "diseños añadidos a tu biblioteca", lbDesign: "Diseño", lbFull: "La biblioteca está llena. Quita algunos diseños.", f_lib: "Biblioteca: 2 catálogos y 30 diseños", f_libP: "Biblioteca: 10 catálogos y 300 diseños", f_libM: "Biblioteca: 30 catálogos y 600 diseños",
    tabStudio: "Estudio", stEy: "Estudio", stT: "Tu estudio de hojas", stS: "Monta hojas para tus propios pedidos con el mismo builder de tus clientes. Bajas el PNG a 300 DPI al momento, o le mandas un enlace a tu cliente para que pague la hoja en tu tienda.",
    stGo: "Montar hoja", stLoading: "Abriendo el estudio…", stMonth: "Del estudio este mes", stPlanUse: "Hojas del plan este mes", stUnl: "Ilimitadas", stRecent: "Recientes",
    stRecentS: "Se ven en todos tus aparatos. Con el enlace vivo puedes editarlas desde cualquiera; si venció, ábrela donde la montaste. Volver a bajarla no cuenta otra vez.", stElse: "hecha en otro aparato", stFetching: "Trayendo la hoja…", stRemoteErr: "No se pudo traer la hoja. Si el enlace venció, ábrela en el aparato donde la montaste.", stEmptyT: "Monta tu primera hoja", stEmptyS: "Ideal para pedidos de camisas, muestras o tu propia producción.",
    stEdit: "Editar", stDl: "Descargar", stDel: "Quitar de la lista", stDelQ2: "¿Quitar?", stHere: "en este aparato", stOther: "Hojas del estudio hechas en otro aparato este mes:",
    stSaved: "Hoja lista. Se guardó en Recientes.", stLoadErr: "No se pudo abrir el estudio. Revisa tu conexión e intenta de nuevo.", stNoFile: "Esta hoja ya no está guardada en este aparato.",
    prT: "Estudio: monta hojas para tus propios pedidos", prS: "Sin carrito y sin pagar. Bajas el PNG a 300 DPI al momento.", prB: "Ir al Estudio",
    stB1: "Mismo builder", stB2: "PNG 300 DPI al momento", stB3: "Con el nombre del pedido", stB4: "Enlace de pago para tu cliente", stLinkTag: "Enlace de pago", stVence: "vence", stCopyLink: "Copiar enlace", stCopied: "Enlace copiado", stPaid: "Pagada", stPaidNew: "Hojas pagadas desde tus enlaces", stSeeProd: "Ver en Producción", stSoon: "Vence pronto", stResend: "Reenviar por WhatsApp", stResendS: "Reenviar", stExpired: "Enlace vencido", stRenew: "Renovar enlace", stDup: "Duplicar hoja", stLinkOk: "Enlace de pago creado. Se guardó en Recientes.",
    q10: "¿Puedo usar centímetros en vez de pulgadas?", a10: "Sí. En el editor de temas toca el bloque Dekalo Gang Sheet, busca «Unidad que ve el cliente», escoge Centímetros (cm) y guarda. El builder abre en cm y el cliente puede cambiar entre in y cm. En el Estudio usa el botón in / cm. Los tamaños de tu producto pueden ir en pulgadas (22 x 24) o en centímetros (58 x 100 cm).",
    q9: "¿Puedo mandarle la hoja a mi cliente para que la pague?", a9: "Sí. En el Estudio, al ponerle nombre a la hoja, toca «Enviar para que pague». Dekalo crea un enlace a tu tienda: tu cliente lo abre, ve la hoja montada en el builder y paga en tu checkout de siempre. La orden llega a Producción como cualquier otra. El enlace vence en 5 días y la hoja se borra sola. El tamaño tiene que ser uno de los que vendes en tu producto.",
    q8: "¿Puedo montar hojas para mis propios pedidos?", a8: "Sí. En la pestaña Estudio montas la hoja con el mismo builder de tus clientes y la descargas a 300 DPI sin pasar por el carrito. Cada hoja nueva cuenta una vez en el límite del mes de tu plan y queda guardada en Recientes en ese aparato.", f_support: "Soporte por email",
    f_all: "Todo lo del plan Pro", f_white: "Marca blanca: sin Dekalo en ningún lado", f_batch: "Descargar todas las hojas pendientes", f_priority: "Soporte prioritario",
    compare: "La competencia cobra 3% a 5% por pedido o más de $100 al mes. Dekalo: 0% de comisión y planes desde $12.99.",
    batch: "Descargar todas", batchOnly: "Descarga en lote: plan Master", contactT: "¿Necesitas ayuda?", contactS: "Escríbenos y te ayudamos con lo que necesites.", contactB: "Escribir a soporte",
  },
  en: {
    tagline: "DTF gang sheets for your store", hiM: "Good morning", hiA: "Good afternoon", hiN: "Good evening",
    welcome: "Welcome to Dekalo. Your customers build their sheets in your store and you get a print-ready file.",
    welcomeDone: "You're all set. Here are your sheets to print and how your business is doing.",
    progress: "steps done", stPend: "Sheets to print", stSold: "Sheet sales (30 days)", stFee: "Sheets downloaded this month", stPlan: "Your plan",
    feeNote: "2% per sheet sold", feeNotePro: "1% per sheet · fee-free orders left:", feeNotePro2: "1% per sheet sold", noFee: "0% fees", limitHit: "You reached your plan\u2019s sheet limit this month. Upgrade to keep downloading.", needPlan: "Activate your plan to download sheets. Every plan has a 14-day free trial.", unl: "unlimited",
    setupT: "Set up in 3 steps", setupS: "Takes less than 5 minutes. Come back anytime.",
    s1: "Choose your Gang Sheet product", s1t: "Each variant is a sheet size with its price. You can change prices later in Shopify.", s1done: "Product ready:",
    s2: "Add the builder to your store", s2t: "Opens the theme editor with the block already added. Just click Save.", s2b: "Open theme editor",
    s3: "Test it as a customer", s3t: "Build a test sheet and add it to the cart.", s3b: "View product in store",
    selT: "Select", selHelp: "Check one or more products and connect them together. Use «Review sizes» if any is missing sizes in its variants.", seeSizes: "See sizes", fixSizes: "Review sizes", useN: "Use these {n} products", clearSel: "Clear selection", linkedN: "Builder connected to {n} products", pubOnlineMany: "Show the ones not yet published in the Online Store",
    ackOk: "Quality accepted by customer", fromLink: "From link", stLinkSales: "Link sales (30 days)", stLinkN: "orders", stLinkN1: "order",
    feeT: "Service fee", feeGuard: "Protect the fee: if a customer removes it from the cart, Dekalo adds it back. Turn it on once in your theme and save.", feeGuardB: "Turn on protection", feeDefName: "Service fee", feeOffTxt: "Charge your customers an extra amount for using the gang sheet builder.", feeOnTxt: "Added to the cart:", feePerCart: "once per cart", feePerSheet: "per sheet",
    feeSetup: "Set up", feeChange: "Change", feeHelp: "Choose how much to charge for using the builder. Dekalo creates a hidden product with that price and adds it to the cart with the sheet, as a separate line. Your customer sees the fee before paying.",
    feeToggle: "Charge a service fee", feeName: "Name your customer sees", feeAmount: "Amount", feeMode: "Charge", feeModeCart: "Once per cart", feeModeSheet: "Per sheet",
    feeNote: "The fee product doesn't show in your store, search or collections. Change the amount or turn it off anytime.", feeSaveB: "Save fee", saving: "Saving…", feeBadAmt: "Enter an amount greater than 0.",
    feeSaved: "Service fee saved", feeOffSaved: "Service fee turned off", feeDesc: "Fee for using the gang sheet builder.",
    revT: "Enjoying Dekalo?", revS: "Your review on the Shopify App Store helps other DTF stores find us. It takes 1 minute.", revYes: "Yes, leave a review", revNo: "Something could be better", revLater: "Not now", revBtn: "Leave a review", revThanks: "Thanks for your review!", revBadT: "Tell us what to improve", revBadS: "Write to us and we\u2019ll fix it. We read every message.",
    tabHome: "Home", tabProd: "Production", tabPlan: "Plans", tabHelp: "Help", goProd: "Go to Production",
    styT: "How the button looks on your product", styS: "Pick from 5 styles and, if you like, use your theme's colors and corners.", styB: "Change how it looks", styHow: "In the editor, click the «Dekalo Gang Sheet» block and change «Estilo» (Style). Then click Save.", styList: "Simple button|Button + steps|Two buttons|Compact strip|Card|Sticky bar on mobile",
    liveT: "Your builder", liveS: "These products have the gang sheet builder. You can connect another product or remove the builder from one anytime.", liveTag: "Active", guideB: "View setup guide", guideHide: "Hide guide",
    modeNew: "Create a new one", modePick: "Use one I already have", s1ok: "Products with the builder",
    pickT: "Pick the products you already sell as gang sheets. Each variant needs the sheet size in its name, for example 22 x 24 or 58 x 100 cm. Your prices, photos and description stay the same.",
    pickPh: "Search by name", pickSearch: "Search", pickLoading: "Searching products…", pickNone: "No products found with that name.", variants: "variants", variant1: "variant", withSize: "with size", noSizes: "no sizes in the name",
    linked: "Connected", choose1: "Choose", change: "Change", variant: "Variant", sizeIn: "Size", noSize1: "No size",
    fixHelp: "Some variants don't have the size in their name. Type width × length and Dekalo renames them to «width x length». Variants left empty won't show in the builder.",
    multiOpt: "The marked variants don't have the size in their name and won't show in the builder. This product has more than one option, so rename them in Shopify (for example 22 x 24 or 58 x 100 cm) and connect it again.",
    multiOpt0: "No variant has the size in its name. Rename them in Shopify (for example 22 x 24 or 58 x 100 cm) and come back.",
    allSizes: "Every variant has a size. Ready to connect.", notActive: "This product isn't active: customers won't see it until you activate it in Shopify.",
    pubOnline: "Also show it in the Online Store (it isn't published there now)", useThis: "Use this product", linking: "Connecting…", linkedOk: "Builder connected to", needOne: "Enter the size of at least one variant.",
    addMore: "+ Connect another product", cancel: "Cancel", unlink: "Remove", unlinkT: "Removes the builder from this product. Nothing is deleted.", unlinkSure: "Yes, remove builder", unlinkedOk: "Builder removed from product",
    badLinked: "This product has no sizes in its variants, so the builder can't show sizes:", s2multi: "If your products use different templates, add the block to each template.",
    st_DRAFT: "Draft", st_ARCHIVED: "Archived", st_UNLISTED: "Unlisted",
    w: "Width (in)", h: "Length (in)", p: "Price", create: "Create product", creating: "Creating…", addRow: "+ Size", edit: "Edit product",
    ordersT: "Production", ordersS: "Your sold gang sheets. Download each sheet at 300 DPI and mark it when printed.", kPend: "Sheets to print", kFilm: "Film needed", kDes: "Designs to print", fTodo: "To print", fHecho: "Printed", search: "Search order #", vGrid: "Grid", vList: "List", stNew: "New", stDown: "Downloaded", stPrinted: "Printed", stShip: "Shipped", mark: "Mark as printed", unmark: "Back to pending", markedP: "Sheet marked as printed", markedU: "Sheet back in pending", openOrder: "Open order in Shopify", allDone: "All caught up!", allDoneS: "No sheets to print. New ones will show up here.", noneDone: "No printed sheets yet", noneDoneS: "When you mark a sheet as printed, it shows up here.", noMatch: "No orders with that number", pending: "Pending", all: "All", refresh: "Refresh", more: "Load more",
    none: "No sheets to print yet", noneS: "When a customer buys a gang sheet, it will show up here ready to download.",
    designs: "designs", qty: "Quantity", download: "Download 300 DPI PNG", files: "Files", generating: "Generating…", done: "Done", saveB: "Save PNG to your computer", focusT: "Showing order", focusAll: "See all", saveT: "Sheet ready: tap «Save PNG» if it didn't download",
    corsErr: "Couldn't read a file from the order. Open the files and download them manually.", apiErr: "Couldn't connect to Shopify:",
    unfulfilled: "Unfulfilled", fulfilled: "Fulfilled", partial: "Partial", charged: "Fee",
    helpT: "FAQ", q1: "Where are my customers' files stored?", a1: "Shopify stores them with each order, like any file uploaded on a product page. Dekalo doesn't store them on any server.",
    q2: "How do I change sizes or prices?", a2: "Edit your Gang Sheet product variants in Shopify. You can also connect a product you already have from step 1. Each variant name must include the size, for example: 22 x 24 or 58 x 100 cm.",
    q3: "Can I change the builder's colors, texts and features?", a3: "Yes. In the theme editor, select the Dekalo Gang Sheet block. There you change texts and features, and on Pro and Master you can also upload your logo and pick the builder background and accent colors.",
    q4: "What format is the print file?", a4: "Transparent PNG at 300 DPI, at the exact sheet size, ready for your RIP software.",
    q5: "Does Dekalo charge a fee per order?", a5: "No. You only pay your plan, monthly or yearly, and every plan starts with a 14-day free trial. 0% fees on every plan. Shopify bills it on your usual invoice.",
    q6: "Can I charge a fee for using the builder?", a6: "Yes. In Home → Your builder → Service fee you choose the name, the amount and whether it's charged once per cart or per sheet. Dekalo creates a hidden product with that price and adds it to the cart with the sheet.",
    q7: "How am I protected from low-quality designs?", a7: "The builder shows each design's quality and, before adding to cart, the customer must confirm their designs are print quality (300 DPI). The acceptance is saved on the order and shown in Production. You can change the text in the theme editor.",
    planT: "Plans", planS: "Shopify bills you on your usual invoice. Change or cancel anytime.", current: "Your plan", choose: "View and change plans", month: "/mo", year: "/yr", save2: "2 months free", trial: "14-day free trial", best: "Most popular",
    payAsYouSell: "Pay only when you sell", nm_none: "No plan", nm_free: "Basic", nm_pro: "Pro", nm_taller: "Master", noPlanT: "Choose your plan to get started", noPlanS: "You don\u2019t have an active plan yet. Pick one in Shopify: every plan has a 14-day free trial and you can cancel anytime.", noPlanB: "Choose plan",
    f_builder: "Builder on your product page", f_arrange: "Auto-arrange and cheapest sheet", f_dpi: "Quality alerts (DPI and background)", f_png: "Print-ready 300 DPI PNG", f_sizesU: "Unlimited sheet sizes", f_bg: "Automatic edge trimming", f_text: "Text tool with fonts",
    f_fee: "2% per sheet sold", f_wm: "Small «Made with Dekalo» badge", f_allFree: "Everything in Basic", f_allBasic: "Everything in Basic", f_lim150: "Up to 150 sheets a month", f_lim500: "Up to 500 sheets a month", f_limU: "Unlimited sheets", f_nofee: "0% fees", f_fee1: "1% per sheet sold", f_free20: "Your first 20 orders fee-free", f_nowm: "No «Made with Dekalo» badge", f_custom: "Your logo and colors in the builder", f_ai: "AI background removal, clean-up and resolution boost", f_studio: "Studio: build sheets for your own orders, no checkout", isNew: "New",
    llT: "Any-length sheet", llS: "Your customer pays only for the length they use. The longer the sheet, the cheaper per inch (volume discount).", llOn: "Turn on", llEdit: "Change prices", llFrom: "From", llBase: "Base price", llEx: "Examples:", llSee: "View in store", llW: "Width (in)", llMin: "Minimum length (in)", llMax: "Maximum length (in)", llStep: "Every (in)", llRates: "Price per inch of length", llRatesCm: "Price per centimeter of length", llRatesS: "Add tiers to give long sheets a better price. Leave unused rows empty.", llMinP: "Minimum sheet price", llSizes: "sizes", llMany: "Maximum 240 sizes: raise «Every» or lower the maximum length.", llCreate: "Create product", llUpdate: "Save prices", llSaving: "Saving…", llSaved: "Done: the any-length sheet is in your store.", lbWs: "Width",
    tabLib: "Library", lbEy: "Library", lbT: "Your designs for your customers", lbS: "Create catalogs and upload your designs. Customers add them to their sheet with one tap in the builder, and you have them in your Studio too.", lbDesigns: "designs", lbCats: "catalogs", lbMore: "More room with Pro and Master", lbNew: "New catalog", lbNamePh: "Catalog name (e.g. Teams)", lbCreate: "Create", lbEmptyT: "Create your first catalog", lbEmptyS: "For example «Teams», «Christmas» or «Customer logos».", lbUpload: "Upload designs", lbUploading: "Uploading", lbDelCat: "Delete catalog", lbDelCatQ: "Delete the whole catalog?", lbW: "Width when added", lbDel: "Remove design", lbDropT: "Upload your designs here", lbDropS: "Transparent 300 DPI PNG is ideal. You can upload several at once.", lbNote: "Only upload designs you have the right to use. They're stored in your Shopify as a draft product «Dekalo · Library»: don't delete it.", lbLimC: "You reached your plan's catalog limit.", lbLimD: "You reached your plan's design limit.", lbOnly: "Your plan only allows uploading", lbType: "Upload PNG, JPG or WEBP images.", lbBig: "The design is too large.", lbFail: "Shopify couldn't process the image.", lbAdded: "designs added to your library", lbDesign: "Design", lbFull: "The library is full. Remove some designs.", f_lib: "Library: 2 catalogs and 30 designs", f_libP: "Library: 10 catalogs and 300 designs", f_libM: "Library: 30 catalogs and 600 designs",
    tabStudio: "Studio", stEy: "Studio", stT: "Your sheet studio", stS: "Build sheets for your own orders with the same builder your customers use. Download the 300 DPI PNG right away, or send your customer a link to pay for the sheet in your store.",
    stGo: "Build a sheet", stLoading: "Opening the studio…", stMonth: "From the studio this month", stPlanUse: "Plan sheets this month", stUnl: "Unlimited", stRecent: "Recent",
    stRecentS: "Shown on all your devices. While the link is live you can edit from any of them; once it expires, open it where you built it. Downloading again doesn\u2019t count twice.", stElse: "made on another device", stFetching: "Getting the sheet…", stRemoteErr: "Couldn\u2019t get the sheet. If the link expired, open it on the device where you built it.", stEmptyT: "Build your first sheet", stEmptyS: "Great for shirt orders, samples or your own production.",
    stEdit: "Edit", stDl: "Download", stDel: "Remove from list", stDelQ2: "Remove?", stHere: "on this device", stOther: "Studio sheets made on another device this month:",
    stSaved: "Sheet ready. Saved in Recent.", stLoadErr: "Couldn\u2019t open the studio. Check your connection and try again.", stNoFile: "This sheet isn\u2019t saved on this device anymore.",
    prT: "Studio: build sheets for your own orders", prS: "No cart, no checkout. Download the 300 DPI PNG right away.", prB: "Go to Studio",
    stB1: "Same builder", stB2: "300 DPI PNG right away", stB3: "Named after the order", stB4: "Payment link for your customer", stLinkTag: "Payment link", stVence: "expires", stCopyLink: "Copy link", stCopied: "Link copied", stPaid: "Paid", stPaidNew: "Sheets paid from your links", stSeeProd: "View in Production", stSoon: "Expires soon", stResend: "Resend on WhatsApp", stResendS: "Resend", stExpired: "Link expired", stRenew: "Renew link", stDup: "Duplicate sheet", stLinkOk: "Payment link created. Saved in Recent.",
    q10: "Can I use centimeters instead of inches?", a10: "Yes. In the theme editor click the Dekalo Gang Sheet block, find «Units shown to customers», choose Centimeters (cm) and save. The builder opens in cm and customers can switch between in and cm. In the Studio use the in / cm button. Your product sizes can be named in inches (22 x 24) or centimeters (58 x 100 cm).",
    q9: "Can I send the sheet to my customer to pay?", a9: "Yes. In the Studio, when you name the sheet, tap «Send for payment». Dekalo creates a link to your store: your customer opens it, sees the sheet ready in the builder and pays at your usual checkout. The order arrives in Production like any other. The link expires in 5 days and the sheet is deleted automatically. The size must be one you sell in your product.",
    q8: "Can I build sheets for my own orders?", a8: "Yes. In the Studio tab you build the sheet with the same builder your customers use and download it at 300 DPI without going through the cart. Each new sheet counts once toward your plan\u2019s monthly limit and is saved in Recent on that device.", f_support: "Email support",
    f_all: "Everything in Pro", f_white: "White label: no Dekalo anywhere", f_batch: "Download all pending sheets", f_priority: "Priority support",
    compare: "Other apps charge 3% to 5% per order or over $100 a month. Dekalo: 0% fees and plans from $12.99.",
    batch: "Download all", batchOnly: "Batch download: Master plan", contactT: "Need help?", contactS: "Write to us and we'll help with anything you need.", contactB: "Contact support",
  },
};
const LS = (() => { try { return window["local" + "Storage"]; } catch (e) { return null; } })();
const savedLang = (() => { try { return LS.getItem("dekalo_lang"); } catch (e) { return null; } })();
let lang = savedLang || ((new URLSearchParams(location.search).get("locale") || "es").slice(0, 2) === "en" ? "en" : "es");
const t = (k) => L[lang][k] ?? k;

/* ---------- Shopify ---------- */
const SB = () => window.shopify;
const shopDomain = () => SB()?.config?.shop || "";
const apiKey = () => SB()?.config?.apiKey || document.querySelector('meta[name="shopify-api-key"]')?.content || "";
async function gql(query, variables = {}) {
  const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(Array.isArray(j.errors) ? j.errors.map((e) => e.message).join("; ") : String(j.errors));
  return j.data;
}
const numId = (gid) => String(gid).split("/").pop();
const goAdmin = (path) => window.open(`shopify://admin/${path}`, "_top");
const toast = (m, err) => { try { SB()?.toast?.show(m, { isError: !!err }); } catch (e) {} };
const money = (v, cur) => { try { return new Intl.NumberFormat(lang === "es" ? "es-PR" : "en-US", { style: "currency", currency: cur || currency || "USD" }).format(+v); } catch (e) { return "$" + (+v).toFixed(2); } };

/* ---------- estado ---------- */
const DEF_SIZES = [{ w: 22, h: 12, p: 7 }, { w: 22, h: 24, p: 12 }, { w: 22, h: 36, p: 17 }, { w: 22, h: 48, p: 22 }, { w: 22, h: 60, p: 27 }, { w: 22, h: 120, p: 50 }];
let sizes = DEF_SIZES.map((s) => ({ ...s }));
let product = null, currency = "USD", shopName = "", ownerName = "", themeDone = false;
// Carga estable (CLS): hasta que respondan las consultas de inicio no se enseñan las secciones; luego entran todas juntas.
let booting = true;
function bootDone() {
  if (!booting) return; booting = false;
  renderWelcome(); renderTabs(); document.body.classList.remove("boot", "js");
}
let plan = "none", instId = null, billed = {}, subActive = false;

/* ---------- bienvenida ---------- */
function greeting() { const h = new Date().getHours(); return h < 12 ? t("hiM") : h < 19 ? t("hiA") : t("hiN"); }
// Con un producto seleccionado (creado o conectado) la configuración se da por lista: los pasos se ocultan y quedan 3/3.
function isLive() { return products.length > 0; }
function stepsDone() { return isLive() ? 3 : (product ? 1 : 0) + (themeDone ? 1 : 0) + (sheets.length ? 1 : 0); }
function proFreeLeft() { return Math.max(0, PRO_FREE_ORDERS - (billed._proFree || []).length); }
function usedThisMonth() { const m = new Date(); m.setDate(1); m.setHours(0, 0, 0, 0); return Object.values(typeof prod === "object" ? prod : {}).filter((e) => (e.d || 0) >= +m).length; }
function monthFee() { const m = new Date(); m.setDate(1); m.setHours(0, 0, 0, 0); return Object.values(billed).filter((b) => b.t >= +m).reduce((a, b) => a + b.f, 0); }
function renderWelcome() {
  if (booting && $("welcome").firstChild) return; // se vuelve a dibujar una sola vez, con todos los datos
  try { renderReview(); } catch (e) {}
  try { if (tab === "studio") renderStudio(true); } catch (e) {}
  const done = stepsDone(), pct = Math.round(done / 3 * 100);
  const pend = sheets.filter(isPending).length;
  const since = Date.now() - 30 * 864e5;
  const sold = sheets.filter((s) => +new Date(s.ord.createdAt) >= since).reduce((a, s) => a + s.total, 0);
  const first = (ownerName || "").split(" ")[0];
  $("welcome").innerHTML = `<div class="hero-in">
    <div class="hero-txt"><div class="eyebrow">${esc(shopName || "Dekalo")}</div>
      <h1>${greeting()}${first ? ", " + esc(first) : ""}</h1>
      <p>${done === 3 ? t("welcomeDone") : t("welcome")}</p></div>
    <div class="ring" style="--p:${pct}"><div><b>${done}/3</b><span>${t("progress")}</span></div></div></div>
   <div class="stats">
    <div class="stat go" data-tab-go="prod" title="${t("tabProd")}"><span>${t("stPend")}</span><b>${pend}</b><i>${t("goProd")} →</i></div>
    <div class="stat"><span>${t("stSold")}</span><b>${money(sold)}</b></div>
    <div class="stat"><span>${t("stFee")}</span><b>${usedThisMonth()}${isFinite(LIMITS[plan]) ? " / " + LIMITS[plan] : ""}</b><i>${isFinite(LIMITS[plan]) ? t("noFee") : t("unl") + " · " + t("noFee")}</i></div>
    <div class="stat"><span>${t("stPlan")}</span><b>${t("nm_" + plan)}</b><a href="#plan" class="lnk" id="seePlans">${t("choose")} →</a></div>
   </div>`;
}

/* ---------- configuración ---------- */
// Medida en el nombre de la variante: "22 x 24", '22" x 24"', "22 × 24 in", "58 x 100 cm", "58 cm x 1 m". Sin unidad = pulgadas.
// Por dentro todo va en pulgadas (igual que el builder); u = "cm" si la tienda la nombró en centímetros.
const SZ = /(\d+(?:[.,]\d+)?)\s*(in\b|"|”|''|pulg\.?|cm|mm|m(?![a-z]))?\s*[x×*]\s*(\d+(?:[.,]\d+)?)\s*(in\b|"|”|''|pulg\.?|cm|mm|m(?![a-z]))?/i;
const MET = { cm: 2.54, mm: 25.4, m: 0.0254 };
const r2i = (cm) => Math.round(cm / 2.54 * 100) / 100, cm1 = (v) => Math.round(v * 25.4) / 10;
const sizeOf = (title) => {
  const m = SZ.exec(title || ""); if (!m) return null;
  const a = (m[2] || m[4] || "").toLowerCase(), b = (m[4] || m[2] || "").toLowerCase();
  const f = (n, u) => { n = +n.replace(",", "."); return MET[u] ? Math.round(n / MET[u] * 100) / 100 : n; };
  return { w: f(m[1], a), h: f(m[3], b), u: MET[a] && MET[b] ? "cm" : "in" };
};
const dim = (w, h, u, sep = " × ") => (u === "cm" ? `${cm1(w)}${sep}${cm1(h)} cm` : `${w}${sep}${h} in`);
// La tienda trabaja en cm si algún producto conectado tiene sus tamaños en cm.
const shopU = () => ((products || []).some((p) => (p.variants?.nodes || []).some((v) => sizeOf(v.title)?.u === "cm")) ? "cm" : "in");
const DEF_SIZES_CM = [30, 60, 90, 120, 150, 300].map((h, i) => ({ w: 58, h, p: DEF_SIZES[i].p }));
let newU = "";
const formU = () => newU || shopU();
const inU = (txt, u) => (u === "cm" ? txt.replace("(in)", "(cm)") : txt);
const unitSeg = (u, attr) => `<div class="seg" style="width:fit-content;margin:4px 0 8px"><button type="button" ${attr}="in" class="${u === "in" ? "on" : ""}">in</button><button type="button" ${attr}="cm" class="${u === "cm" ? "on" : ""}">cm</button></div>`;
const PFIELDS = `id title handle status onlineStoreUrl templateSuffix tags featuredMedia{preview{image{url(transform:{maxWidth:96,maxHeight:96})}}} options{id name optionValues{id name}} variants(first:50){nodes{id title price selectedOptions{name value}}}`;
let products = [], setupMode = "new", adding = false, pickQ = "", pickRes = null, picked = null, pickFix = {}, pickPub = true, pickBusy = false, unlinkAsk = null, showGuide = false, pickSel = new Set();
async function loadSetup() {
  try {
    const d = await gql(`query{shop{name currencyCode shopOwnerName} products(first:10,query:"tag:${TAG}",sortKey:CREATED_AT){nodes{${PFIELDS}}}}`);
    currency = d.shop.currencyCode; shopName = d.shop.name; ownerName = d.shop.shopOwnerName || "";
    products = d.products.nodes.filter((p) => (p.tags || []).some((x) => x.toLowerCase() === TAG));
  } catch (e) { showErr(e); products = []; }
  product = products[0] || null;
  try { themeDone = LS.getItem("dekalo_theme_" + shopDomain()) === "1"; } catch (e) {}
  renderSetup(); renderWelcome();
}
const thumb = (p) => { const u = p.featuredMedia?.preview?.image?.url; return u ? `<img class="pthumb" src="${esc(u)}" alt="">` : `<span class="pthumb ph">${ICO_SHEET}</span>`; };
const ICO_SHEET = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h4v4H8zM13 13h3v4h-3z"/></svg>`;
const sizeChips = (p) => p.variants.nodes.map((v) => { const z = sizeOf(v.title); return `<span class="tag ${z ? "" : "wa"}">${esc(v.title)} · ${money(v.price)}</span>`; }).join(" ");
function newForm() {
  const u = formU(); if (u === "cm" && JSON.stringify(sizes) === JSON.stringify(DEF_SIZES)) sizes = DEF_SIZES_CM.map((s) => ({ ...s }));
  return `<div class="txt">${t("s1t")}</div>${unitSeg(u, "data-newu")}<table><tr><th>${inU(t("w"), u)}</th><th>${inU(t("h"), u)}</th><th>${t("p")}</th><th></th></tr>${sizes.map((s, i) => `<tr><td><input type="number" step="0.5" min="1" data-i="${i}" data-k="w" value="${s.w}"></td><td><input type="number" min="1" data-i="${i}" data-k="h" value="${s.h}"></td><td><input type="number" step="0.5" min="0" data-i="${i}" data-k="p" value="${s.p}"></td><td><button class="btn ghost" data-del="${i}" aria-label="x">✕</button></td></tr>`).join("")}</table>
   <div class="row"><button class="btn" id="addRow">${t("addRow")}</button><button class="btn pri" id="createProd">${t("create")}</button></div>`;
}
function pickForm() {
  let h = `<div class="txt">${t("pickT")}</div><div class="row"><input class="pinput" id="pickQ" type="search" placeholder="${t("pickPh")}" value="${esc(pickQ)}"><button class="btn" id="pickGo">${t("pickSearch")}</button></div>`;
  if (picked) return h + pickedView();
  if (pickRes === "loading") return h + `<div class="txt">${t("pickLoading")}</div>`;
  if (Array.isArray(pickRes)) {
    if (!pickRes.length) return h + `<div class="txt">${t("pickNone")}</div>`;
    const offline = pickRes.some((p, i) => pickSel.has(i) && !p.onlineStoreUrl && p.status === "ACTIVE");
    h += `<div class="plist">${pickRes.map((p, i) => { const linked = products.some((x) => x.id === p.id); const n = p.variants.nodes.filter((v) => sizeOf(v.title)).length; const on = pickSel.has(i);
      return `<div class="pitem ${on ? "sel" : ""}"><label class="pcheck" title="${n ? t("selT") : t("noSizes")}"><input type="checkbox" data-sel="${i}" ${on ? "checked" : ""} ${linked || !n ? "disabled" : ""}></label>${thumb(p)}<span class="pmeta"><b>${esc(p.title)}</b><span>${p.variants.nodes.length} ${t(p.variants.nodes.length === 1 ? "variant1" : "variants")} · ${n ? `${n} ${t("withSize")}` : t("noSizes")}${p.status !== "ACTIVE" ? " · " + t("st_" + p.status) : ""}</span></span>${linked ? `<span class="tag ok">${t("linked")}</span>` : `<button class="btn" data-pick="${i}">${n === p.variants.nodes.length ? t("seeSizes") : t("fixSizes")}</button>`}</div>`; }).join("")}</div>
    ${pickSel.size ? `${offline ? `<label class="chk"><input type="checkbox" id="pickPub" ${pickPub ? "checked" : ""}> ${t("pubOnlineMany")}</label>` : ""}<div class="row"><button class="btn pri" id="pickMany" ${pickBusy ? "disabled" : ""}>${pickBusy ? t("linking") : pickSel.size === 1 ? t("useThis") : t("useN").replace("{n}", pickSel.size)}</button><button class="btn ghost" id="pickClear">${t("clearSel")}</button></div>` : `<div class="txt">${t("selHelp")}</div>`}`;
  }
  return h;
}
function pickedView() {
  const p = picked, one = p.options.length === 1;
  const rows = p.variants.nodes.map((v) => { const z = sizeOf(v.title), f = pickFix[v.id];
    return `<tr><td>${esc(v.title)}</td><td>${money(v.price)}</td><td>${z ? `<span class="tag ok">${dim(z.w, z.h, z.u)}</span>`
      : one ? `<span class="fix"><input type="number" step="0.5" min="1" placeholder="${inU(t("w"), formU())}" data-fx="${v.id}" data-k="w" value="${f?.w ?? ""}"> × <input type="number" step="0.5" min="1" placeholder="${inU(t("h"), formU())}" data-fx="${v.id}" data-k="h" value="${f?.h ?? ""}"></span>`
      : `<span class="tag wa">${t("noSize1")}</span>`}</td></tr>`; }).join("");
  const missing = p.variants.nodes.filter((v) => !sizeOf(v.title));
  const ok = p.variants.nodes.length - missing.length;
  const fixable = one && missing.length;
  return `<div class="picked"><div class="row">${thumb(p)}<b style="flex:1">${esc(p.title)}</b><button class="btn ghost" id="pickBack">${t("change")}</button></div>
    <table class="vt"><tr><th>${t("variant")}</th><th>${t("p")}</th><th>${t("sizeIn")}</th></tr>${rows}</table>
    ${fixable ? unitSeg(formU(), "data-newu") : ""}
    ${missing.length ? `<div class="banner warn" style="margin:0">${fixable ? t("fixHelp") : ok ? t("multiOpt") : t("multiOpt0")}</div>` : `<div class="txt">${t("allSizes")}</div>`}
    ${p.status !== "ACTIVE" ? `<div class="banner warn" style="margin:0">${t("notActive")}</div>` : ""}
    ${!p.onlineStoreUrl && p.status === "ACTIVE" ? `<label class="chk"><input type="checkbox" id="pickPub" ${pickPub ? "checked" : ""}> ${t("pubOnline")}</label>` : ""}
    <div class="row"><button class="btn pri" id="pickUse" ${pickBusy || (!ok && !fixable) ? "disabled" : ""}>${pickBusy ? t("linking") : t("useThis")}</button></div></div>`;
}
function renderSetup() {
  const st1 = products.length > 0, done = stepsDone();
  const prodUrl = product ? (product.onlineStoreUrl || `https://${shopDomain()}/products/${product.handle}`) : "";
  const step = (n, ok, title, body) => `<div class="step ${ok ? "done" : ""}"><span class="num">${ok ? "✓" : n}</span><div class="body"><b>${title}</b>${body}</div></div>`;
  const chooser = `<div class="seg" id="smode"><button data-m="new" class="${setupMode === "new" ? "on" : ""}">${t("modeNew")}</button><button data-m="pick" class="${setupMode === "pick" ? "on" : ""}">${t("modePick")}</button></div>${setupMode === "new" ? newForm() : pickForm()}`;
  const linkedList = `<div class="plist">${products.map((p) => `<div class="pitem static">${thumb(p)}<span class="pmeta"><b>${esc(p.title)}</b><span class="chips">${sizeChips(p)}</span>${p.status !== "ACTIVE" ? `<span class="tag wa">${t("st_" + p.status)}</span>` : ""}</span><span class="row" style="flex:none"><button class="btn" data-edit="${esc(p.id)}">${t("edit")}</button>${unlinkAsk === p.id ? `<button class="btn" data-unl2="${esc(p.id)}">${t("unlinkSure")}</button><button class="btn ghost" data-unl0="1">${t("cancel")}</button>` : `<button class="btn ghost" data-unl="${esc(p.id)}" title="${t("unlinkT")}">${t("unlink")}</button>`}</span></div>`).join("")}</div>
    ${p_warnSizes()}
    ${adding ? `<div class="addbox">${chooser}<div class="row"><button class="btn ghost" id="addCancel">${t("cancel")}</button></div></div>` : `<div class="row"><button class="btn" id="addMore">${t("addMore")}</button></div>`}`;
  if (isLive() && !showGuide) {
    $("setup").innerHTML = `<div class="sec-h"><div><h2>${t("liveT")}</h2><p class="sub">${t("liveS")}</p></div><span class="tag ok">${t("liveTag")}</span></div>${linkedList}
     ${feeBox()}
     ${styleBox()}
     <div class="row" style="margin-top:4px"><a class="btn" href="${esc(prodUrl)}" target="_blank" rel="noopener">${t("s3b")} ↗</a><button class="btn ghost" id="showGuide">${t("guideB")}</button></div>`;
    bindSetup(); return;
  }
  $("setup").innerHTML = `<div class="sec-h"><div><h2>${t("setupT")}</h2><p class="sub">${t("setupS")}</p></div>${isLive() ? `<button class="btn ghost" id="hideGuide">${t("guideHide")}</button>` : `<span class="pill">${done}/3</span>`}</div>
   <div class="bar"><i style="width:${Math.round(done / 3 * 100)}%"></i></div><div class="steps">
   ${step(1, st1, st1 ? t("s1ok") : t("s1"), st1 ? linkedList : chooser)}
   ${step(2, themeDone, t("s2"), `<div class="txt">${t("s2t")}${products.length > 1 ? " " + t("s2multi") : ""}</div><div class="row"><button class="btn ${st1 && !themeDone ? "pri" : ""}" id="openTheme">${t("s2b")}</button></div>`)}
   ${step(3, sheets.length > 0, t("s3"), `<div class="txt">${t("s3t")}</div><div class="row"><a class="btn" id="viewProd" ${st1 ? `href="${esc(prodUrl)}" target="_blank" rel="noopener"` : "aria-disabled=true"}>${t("s3b")} ↗</a></div>`)}</div>`;
  bindSetup();
}
function p_warnSizes() {
  const bad = products.filter((p) => !p.variants.nodes.some((v) => sizeOf(v.title)));
  return bad.length ? `<div class="banner warn" style="margin:0">${t("badLinked")} ${bad.map((p) => `<b>${esc(p.title)}</b>`).join(", ")}</div>` : "";
}
function bindSetup() {
  const root = $("setup");
  const tb = root.querySelector("table:not(.vt)");
  if (tb && $("createProd")) {
    tb.oninput = (e) => { const d = e.target.dataset; if (d.k) sizes[+d.i][d.k] = +e.target.value; };
    tb.onclick = (e) => { const i = e.target.dataset.del; if (i !== undefined && sizes.length > 1) { sizes.splice(+i, 1); renderSetup(); } };
    $("addRow").onclick = () => { const l = sizes[sizes.length - 1]; sizes.push({ w: l.w, h: l.h + 12, p: l.p + 5 }); renderSetup(); };
    $("createProd").onclick = createProduct;
  }
  if ($("smode")) $("smode").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b && b.dataset.m !== setupMode) { setupMode = b.dataset.m; renderSetup(); if (setupMode === "pick" && pickRes === null) searchProducts(); } };
  if ($("pickQ")) {
    let tm; $("pickQ").oninput = (e) => { pickQ = e.target.value; clearTimeout(tm); tm = setTimeout(searchProducts, 400); };
    $("pickQ").onkeydown = (e) => { if (e.key === "Enter") { clearTimeout(tm); searchProducts(); } };
    $("pickGo").onclick = searchProducts;
  }
  root.querySelectorAll("[data-pick]").forEach((b) => (b.onclick = () => { picked = pickRes[+b.dataset.pick]; pickFix = {}; pickPub = true; renderSetup(); }));
  root.querySelectorAll("[data-sel]").forEach((c) => (c.onchange = () => { const i = +c.dataset.sel; c.checked ? pickSel.add(i) : pickSel.delete(i); renderSetup(); }));
  if ($("pickMany")) $("pickMany").onclick = linkMany;
  if ($("pickClear")) $("pickClear").onclick = () => { pickSel.clear(); renderSetup(); };
  if ($("pickBack")) $("pickBack").onclick = () => { picked = null; renderSetup(); };
  root.querySelectorAll("[data-fx]").forEach((i) => (i.oninput = () => { const f = (pickFix[i.dataset.fx] ||= {}); f[i.dataset.k] = i.value === "" ? "" : +i.value; }));
  if ($("pickPub")) $("pickPub").onchange = (e) => (pickPub = e.target.checked);
  if ($("pickUse")) $("pickUse").onclick = linkProduct;
  if ($("addMore")) $("addMore").onclick = () => { adding = true; setupMode = "pick"; picked = null; renderSetup(); if (pickRes === null) searchProducts(); };
  if ($("addCancel")) $("addCancel").onclick = () => { adding = false; picked = null; renderSetup(); };
  root.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => goAdmin(`products/${numId(b.dataset.edit)}`)));
  root.querySelectorAll("[data-unl]").forEach((b) => (b.onclick = () => { unlinkAsk = b.dataset.unl; renderSetup(); }));
  root.querySelectorAll("[data-unl0]").forEach((b) => (b.onclick = () => { unlinkAsk = null; renderSetup(); }));
  root.querySelectorAll("[data-unl2]").forEach((b) => (b.onclick = () => unlinkProduct(b.dataset.unl2, b)));
  if ($("feeEdit")) $("feeEdit").onclick = () => { feeOpen = true; renderSetup(); };
  if ($("feeCancel")) $("feeCancel").onclick = () => { feeOpen = false; renderSetup(); };
  if ($("feeSave")) $("feeSave").onclick = saveFee;
  if ($("showGuide")) $("showGuide").onclick = () => { showGuide = true; renderSetup(); };
  if ($("hideGuide")) $("hideGuide").onclick = () => { showGuide = false; renderSetup(); };
  if ($("openStyle")) $("openStyle").onclick = () => {
    const tpl = product && product.templateSuffix ? `product.${product.templateSuffix}` : "product";
    const prev = product && product.handle ? `&previewPath=${encodeURIComponent("/products/" + product.handle)}` : "";
    window.open(`https://${shopDomain()}/admin/themes/current/editor?template=${tpl}${prev}`, "_top");
  };
  if ($("openTheme")) $("openTheme").onclick = () => {
    try { LS.setItem("dekalo_theme_" + shopDomain(), "1"); } catch (e) {}
    const tpl = product && product.templateSuffix ? `product.${product.templateSuffix}` : "product";
    const url = `https://${shopDomain()}/admin/themes/current/editor?template=${tpl}&addAppBlockId=${encodeURIComponent(apiKey())}/${BLOCK}&target=mainSection`;
    window.open(url, "_top");
  };
}
/* ---------- estilo del botón (se cambia en el editor del tema) ---------- */
function styleBox() {
  const chips = t("styList").split("|").map((x) => `<span class="tag">${esc(x)}</span>`).join(" ");
  return `<div class="feebox"><div class="fee-h"><div><b>${t("styT")}</b><span>${t("styS")}</span></div><span class="row" style="flex:none"><button class="btn" id="openStyle">${t("styB")} ↗</button></span></div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:10px">${chips}</div><div class="txt" style="margin-top:8px;font-size:13px;opacity:.8">${t("styHow")}</div></div>`;
}
/* ---------- cargo de servicio ----------
 * La tienda decide cuánto cobrar por usar el builder. Dekalo crea un producto escondido con ese precio
 * y guarda la configuración en el metafield de la app dekalo.fee (el tema la lee y el builder añade el cargo al carrito junto con la hoja). */
const FEE_DEF = { on: false, name: "", amount: 2, mode: "cart", productId: "", variantId: "" };
let fee = { ...FEE_DEF }, feeLoaded = false, feeBusy = false, feeOpen = false;
function feeBox() {
  if (!feeLoaded) return "";
  const nm = fee.name || t("feeDefName");
  if (!feeOpen) return `<div class="feebox"><div class="fee-h"><div><b>${t("feeT")}</b><span>${fee.on ? `${t("feeOnTxt")} <strong>${esc(nm)} · ${money(fee.amount)}</strong> ${fee.mode === "sheet" ? t("feePerSheet") : t("feePerCart")}` : t("feeOffTxt")}</span></div><span class="row" style="flex:none">${fee.on ? `<span class="tag ok">${t("liveTag")}</span>` : ""}<button class="btn" id="feeEdit">${fee.on ? t("feeChange") : t("feeSetup")}</button></span></div>${fee.on ? `<div class="fee-g"><span>🔒 ${t("feeGuard")}</span><button class="btn" data-fee-guard>${t("feeGuardB")}</button></div>` : ""}</div>`;
  return `<div class="feebox"><div class="fee-h"><div><b>${t("feeT")}</b><span>${t("feeHelp")}</span></div></div>
    <label class="chk"><input type="checkbox" id="feeOn" ${fee.on ? "checked" : ""}> ${t("feeToggle")}</label>
    <div class="fee-grid"><label>${t("feeName")}<input id="feeName" maxlength="60" value="${esc(nm)}"></label>
      <label>${t("feeAmount")}<input id="feeAmt" type="number" min="0.5" step="0.5" value="${+fee.amount || 2}"></label>
      <label>${t("feeMode")}<select id="feeMode"><option value="cart" ${fee.mode !== "sheet" ? "selected" : ""}>${t("feeModeCart")}</option><option value="sheet" ${fee.mode === "sheet" ? "selected" : ""}>${t("feeModeSheet")}</option></select></label></div>
    <div class="txt">${t("feeNote")}</div>
    <div class="row"><button class="btn pri" id="feeSave" ${feeBusy ? "disabled" : ""}>${feeBusy ? t("saving") : t("feeSaveB")}</button><button class="btn ghost" id="feeCancel">${t("cancel")}</button></div></div>`;
}
async function saveFee() {
  if (feeBusy) return;
  const on = $("feeOn").checked, name = ($("feeName").value || "").trim() || t("feeDefName"), amount = Math.round(+$("feeAmt").value * 100) / 100, mode = $("feeMode").value === "sheet" ? "sheet" : "cart";
  if (on && !(amount > 0)) { toast(t("feeBadAmt"), true); return; }
  feeBusy = true; renderSetup();
  try {
    let { productId, variantId } = fee;
    if (on) {
      // ¿Sigue existiendo el producto del cargo? (la tienda pudo borrarlo)
      // Estado UNLISTED: se puede añadir al carrito, pero no sale en colecciones, búsquedas ni «todos los productos».
      if (productId) { const q = await gql(`query($id:ID!){product(id:$id){id status variants(first:1){nodes{id}}}}`, { id: productId }); const pr = q.product; if (!pr) productId = variantId = ""; else variantId = pr.variants.nodes[0]?.id || ""; }
      if (!productId || !variantId) {
        const d = await gql(`mutation($input:ProductSetInput!){productSet(synchronous:true,input:$input){product{id variants(first:1){nodes{id}}} userErrors{field message}}}`, { input: {
          title: name, status: "UNLISTED", productType: "Dekalo", vendor: shopName || undefined, tags: [TAG + "-fee"],
          descriptionHtml: `<p>${esc(t("feeDesc"))}</p>`,
          productOptions: [{ name: "Title", values: [{ name: "Default Title" }] }],
          variants: [{ optionValues: [{ optionName: "Title", name: "Default Title" }], price: amount.toFixed(2), inventoryPolicy: "CONTINUE", inventoryItem: { requiresShipping: false, tracked: false } }],
          metafields: [{ namespace: "seo", key: "hidden", type: "number_integer", value: "1" }],
        } });
        const e = d.productSet.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
        productId = d.productSet.product.id; variantId = d.productSet.product.variants.nodes[0].id;
        await publishOnline(productId);
      } else {
        const r1 = await gql(`mutation($p:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$p,variants:$v){userErrors{message}}}`, { p: productId, v: [{ id: variantId, price: amount.toFixed(2) }] });
        if (r1.productVariantsBulkUpdate.userErrors.length) throw new Error(r1.productVariantsBulkUpdate.userErrors.map((x) => x.message).join("; "));
        const r2 = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){userErrors{message}}}`, { p: { id: productId, title: name, status: "UNLISTED" } });
        if (r2.productUpdate.userErrors.length) throw new Error(r2.productUpdate.userErrors.map((x) => x.message).join("; "));
      }
    }
    const next = { on, name, amount, mode, productId, variantId, v: numId(variantId || "") };
    const r = await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: [{ ownerId: instId, namespace: "dekalo", key: "fee", type: "json", value: JSON.stringify(next) }] });
    if (r.metafieldsSet.userErrors.length) throw new Error(r.metafieldsSet.userErrors.map((x) => x.message).join("; "));
    fee = next; feeOpen = false; toast(on ? t("feeSaved") : t("feeOffSaved"));
  } catch (err) { showErr(err); }
  feeBusy = false; renderSetup();
}
/* Busca productos que la tienda ya tiene (por nombre). Sin texto: los más recientes. */
async function searchProducts() {
  const q = pickQ.trim().replace(/["\\]/g, "");
  pickRes = "loading"; picked = null; pickSel.clear(); renderSetup(); focusPick();
  try {
    const d = await gql(`query($q:String){products(first:20,query:$q,sortKey:${q ? "RELEVANCE" : "UPDATED_AT"},reverse:${q ? "false" : "true"}){nodes{${PFIELDS}}}}`, { q: q ? `title:*${q}* OR ${q}` : "status:active OR status:draft" });
    pickRes = d.products.nodes.filter((p) => p.status !== "ARCHIVED" && !(p.tags || []).some((x) => x.toLowerCase() === TAG + "-fee"));
  } catch (e) { showErr(e); pickRes = []; }
  renderSetup(); focusPick();
}
function focusPick() { const i = $("pickQ"); if (i && document.activeElement !== i && pickQ) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
/* Conecta un producto existente: arregla las medidas que falten (si la tienda las escribió), le pone la etiqueta y, si se pidió, lo publica en la Tienda online. */
async function linkProduct() {
  const p = picked; if (!p || pickBusy) return;
  const one = p.options.length === 1;
  const fixes = one ? p.variants.nodes.filter((v) => !sizeOf(v.title)).map((v) => ({ v, f: pickFix[v.id] })).filter((x) => x.f && x.f.w > 0 && x.f.h > 0) : [];
  const willHave = p.variants.nodes.filter((v) => sizeOf(v.title)).length + fixes.length;
  if (!willHave) { toast(t("needOne"), true); return; }
  pickBusy = true; renderSetup();
  try {
    if (fixes.length) {
      const opt = p.options[0];
      const upd = fixes.map(({ v, f }) => { const cur = v.selectedOptions[0]?.value; const ov = opt.optionValues.find((o) => o.name === cur); return ov && { id: ov.id, name: `${f.w} x ${f.h}${formU() === "cm" ? " cm" : ""}` }; }).filter(Boolean);
      if (upd.length) {
        const r = await gql(`mutation($pid:ID!,$o:OptionUpdateInput!,$u:[OptionValueUpdateInput!]){productOptionUpdate(productId:$pid,option:$o,optionValuesToUpdate:$u){userErrors{field message}}}`, { pid: p.id, o: { id: opt.id }, u: upd });
        const e = r.productOptionUpdate.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
      }
    }
    const r = await gql(`mutation($id:ID!,$t:[String!]!){tagsAdd(id:$id,tags:$t){userErrors{message}}}`, { id: p.id, t: [TAG] });
    const e = r.tagsAdd.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
    if (!p.onlineStoreUrl && p.status === "ACTIVE" && pickPub) await publishOnline(p.id);
    toast(t("linkedOk") + " " + p.title);
    picked = null; pickRes = null; pickQ = ""; adding = false; setupMode = "new";
    await loadSetup();
  } catch (err) { showErr(err); }
  pickBusy = false; renderSetup();
}
/* Conecta varios productos a la vez (los que ya tienen medidas en sus variantes). */
async function linkMany() {
  if (pickBusy || !Array.isArray(pickRes)) return;
  const list = [...pickSel].map((i) => pickRes[i]).filter(Boolean);
  if (!list.length) return;
  pickBusy = true; renderSetup();
  let ok = 0;
  try {
    for (const p of list) {
      const r = await gql(`mutation($id:ID!,$t:[String!]!){tagsAdd(id:$id,tags:$t){userErrors{message}}}`, { id: p.id, t: [TAG] });
      const e = r.tagsAdd.userErrors; if (e.length) throw new Error(p.title + ": " + e.map((x) => x.message).join("; "));
      if (!p.onlineStoreUrl && p.status === "ACTIVE" && pickPub) await publishOnline(p.id);
      ok++;
    }
    toast(ok === 1 ? t("linkedOk") + " " + list[0].title : t("linkedN").replace("{n}", ok));
  } catch (err) { showErr(err); }
  pickSel.clear(); picked = null; pickRes = null; pickQ = ""; adding = false; setupMode = "new"; pickBusy = false;
  await loadSetup();
}
/* Quita la etiqueta de Dekalo. No borra ni cambia nada más del producto. */
async function unlinkProduct(id, b) {
  b.disabled = true;
  try {
    const r = await gql(`mutation($id:ID!,$t:[String!]!){tagsRemove(id:$id,tags:$t){userErrors{message}}}`, { id, t: [TAG] });
    const e = r.tagsRemove.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
    toast(t("unlinkedOk")); unlinkAsk = null; await loadSetup();
  } catch (err) { showErr(err); b.disabled = false; }
}
async function createProduct() {
  const b = $("createProd"); b.disabled = true; b.textContent = t("creating");
  const clean = sizes.filter((s) => s.w > 0 && s.h > 0).sort((a, b) => a.w * a.h - b.w * b.h);
  const names = clean.map((s) => `${s.w} x ${s.h}${formU() === "cm" ? " cm" : ""}`);
  const optName = lang === "es" ? "Tamaño" : "Size";
  try {
    const d = await gql(`mutation($input:ProductSetInput!){productSet(synchronous:true,input:$input){product{id} userErrors{field message}}}`, {
      input: {
        title: "DTF Gang Sheet", status: "ACTIVE", productType: "DTF Gang Sheet", tags: [TAG],
        descriptionHtml: lang === "es" ? "<p>Arma tu gang sheet: sube tus diseños y los acomodamos para ahorrar film.</p>" : "<p>Build your gang sheet: upload your designs and we arrange them to save film.</p>",
        productOptions: [{ name: optName, values: names.map((n) => ({ name: n })) }],
        variants: clean.map((s, i) => ({ optionValues: [{ optionName: optName, name: names[i] }], price: (+s.p).toFixed(2), inventoryPolicy: "CONTINUE" })),
      },
    });
    const errs = d.productSet.userErrors;
    if (errs.length) throw new Error(errs.map((e) => e.message).join("; "));
    await publishOnline(d.productSet.product.id);
    toast(t("s1done") + " DTF Gang Sheet");
    adding = false;
    await loadSetup();
  } catch (e) { showErr(e); b.disabled = false; b.textContent = t("create"); }
}
/* Publica el producto en la Tienda online para que se vea en la tienda (no solo en el admin). */
async function publishOnline(productId) {
  try {
    const p = await gql(`query{publications(first:20){nodes{id name catalog{title}}}}`);
    const pubs = p.publications.nodes;
    const online = pubs.find((x) => /online store|tienda online/i.test(x.name || (x.catalog && x.catalog.title) || "")) || pubs[0];
    if (!online) return;
    const r = await gql(`mutation($id:ID!,$in:[PublicationInput!]!){publishablePublish(id:$id,input:$in){userErrors{message}}}`, { id: productId, in: [{ publicationId: online.id }] });
    const e = r.publishablePublish.userErrors; if (e.length) console.warn("Dekalo publish:", e);
  } catch (e) { console.warn("Dekalo: no se pudo publicar en la Tienda online", e); }
}

/* ---------- planes (Shopify App Pricing, sin servidor) ---------- */
async function loadPlan() {
  try {
    const d = await gql(`query{currentAppInstallation{id activeSubscriptions{name status} billed:metafield(namespace:"dekalo",key:"billed"){value} fee:metafield(namespace:"dekalo",key:"fee"){value}}}`);
    const inst = d.currentAppInstallation; instId = inst.id;
    try { fee = { ...FEE_DEF, ...(JSON.parse(inst.fee?.value || "{}") || {}) }; } catch (e) { fee = { ...FEE_DEF }; }
    feeLoaded = true; renderSetup();
    try { billed = JSON.parse(inst.billed?.value || "{}") || {}; } catch (e) { billed = {}; }
    const sub = (inst.activeSubscriptions || []).find((s) => s.status === "ACTIVE");
    subActive = !!sub;
    const n = (sub?.name || "").toLowerCase();
    plan = !sub ? "none" : /taller|shop|studio|master/.test(n) ? "taller" : /pro/.test(n) ? "pro" : "free";
    // Guarda el plan en un dato oculto de la app (app-data metafield) que el tema lee para la marca de agua.
    const r = await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`,
      { m: [{ ownerId: inst.id, namespace: "dekalo", key: "plan", type: "single_line_text_field", value: plan }] });
    if (r.metafieldsSet.userErrors.length) throw new Error(r.metafieldsSet.userErrors.map((e) => e.message).join("; "));
  } catch (e) { showErr(e); }
  renderPlan(); renderWelcome(); renderOrders(false); renderNoPlan();
  // Sin plan activo: se lleva al comerciante a la página de planes de Shopify (una vez por sesión).
  if (PLANS_LIVE && !subActive && instId) { let seen = false; try { seen = sessionStorage.getItem("dekalo_pp") === "1"; sessionStorage.setItem("dekalo_pp", "1"); } catch (e) {} if (!seen) openPricing(); }
}
const pricingUrl = () => `https://admin.shopify.com/store/${shopDomain().replace(".myshopify.com", "")}/charges/${APP_HANDLE}/pricing_plans`;
const openPricing = () => window.open(pricingUrl(), "_top");
function renderNoPlan() {
  const el = $("noplan"); if (!el) return;
  el.innerHTML = PLANS_LIVE && !subActive && instId ? `<div class="banner warn"><b>${t("noPlanT")}</b> ${t("noPlanS")} <button class="btn pri" id="noPlanBtn" style="margin-left:8px">${t("noPlanB")}</button></div>` : "";
  const b = $("noPlanBtn"); if (b) b.onclick = openPricing;
}
function renderPlan() {
  const store = shopDomain().replace(".myshopify.com", "");
  $("plan").innerHTML = `<div class="sec-h"><div><h2>${t("planT")}</h2><p class="sub">${t("planS")}</p></div></div>
   <div class="plans">${PLANS.map((p) => `<div class="pl ${p.key === plan ? "on" : ""} ${p.best ? "best" : ""}">
     <div class="pl-h"><b>${t("nm_" + p.key)}</b>${p.key === plan ? `<span class="tag ok">${t("current")}</span>` : p.best ? `<span class="tag dark">${t("best")}</span>` : ""}</div>
     <div class="pl-p">${p.m ? `<span class="big">$${p.m}</span>${t("month")}<div class="mu">$${p.y}${t("year")} · ${t("save2")}</div>` : `<span class="big">$0</span>${t("month")}<div class="mu">${t("payAsYouSell")}</div>`}</div>
     <div class="tag" style="margin-bottom:10px">${t("trial")}</div>
     <ul>${p.feats.map((f) => `<li class="${f === "wm" || f === "fee" ? "neg" : ""}${f === "studio" || f.startsWith("lib") ? " hot" : ""}">${t("f_" + f)}${f === "studio" && estNewDate() ? ` <span class="nw">${t("isNew")}</span>` : ""}</li>`).join("")}</ul></div>`).join("")}</div>
   <div class="row" style="margin-top:12px"><button class="btn pri" id="changePlan">${t("choose")}</button></div>`;
  $("changePlan").onclick = openPricing;
}
async function exportAll(btn) {
  if (plan !== "taller") { toast(t("batchOnly"), true); return; }
  btn.disabled = true;
  for (let i = 0; i < sheets.length; i++) { const b = document.querySelector(`[data-dl="${i}"]`); if (b) await exportSheet(i, b); }
  btn.disabled = false;
}

/* ---------- comisión del plan Gratis (sin servidor) ----------
 * Se cobra una sola vez por hoja, cuando el taller la descarga para imprimir.
 * El registro vive en un metafield de la instalación de la app (lo ve solo esta app).
 * Si hay un puente de cobro configurado (USAGE_ENDPOINT), se envía el evento a Shopify App Pricing. */
async function chargeSheet(s) {
  const rate = RATES[plan] || 0;
  if (!rate || !instId || billed[s.li.id]) return;
  let fee = Math.max(0, s.total * rate);
  if (plan === "pro") { const L = billed._proFree || (billed._proFree = []); if (L.includes(s.ord.id)) fee = 0; else if (L.length < PRO_FREE_ORDERS) { L.push(s.ord.id); fee = 0; } }
  billed[s.li.id] = { f: Math.round(fee * 100) / 100, t: Date.now(), o: s.ord.id };
  const cut = Date.now() - 120 * 864e5; for (const k in billed) if (billed[k].t < cut) delete billed[k];
  try {
    await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`,
      { m: [{ ownerId: instId, namespace: "dekalo", key: "billed", type: "json", value: JSON.stringify(billed) }] });
    if (USAGE_ENDPOINT && fee > 0) {
      const tok = await SB().idToken();
      await fetch(USAGE_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ line: numId(s.li.id), cents: Math.round(fee * 100) }) });
    }
  } catch (e) { console.warn("Dekalo: comisión no registrada", e); }
  renderWelcome(); renderOrders(false);
}

/* ---------- producción (órdenes con gang sheets) ---------- */
const ready = {};
let focusOrder = null, focusLi = null, autoDone = false;
try { const u = new URLSearchParams(location.search); focusOrder = u.get("order"); focusLi = u.get("li"); } catch (e) {}
/* ---------- pestañas: Inicio, Producción, Planes, Ayuda ---------- */
const TABS = ["home", "prod", "studio", "lib", "plan", "help"];
let tab = (() => { const h = (location.hash || "").slice(1); if (focusOrder) return "prod"; if (TABS.includes(h)) return h; try { const s = sessionStorage.getItem("dekalo_tab"); if (TABS.includes(s)) return s; } catch (e) {} return "home"; })();
function setTab(k) {
  if (!TABS.includes(k)) return; tab = k;
  try { sessionStorage.setItem("dekalo_tab", k); history.replaceState(null, "", location.pathname + location.search + "#" + k); } catch (e) {}
  if (k === "studio") { estMarkSeen(); paidMark(); } renderTabs(); if (k === "studio") renderStudio(); if (k === "lib") renderLib(); window.scrollTo({ top: 0 });
}
/* Hojas pagadas desde un enlace del Estudio que la tienda todavía no ha visto (número en la pestaña Estudio). */
function paidSeen() { try { const v = JSON.parse(LS.getItem("dekalo_paid_seen_" + shopDomain()) || "null"); return Array.isArray(v) ? v : null; } catch (e) { return null; } }
function paidIds() { const since = Date.now() - 30 * 864e5; return [...new Set(sheets.filter((x) => x.files && x.files._dekalo_hoja && +new Date(x.ord.createdAt) >= since).map((x) => x.files._dekalo_hoja))]; }
function paidNew() { if (!cursor && !sheets.length) return 0; const seen = paidSeen(); if (seen === null) { paidMark(); return 0; } const s = new Set(seen); return paidIds().filter((h) => !s.has(h)).length; }
function paidMark() { try { const ids = paidIds(), old = paidSeen() || []; LS.setItem("dekalo_paid_seen_" + shopDomain(), JSON.stringify([...new Set(old.concat(ids))].slice(-300))); } catch (e) {} }
function renderTabs() {
  const pend = sheets.filter(isPending).length, paid = tab === "studio" ? 0 : paidNew();
  const lbl = { home: t("tabHome"), prod: t("tabProd"), studio: t("tabStudio"), lib: t("tabLib"), plan: t("tabPlan"), help: t("tabHelp") };
  $("tabs").innerHTML = TABS.map((k) => `<button role="tab" data-tab-go="${k}" class="${tab === k ? "on" : ""}" aria-selected="${tab === k}">${lbl[k]}${k === "prod" ? `<span class="cnt${pend ? "" : " hold"}"${pend ? "" : " aria-hidden=\"true\""}>${pend}</span>` : ""}${k === "studio" && paid ? `<span class="cnt ok" title="${t("stPaidNew")}">${paid}</span>` : k === "studio" && estNew() ? `<span class="nw">${t("isNew")}</span>` : ""}</button>`).join("");
  document.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("tab-on", el.dataset.tab === tab));
}
let filter = "todo", cursor = null, sheets = [], view = "grid", query = "", prod = {}, prodLoaded = false;
const isPrinted = (s) => !!(prod[s.li.id] && prod[s.li.id].p) || s.ord.displayFulfillmentStatus === "FULFILLED";
const isPending = (s) => !isPrinted(s);
const ICO = {
  dl: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
  ok: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  ext: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  grid: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>',
  ref: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>',
};
function ago(d) {
  const m = Math.round((Date.now() - +new Date(d)) / 6e4);
  try {
    const rtf = new Intl.RelativeTimeFormat(lang === "es" ? "es" : "en", { numeric: "auto" });
    if (m < 60) return rtf.format(-Math.max(m, 1), "minute");
    const h = Math.round(m / 60); if (h < 24) return rtf.format(-h, "hour");
    const dd = Math.round(h / 24); if (dd < 30) return rtf.format(-dd, "day");
  } catch (e) {}
  return new Date(d).toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "short", year: "numeric" });
}
const fmtLen = (inch, u) => u === "cm" ? `${(inch * 0.0254).toFixed(1)} m` : (inch >= 12 ? `${(inch / 12).toFixed(1)} ft` : `${Math.round(inch)} in`);
async function loadProd() {
  try {
    const d = await gql(`query{currentAppInstallation{prod:metafield(namespace:"dekalo",key:"prod"){value} est:metafield(namespace:"dekalo",key:"estudio"){value}}}`);
    prod = JSON.parse(d.currentAppInstallation.prod?.value || "{}") || {};
    try { estSyncIn(JSON.parse(d.currentAppInstallation.est?.value || "{}") || {}); } catch (e) { estSyncIn({}); }
  } catch (e) { prod = {}; }
  prodLoaded = true;
}
async function saveProd() {
  if (!instId) return;
  const cut = Date.now() - 180 * 864e5; for (const k in prod) if (Math.max(prod[k].p || 0, prod[k].d || 0) < cut) delete prod[k];
  try { await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: [{ ownerId: instId, namespace: "dekalo", key: "prod", type: "json", value: JSON.stringify(prod) }] }); } catch (e) { console.warn("Dekalo prod", e); }
}
function markProd(s, k, on = true) {
  const e = prod[s.li.id] || (prod[s.li.id] = {}); if (on) e[k] = Date.now(); else delete e[k];
  saveProd(); renderOrders(false); renderWelcome();
  if (k === "p") toast(on ? t("markedP") : t("markedU"));
}
/* Hojas con muchísimas copias llegan agrupadas: { f, w, h, p: [x, y, x, y…] }. Aquí se abren a una pieza por copia. */
function expandLay(l) { l.i = l.i.flatMap((o) => { if (!Array.isArray(o.p)) return [o]; const { p, ...a } = o, r = []; for (let k = 0; k + 1 < p.length; k += 2) r.push({ ...a, x: p[k], y: p[k + 1] }); return r; }); return l; }
async function loadOrders(reset = true) {
  if (reset) { cursor = null; sheets = []; renderOrders(true); if (!prodLoaded) await loadProd(); }
  try {
    const d = await gql(`query($c:String){orders(first:50,after:$c,sortKey:CREATED_AT,reverse:true){pageInfo{hasNextPage endCursor} nodes{id name createdAt displayFulfillmentStatus lineItems(first:50){nodes{id name variantTitle quantity originalTotalSet{shopMoney{amount}} customAttributes{key value}}}}}}`, { c: cursor });
    const o = d.orders;
    for (const ord of o.nodes) for (const li of ord.lineItems.nodes) {
      const attrs = Object.fromEntries((li.customAttributes || []).map((a) => [a.key, a.value]));
      if (!attrs._layout) continue;
      let lay; try { lay = expandLay(JSON.parse(attrs._layout)); } catch (e) { continue; }
      sheets.push({ ord, li, lay, files: attrs, total: +(li.originalTotalSet?.shopMoney?.amount || 0) });
    }
    cursor = o.pageInfo.hasNextPage ? o.pageInfo.endCursor : null;
  } catch (e) { showErr(e); }
  renderOrders(false); renderWelcome(); renderSetup(); renderTabs(); autoFocus();
  if (tab === "studio") { paidMark(); renderStudio(true); }
}
function autoFocus() {
  if (!focusOrder || autoDone) return;
  const idx = sheets.map((s, i) => [s, i]).filter(([s]) => numId(s.ord.id) === focusOrder && (!focusLi || numId(s.li.id) === focusLi)).map(([, i]) => i);
  if (!idx.length) { if (cursor) loadOrders(false); return; }
  autoDone = true; setTab("prod");
  (async () => { for (const i of idx) { const b = document.querySelector(`[data-dl="${i}"]`); if (b) await exportSheet(i, b); } })();
}
/* Un archivo muy pesado llega en tiras («Diseño 1 parte 2»): cuenta como un solo diseño. */
function realN(s) { return s.lay.i.filter((x) => !/ (parte|part) ([2-9]|\d\d+)$/.test(x.f)).length; }
function statusOf(s) {
  const p = prod[s.li.id] || {};
  if (s.ord.displayFulfillmentStatus === "FULFILLED") return ["ok", t("stShip")];
  if (p.p) return ["ok", t("stPrinted")];
  if (p.d) return ["", t("stDown")];
  return ["wa", t("stNew")];
}
function visible() {
  const q = query.trim().toLowerCase().replace("#", "");
  return sheets.map((s, i) => [s, i]).filter(([s]) => focusOrder ? numId(s.ord.id) === focusOrder : (filter === "todo" ? isPending(s) : filter === "hecho" ? isPrinted(s) : true) && (!q || s.ord.name.toLowerCase().replace("#", "").includes(q)));
}
function renderOrders(loading) {
  const el = $("orders"); if (!el) return;
  const pend = sheets.filter(isPending);
  const filmIn = pend.reduce((a, s) => a + (+s.lay.s[1] || 0) * s.li.quantity, 0);
  const nDes = pend.reduce((a, s) => a + realN(s) * s.li.quantity, 0);
  const vis = loading ? [] : visible();
  const empty = !sheets.length ? [t("none"), t("noneS")] : filter === "todo" ? [t("allDone"), t("allDoneS")] : filter === "hecho" ? [t("noneDone"), t("noneDoneS")] : [t("noMatch"), ""];
  el.innerHTML = `<div class="sec-h"><div><h2>${t("ordersT")}</h2><p class="sub">${t("ordersS")}</p></div>${pend.length > 1 ? `<button class="btn ${plan === "taller" ? "pri" : ""}" id="batchBtn" title="${t("batchOnly")}">${ICO.dl} ${t("batch")} (${pend.length})${plan === "taller" ? "" : " 🔒"}</button>` : ""}</div>
   <div class="kpis"><div><span>${t("kPend")}</span><b>${pend.length}</b></div><div><span>${t("kFilm")}</span><b>${fmtLen(filmIn, pend.length && pend.every((s) => s.lay.u === "cm") ? "cm" : "in")}</b></div><div><span>${t("kDes")}</span><b>${nDes}</b></div></div>
   ${focusOrder ? `<div class="focus">${t("focusT")} <b>${esc((sheets.find((s) => numId(s.ord.id) === focusOrder) || { ord: { name: "#" + focusOrder } }).ord.name)}</b> · <a href="#" id="allOrders">${t("focusAll")}</a></div>` : ""}
   <div class="toolbar"><div class="seg" id="fseg">${[["todo", `${t("fTodo")} <em>${pend.length}</em>`], ["hecho", t("fHecho")], ["all", t("all")]].map(([k, l]) => `<button data-f="${k}" class="${filter === k ? "on" : ""}">${l}</button>`).join("")}</div>
     <label class="search">${ICO.search}<input id="q" type="search" placeholder="${t("search")}" value="${esc(query)}" autocomplete="off"></label><span class="sp"></span>
     <div class="seg ic" id="vseg"><button data-v="grid" class="${view === "grid" ? "on" : ""}" title="${t("vGrid")}" aria-label="${t("vGrid")}">${ICO.grid}</button><button data-v="list" class="${view === "list" ? "on" : ""}" title="${t("vList")}" aria-label="${t("vList")}">${ICO.list}</button></div>
     <button class="btn icon" id="refresh" title="${t("refresh")}" aria-label="${t("refresh")}">${ICO.ref}</button></div>
   ${loading ? `<div class="grid"><div class="skc"></div><div class="skc"></div><div class="skc"></div></div>`
     : vis.length ? (view === "grid" ? `<div class="grid">${vis.map(([s, i]) => sheetCard(s, i)).join("")}</div>` : `<div class="list">${vis.map(([s, i]) => sheetRow(s, i)).join("")}</div>`)
     : `<div class="empty"><div class="empty-ic">${filter === "todo" && sheets.length ? ICO.ok : '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4" width="13" height="13" rx="2"/><rect x="8" y="8" width="13" height="13" rx="2"/></svg>'}</div><b>${empty[0]}</b>${empty[1]}</div>`}
   ${!loading && cursor ? `<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="more">${t("more")}</button></div>` : ""}`;
  $("fseg").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b && b.dataset.f !== filter) { filter = b.dataset.f; renderOrders(false); } };
  $("vseg").onclick = (e) => { const b = e.target.closest("[data-v]"); if (b && b.dataset.v !== view) { view = b.dataset.v; try { LS.setItem("dekalo_view", view); } catch (er) {} renderOrders(false); } };
  $("q").oninput = (e) => { query = e.target.value; const pos = e.target.selectionStart; renderOrders(false); const q = $("q"); q.focus(); try { q.setSelectionRange(pos, pos); } catch (er) {} };
  $("refresh").onclick = () => loadOrders();
  if ($("allOrders")) $("allOrders").onclick = (e) => { e.preventDefault(); focusOrder = null; renderOrders(false); };
  if ($("batchBtn")) $("batchBtn").onclick = (e) => exportAll(e.currentTarget);
  if ($("more")) $("more").onclick = () => loadOrders(false);
  if (!loading) vis.forEach(([s, i]) => drawPreview(s, i));
}
function thumbs(s) {
  const keys = [...new Set(s.lay.i.map((x) => x.f))];
  return `<div class="thumbs">${keys.slice(0, 5).map((k) => { const u = s.files[k] || ""; return `<a href="${esc(u || "#")}" target="_blank" rel="noopener" title="${esc(k)}">${u ? `<img src="${esc(u)}" alt="${esc(k)}" loading="lazy">` : ""}</a>`; }).join("")}${keys.length > 5 ? `<span>+${keys.length - 5}</span>` : ""}</div>`;
}
function sheetCard(s, i) {
  const [w, h] = s.lay.s; const b = billed[s.li.id]; const st = statusOf(s); const pr = isPrinted(s);
  return `<div class="sheet ${pr ? "done" : ""}"><div class="pv"><canvas id="pv${i}"></canvas><span class="chip">${dim(w, h, s.lay.u, "×")}</span>${s.li.quantity > 1 ? `<span class="chip q">×${s.li.quantity}</span>` : ""}</div>
   <div class="meta"><div class="t"><a href="#" data-order="${numId(s.ord.id)}">${esc(s.ord.name)}</a><span class="row" style="gap:6px">${s.files._dekalo_hoja ? `<span class="tag dark">${t("fromLink")}</span>` : ""}<span class="tag ${st[0]}">${st[1]}</span></span></div>
   <div class="mu">${ago(s.ord.createdAt)} · ${realN(s)} ${t("designs")} · ${money(s.total)}</div>
   ${s.files._calidad_aceptada ? `<div class="mu" title="${esc(s.files._calidad_aceptada)}">✓ ${t("ackOk")}</div>` : ""}
   ${thumbs(s)}
   <div class="prog" id="pg${i}"><i></i></div><div class="err" id="er${i}"></div>${saveLink(s)}
   <div class="acts"><button class="btn pri grow" data-dl="${i}">${ICO.dl} ${t("download")}</button><button class="btn icon ${pr ? "on" : ""}" data-pr="${i}" title="${pr ? t("unmark") : t("mark")}" aria-label="${pr ? t("unmark") : t("mark")}">${ICO.ok}</button><button class="btn icon" data-order="${numId(s.ord.id)}" title="${t("openOrder")}" aria-label="${t("openOrder")}">${ICO.ext}</button></div></div></div>`;
}
function sheetRow(s, i) {
  const [w, h] = s.lay.s; const st = statusOf(s); const pr = isPrinted(s);
  return `<div class="lrow ${pr ? "done" : ""}"><div class="lpv"><canvas id="pv${i}"></canvas></div>
   <div class="lmain"><a href="#" data-order="${numId(s.ord.id)}">${esc(s.ord.name)}</a><span class="mu">${dim(w, h, s.lay.u, "×")}${s.li.quantity > 1 ? ` ×${s.li.quantity}` : ""} · ${realN(s)} ${t("designs")} · ${ago(s.ord.createdAt)}${s.files._calidad_aceptada ? ` · ✓ ${t("ackOk")}` : ""}${s.files._dekalo_hoja ? ` · <b>${t("fromLink")}</b>` : ""}</span></div>
   <span class="tag ${st[0]}">${st[1]}</span>
   <button class="btn pri" data-dl="${i}">${ICO.dl}<span class="hide-s">${t("download")}</span></button>
   <button class="btn icon ${pr ? "on" : ""}" data-pr="${i}" title="${pr ? t("unmark") : t("mark")}" aria-label="${pr ? t("unmark") : t("mark")}">${ICO.ok}</button>
   <div class="prog" id="pg${i}"><i></i></div><div class="err" id="er${i}"></div>${saveLink(s)}</div>`;
}
function saveLink(s) { const r = ready[s.li.id]; return r ? `<a class="btn ok-save" href="${r.url}" download="${esc(r.name)}">${ICO.dl} ${t("saveB")}</a>` : ""; }
document.addEventListener("click", (e) => {
  const o = e.target.closest("[data-order]"); if (o) { e.preventDefault(); goAdmin(`orders/${o.dataset.order}`); return; }
  const d = e.target.closest("[data-dl]"); if (d) { exportSheet(+d.dataset.dl, d); return; }
  const p = e.target.closest("[data-pr]"); if (p) { const s = sheets[+p.dataset.pr]; markProd(s, "p", !(prod[s.li.id] && prod[s.li.id].p)); return; }
  if (e.target.closest("#seePlans")) { e.preventDefault(); setTab("plan"); return; }
  const tg = e.target.closest("[data-tab-go]"); if (tg) { e.preventDefault(); setTab(tg.dataset.tabGo); return; }
});
try { view = LS.getItem("dekalo_view") || "grid"; } catch (e) {}

/* ---------- motor de render ---------- */
const imgCache = new Map();
function loadImg(url) {
  if (!imgCache.has(url)) imgCache.set(url, new Promise((res, rej) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => rej(new Error("img")); im.src = url; }));
  return imgCache.get(url);
}
/* Para imprimir: el archivo original. Si se pide como <img>, la CDN de Shopify lo entrega comprimido (AVIF/WebP) y pierde calidad.
   Con fetch (acepta cualquier tipo) llega tal como lo subió el cliente. La vista previa sí usa la versión liviana. */
async function loadOrig(url) {
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(url, { headers: { Accept: "*/*" }, cache: "no-store" }); if (!r.ok) throw new Error("img");
      const b = await r.blob(); if (!b.size || /avif/i.test(b.type)) throw new Error("img");
      const u = URL.createObjectURL(b);
      try { const im = new Image(); im.src = u; await im.decode(); return im; } finally { setTimeout(() => URL.revokeObjectURL(u), 60000); }
    } catch (e) { await new Promise((z) => setTimeout(z, 700 * (k + 1))); }
  }
  throw new Error("img");
}
async function origsFor(s) { const out = {}; for (const k of new Set(s.lay.i.map((x) => x.f))) { const u = s.files[k]; if (!u) throw new Error("missing " + k); out[k] = await loadOrig(u.startsWith("//") ? "https:" + u : u); } return out; }
async function imagesFor(s) { const out = {}; for (const k of new Set(s.lay.i.map((x) => x.f))) { const u = s.files[k]; if (!u) throw new Error("missing " + k); out[k] = await loadImg(u.startsWith("//") ? "https:" + u : u); } return out; }
function bbox(it) { const a = (it.r || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); const bw = it.w * c + it.h * s, bh = it.w * s + it.h * c; return { y: it.y - bh / 2, h: bh }; }
function drawItem(ctx, it, img, sc) { ctx.save(); ctx.translate(it.x * sc, it.y * sc); ctx.rotate((it.r || 0) * Math.PI / 180); ctx.scale(it.fx ? -1 : 1, it.fy ? -1 : 1); ctx.drawImage(img, -it.w * sc / 2, -it.h * sc / 2, it.w * sc, it.h * sc); ctx.restore(); }
async function drawPreview(s, i) {
  const c = $("pv" + i); if (!c) return; const [w, h] = s.lay.s; const sc = Math.min(280 / w, 300 / h); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
  const x = c.getContext("2d");
  try { const imgs = await imagesFor(s); for (const it of s.lay.i) drawItem(x, it, imgs[it.f], sc); }
  catch (e) { x.fillStyle = "#ddd"; for (const it of s.lay.i) { x.save(); x.translate(it.x * sc, it.y * sc); x.rotate((it.r || 0) * Math.PI / 180); x.fillRect(-it.w * sc / 2, -it.h * sc / 2, it.w * sc, it.h * sc); x.restore(); } }
}
const CRC = (() => { const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } return T; })();
const crc32 = (ps) => { let c = -1; for (const p of ps) for (let i = 0; i < p.length; i++) c = CRC[(c ^ p[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const u32 = (v) => new Uint8Array([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
const chunk = (ty, d) => { const b = new TextEncoder().encode(ty); return [u32(d.length), b, d, u32(crc32([b, d]))]; };
async function encodePNG(W, H, dpi, stripH, strip, prog) {
  const cs = new CompressionStream("deflate"), w = cs.writable.getWriter(), r = cs.readable.getReader(), parts = [];
  const pump = (async () => { for (;;) { const x = await r.read(); if (x.done) break; parts.push(x.value); } })();
  const RL = W * 4 + 1;
  for (let y = 0; y < H; y += stripH) { const h = Math.min(stripH, H - y); const d = await strip(y, h); const raw = new Uint8Array(RL * h); for (let i = 0; i < h; i++) raw.set(d.subarray(i * W * 4, (i + 1) * W * 4), i * RL + 1); await w.write(raw); prog((y + h) / H); await new Promise((z) => setTimeout(z)); }
  await w.close(); await pump;
  const ih = new Uint8Array(13); ih.set(u32(W)); ih.set(u32(H), 4); ih[8] = 8; ih[9] = 6;
  const pm = Math.round(dpi / 0.0254), ph = new Uint8Array(9); ph.set(u32(pm)); ph.set(u32(pm), 4); ph[8] = 1;
  const out = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), ...chunk("IHDR", ih), ...chunk("pHYs", ph)];
  for (const p of parts) out.push(...chunk("IDAT", p));
  out.push(...chunk("IEND", new Uint8Array(0)));
  return new Blob(out, { type: "image/png" });
}
async function exportSheet(i, btn) {
  const s = sheets[i]; const pg = $("pg" + i), bar = pg.querySelector("i"), er = $("er" + i); er.textContent = "";
  if (PLANS_LIVE && !subActive) { er.textContent = t("needPlan"); toast(t("needPlan"), true); return; }
  if (!(prod[s.li.id] && prod[s.li.id].d) && usedThisMonth() >= LIMITS[plan]) { er.textContent = t("limitHit"); toast(t("limitHit"), true); return; }
  btn.disabled = true; const old = btn.textContent; btn.textContent = t("generating"); pg.classList.add("show"); bar.style.width = "0";
  try {
    const imgs = await origsFor(s);
    const dpi = 300, [w, h] = s.lay.s, W = Math.round(w * dpi), H = Math.round(h * dpi), sh = Math.max(16, Math.min(1024, Math.floor(16e6 / W)));
    const cv = document.createElement("canvas"); cv.width = W; cv.height = sh; const x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
    const B = s.lay.i.map((it) => [it, bbox(it)]);
    const blob = await encodePNG(W, H, dpi, sh, async (y0, hh) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, sh);
      for (const [it, b] of B) { if ((b.y + b.h) * dpi < y0 || b.y * dpi > y0 + hh) continue; x.setTransform(1, 0, 0, 1, 0, -y0); drawItem(x, it, imgs[it.f], dpi); }
      x.setTransform(1, 0, 0, 1, 0, 0); return x.getImageData(0, 0, W, hh).data;
    }, (p) => { bar.style.width = Math.round(p * 100) + "%"; });
    const name = `${s.ord.name.replace(/[^\w-]/g, "")}_${dim(w, h, s.lay.u, "x").replace(" ", "")}_300dpi${s.li.quantity > 1 ? "_x" + s.li.quantity : ""}.png`;
    const url = URL.createObjectURL(blob); if (ready[s.li.id]) URL.revokeObjectURL(ready[s.li.id].url); ready[s.li.id] = { url, name };
    try { const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); } catch (er2) {}
    toast(t("saveT"));
    chargeSheet(s);
    markProd(s, "d");
  } catch (e) {
    er.textContent = e && e.message === "img" ? t("corsErr") : (e.message || String(e));
    $("fl" + i)?.classList.add("show");
  } finally { btn.disabled = false; btn.textContent = old; setTimeout(() => pg.classList.remove("show"), 800); }
}

/* ---------- ayuda ---------- */
/* ---------- reseñas (App Bridge Reviews API) ---------- */
// La ventana oficial de Shopify solo se abre si la tienda puede reseñar (límites de Shopify); si no, se abre la ficha del App Store.
const REVIEW_URL = `https://apps.shopify.com/${APP_HANDLE}/reviews`;
let revMode = "";
const revKey = () => "dekalo_rev_" + shopDomain();
function revState() { try { return JSON.parse(LS.getItem(revKey()) || "{}") || {}; } catch (e) { return {}; } }
function revSave(o) { try { LS.setItem(revKey(), JSON.stringify({ ...revState(), ...o })); } catch (e) {} }
function renderReview() {
  const el = $("review"); if (!el) return;
  const st = revState();
  // Se pide en un buen momento: con el builder conectado y al menos una hoja vendida o descargada. Nunca al abrir la app por primera vez.
  const ready = products.length > 0 && (sheets.length > 0 || usedThisMonth() > 0);
  const snoozed = st.later && Date.now() - st.later < 14 * 864e5;
  if (!ready || st.done || (snoozed && !revMode)) { el.innerHTML = ""; return; }
  el.innerHTML = revMode === "bad"
    ? `<div class="rev"><span class="stars">✉︎</span><div class="rtx"><b>${t("revBadT")}</b><span>${t("revBadS")}</span></div><div class="row"><a class="btn pri" href="https://dekalo.divine-dust-049c.workers.dev/support" target="_blank" rel="noopener" data-rev="later">${t("contactB")}</a><button class="btn ghost" data-rev="later">${t("revLater")}</button></div></div>`
    : `<div class="rev"><span class="stars">★★★★★</span><div class="rtx"><b>${t("revT")}</b><span>${t("revS")}</span></div><div class="row"><button class="btn pri" data-rev="yes">${t("revYes")}</button><button class="btn" data-rev="no">${t("revNo")}</button><button class="btn ghost" data-rev="later">${t("revLater")}</button></div></div>`;
}
async function askReview() {
  let shown = false;
  try {
    const r = await SB()?.reviews?.request?.();
    if (r && r.success) shown = true;
    else if (r && r.code === "already-reviewed") { revSave({ done: Date.now() }); toast(t("revThanks")); renderReview(); return; }
    else if (r) console.info("Dekalo reseña:", r.code, r.message);
  } catch (e) { console.warn("Dekalo reseña", e); }
  if (!shown) window.open(REVIEW_URL, "_blank", "noopener");
  revSave({ done: Date.now() }); revMode = ""; renderReview();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-rev]"); if (!b) return;
  const k = b.dataset.rev;
  if (k === "yes" || k === "ask") { e.preventDefault(); askReview(); }
  else if (k === "no") { e.preventDefault(); revMode = "bad"; renderReview(); }
  else if (k === "later") { if (b.tagName !== "A") e.preventDefault(); revSave({ later: Date.now() }); revMode = ""; renderReview(); }
});
function renderHelp() {
  $("help").innerHTML = `<div class="help-grid"><div><h2>${t("helpT")}</h2>${[8, 9, 1, 2, 3, 4, 10, 5, 6, 7].map((n) => `<details><summary>${t("q" + n)}</summary><p>${t("a" + n)}</p></details>`).join("")}</div>
   <div class="contact"><div class="logo sm">${LOGO}</div><b>${t("contactT")}</b><p>${t("contactS")}</p><div class="row"><a class="btn" href="https://dekalo.divine-dust-049c.workers.dev/support" target="_blank" rel="noopener">${t("contactB")}</a><button class="btn" data-rev="ask">★ ${t("revBtn")}</button></div></div></div>`;
}
function showErr(e) { $("banner").innerHTML = `<div class="banner err">${t("apiErr")} ${esc(e.message || e)}</div>`; }
const LOGO = document.querySelector(".logo")?.innerHTML || "";


/* ---------- estudio: la tienda monta hojas para sus propios pedidos ---------- */
// El builder del estudio vive en el servidor de Dekalo (estudio.js) y se carga solo al usarlo.
// Cada hoja nueva cuenta una vez en el límite del mes (se guarda en `prod` con la clave "est:<id>").
const ESTUDIO_JS = "https://dekalo.divine-dust-049c.workers.dev/estudio.js?v=8";
let estLoad = null, estList = null, estBusy = false, estFetch = false;
// «Nuevo»: sale hasta que la tienda entra al Estudio, y en todos lados se quita el 1-feb-2027.
const EST_NEW_END = Date.parse("2027-02-01T00:00:00-04:00");
const estNewDate = () => Date.now() < EST_NEW_END;
function estSeen() { try { return LS.getItem("dekalo_est_seen_" + shopDomain()) === "1"; } catch (e) { return false; } }
function estMarkSeen() { try { if (!estSeen()) { LS.setItem("dekalo_est_seen_" + shopDomain(), "1"); renderTabs(); } } catch (e) {} }
const estNew = () => estNewDate() && !estSeen();
function loadEstudio() {
  if (window.DekaloEstudio) return Promise.resolve(window.DekaloEstudio);
  return estLoad || (estLoad = new Promise((res, rej) => {
    const sc = document.createElement("script"); sc.src = ESTUDIO_JS; sc.async = true;
    sc.onload = () => window.DekaloEstudio ? res(window.DekaloEstudio) : rej(new Error("estudio"));
    sc.onerror = () => { estLoad = null; sc.remove(); rej(new Error("estudio")); };
    document.head.appendChild(sc);
  }));
}
const estKey = (id) => "est:" + id;
function estMonth() { const m = new Date(); m.setDate(1); m.setHours(0, 0, 0, 0); return Object.entries(typeof prod === "object" ? prod : {}).filter(([k, e]) => k.startsWith("est:") && (e.d || 0) >= +m); }
function estSizes() {
  const out = [];
  (products || []).forEach((p) => (p.variants?.nodes || []).forEach((v) => { const z = sizeOf(v.title); if (z) out.push(z); }));
  return out.length ? out.concat((shopU() === "cm" ? [30, 60, 90, 120, 150, 300].map(r2i) : [12, 24, 36, 48, 60, 120]).map((h) => ({ w: out[0].w, h }))) : [];
}
function estCanDownload(info) {
  if (PLANS_LIVE && !subActive) return { ok: false, msg: t("needPlan") };
  if (info && info.id && prod[estKey(info.id)]) return { ok: true };
  if (usedThisMonth() >= LIMITS[plan]) return { ok: false, msg: t("limitHit") };
  return { ok: true };
}
/* Recientes, precios y tamaños propios del Estudio sincronizados en la cuenta de la tienda (metafield dekalo.estudio, máx. 100 KB).
   Los diseños y el PNG se quedan en el aparato donde se montó la hoja; los otros aparatos ven la hoja, su enlace y si ya la pagaron. */
let estSync = null, estSyncLast = "", estSyncT = 0;
const thumbCache = new Map();
const lsKey = (k) => `dekalo-estudio-${k}-` + shopDomain();
function lsGet(k, d) { try { return JSON.parse(LS.getItem(lsKey(k)) || "null") || d; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(lsKey(k), JSON.stringify(v)); } catch (e) {} }
function estSyncIn(r) {
  estSync = { list: Array.isArray(r.list) ? r.list : [], x: Array.isArray(r.x) ? r.x : [], prices: r.prices && typeof r.prices === "object" ? r.prices : {}, sizes: Array.isArray(r.sizes) ? r.sizes : [] };
  estSyncLast = JSON.stringify(estSync);
  lsSet("prices", Object.assign({}, estSync.prices, lsGet("prices", {})));
  const seen = new Set(), sz = [];
  lsGet("sizes", []).concat(estSync.sizes).forEach((z) => { const k = `${+z.w}x${+z.h}`; if (+z.w > 0 && +z.h > 0 && !seen.has(k)) { seen.add(k); sz.push({ w: +z.w, h: +z.h }); } });
  lsSet("sizes", sz.slice(-20));
}
function smallThumb(r) {
  if (!/^data:image\/png;base64,/.test(r.thumb || "")) return Promise.resolve(r.thumb || "");
  if (thumbCache.has(r.id)) return thumbCache.get(r.id);
  const p = new Promise((res) => { const i = new Image(); i.onload = () => { try { const k = 56 / Math.max(i.width, i.height), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const w = c.toDataURL("image/webp", 0.6); res(/^data:image\/webp/.test(w) ? w : c.toDataURL("image/png")); } catch (e) { res(""); } }; i.onerror = () => res(""); i.src = r.thumb; });
  thumbCache.set(r.id, p); return p;
}
function estMerge(local) {
  const x = new Set((estSync && estSync.x) || []), by = new Map(), now = Date.now();
  ((estSync && estSync.list) || []).forEach((r) => { if (!r || !r.id || x.has(r.id)) return; by.set(r.id, { id: r.id, name: r.n || "", w: r.w, h: r.h, d: r.d || 0, thumb: r.th || "", url: "", file: "", link: r.ex > now ? r.lk || "" : "", lkAll: r.lk || "", linkExp: r.ex || 0, hoja: r.hj || "", sent: !!r.lk, msg: r.m || "", editable: false, remote: true }); });
  (local || []).forEach((r) => {
    if (x.has(r.id)) return; const o = by.get(r.id), m = Object.assign({}, r, { remote: false, lkAll: r.linkAll || r.link || "" });
    if (o && (o.linkExp || 0) > (r.linkExp || 0)) Object.assign(m, { link: o.link, lkAll: o.lkAll, linkExp: o.linkExp, hoja: o.hoja, sent: o.sent, msg: o.msg || m.msg });
    if (!m.thumb && o) m.thumb = o.thumb;
    by.set(r.id, m);
  });
  return [...by.values()].sort((a, b) => (b.d || 0) - (a.d || 0)).slice(0, 30);
}
function estSyncSave() {
  if (!estSync || !instId) return;
  clearTimeout(estSyncT);
  estSyncT = setTimeout(async () => {
    const list = await Promise.all((estList || []).map(async (r) => ({ id: r.id, n: String(r.name || "").slice(0, 60), w: r.w, h: r.h, d: r.d, lk: r.lkAll || "", ex: r.linkExp || 0, hj: r.hoja || "", m: String(r.msg || "").slice(0, 300), th: r.remote ? r.thumb || "" : await smallThumb(r) })));
    const out = { v: 1, list, x: (estSync.x || []).slice(-100), prices: lsGet("prices", {}), sizes: lsGet("sizes", []).slice(-20) };
    let js = JSON.stringify(out);
    for (let i = list.length - 1; js.length > 100000 && i >= 0; i--) { list[i].th = ""; js = JSON.stringify(out); }
    if (js.length > 100000) { out.list = list.slice(0, 15); js = JSON.stringify(out); }
    const cmp = JSON.stringify({ list: out.list, x: out.x, prices: out.prices, sizes: out.sizes });
    if (cmp === estSyncLast) return;
    try {
      const r = await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: [{ ownerId: instId, namespace: "dekalo", key: "estudio", type: "json", value: js }] });
      if (!(r.metafieldsSet.userErrors || []).length) { estSyncLast = cmp; estSync = { list: out.list, x: out.x, prices: out.prices, sizes: out.sizes }; }
      else console.warn("Dekalo estudio sync", r.metafieldsSet.userErrors);
    } catch (e) { console.warn("Dekalo estudio sync", e); }
  }, 600);
}
async function refreshEstList() {
  let local = null;
  try { const E = await loadEstudio(); local = await E.list(shopDomain()); } catch (e) {}
  if (!prodLoaded) await loadProd();
  const x = new Set((estSync && estSync.x) || []);
  if (local && x.size) { const gone = local.filter((r) => x.has(r.id)); if (gone.length) { try { const E = await loadEstudio(); for (const r of gone) await E.remove(shopDomain(), r.id); } catch (e) {} } }
  estList = estMerge(local || []);
  renderStudio(true);
  estSyncSave();
}
async function openEstudio(edit, mode, remote) {
  if (estBusy) return; estBusy = true;
  const b = document.querySelector("#studio [data-est-go]"); const old = b ? b.innerHTML : "";
  if (b) { b.disabled = true; b.textContent = t("stLoading"); }
  try {
    if (lib === null) { lib = false; await libLoad(); }
    const E = await loadEstudio();
    await E.open({
      shop: shopDomain(), lang, plan: plan === "none" ? "free" : plan, shopName: shopName || "Dekalo", sizes: estSizes(), unit: shopU(), edit, mode, remote, currency, getToken: () => SB().idToken(),
      products: (products || []).map((p) => ({ title: p.title, url: p.onlineStoreUrl || `https://${shopDomain()}/products/${p.handle}`, variants: (p.variants?.nodes || []).map((v) => ({ id: numId(v.id), price: v.price, ...(sizeOf(v.title) || {}) })).filter((v) => v.w) })),
      onLink: () => { toast(t("stLinkOk")); refreshEstList(); },
      customVariant,
      library: libForBuilder(),
      onBefore: async (info) => { const r = estCanDownload(info); if (!r.ok) toast(r.msg, true); return r; },
      onSaved: (r) => {
        const k = estKey(r.id);
        if (r.isNew || !prod[k]) prod[k] = { d: Date.now(), e: 1, n: String(r.name || "").slice(0, 60), w: r.w, h: r.h };
        else prod[k].n = String(r.name || "").slice(0, 60);
        saveProd(); toast(t("stSaved")); renderWelcome(); refreshEstList();
      },
      onClose: () => refreshEstList(),
    });
  } catch (e) { toast(remote ? t("stRemoteErr") : t("stLoadErr"), true); }
  finally { estBusy = false; if (b) { b.disabled = false; b.innerHTML = old; } }
}

/* Enlace de pago con cualquier tamaño: si el tamaño no está a la venta, se crea solo para ese enlace en un producto
   oculto «Hoja a medida» (etiqueta dekalo-medida, oculto de buscadores). Los tamaños de más de 6 días se borran solos. */
const MEDIDA_TAG = "dekalo-medida";
async function medidaProduct() {
  const q = `query{products(first:1,query:"tag:'${MEDIDA_TAG}'"){nodes{id handle onlineStoreUrl tags options{name} variants(first:100){nodes{id createdAt}}}}}`;
  let d = await gql(q);
  let p = (d.products.nodes || []).find((x) => (x.tags || []).includes(MEDIDA_TAG));
  if (!p) {
    const optName = lang === "es" ? "Tamaño" : "Size", base = products[0] || {};
    const r = await gql(`mutation($input:ProductSetInput!){productSet(synchronous:true,input:$input){product{id} userErrors{field message}}}`, {
      input: {
        title: lang === "es" ? "Hoja a medida" : "Custom sheet", status: "ACTIVE", productType: "DTF Gang Sheet", tags: [MEDIDA_TAG], templateSuffix: base.templateSuffix || null,
        descriptionHtml: lang === "es" ? "<p>Hoja preparada por la tienda para tu pedido.</p>" : "<p>Sheet prepared by the shop for your order.</p>",
        productOptions: [{ name: optName, values: [{ name: "22 x 12 · base" }] }],
        variants: [{ optionValues: [{ optionName: optName, name: "22 x 12 · base" }], price: "999.00", inventoryPolicy: "DENY", inventoryItem: { tracked: true } }],
        metafields: [{ namespace: "seo", key: "hidden", type: "number_integer", value: "1" }],
      },
    });
    const e = r.productSet.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
    await publishOnline(r.productSet.product.id);
    d = await gql(q); p = (d.products.nodes || []).find((x) => (x.tags || []).includes(MEDIDA_TAG));
    if (!p) throw new Error("medida");
  }
  return { id: p.id, url: p.onlineStoreUrl || `https://${shopDomain()}/products/${p.handle}`, opt: (p.options[0] || {}).name || "Title", variants: p.variants.nodes };
}
async function customVariant({ w, h, price }) {
  const m = await medidaProduct();
  const tag = Math.random().toString(36).slice(2, 7);
  const r = await gql(`mutation($p:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkCreate(productId:$p,variants:$v){productVariants{id} userErrors{field message}}}`,
    { p: m.id, v: [{ optionValues: [{ optionName: m.opt, name: `${shopU() === "cm" ? `${cm1(w)} x ${cm1(h)} cm` : `${w} x ${h}`} · ${tag}` }], price: (+price).toFixed(2), inventoryPolicy: "CONTINUE", inventoryItem: { tracked: false } }] });
  const e = r.productVariantsBulkCreate.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
  const nv = r.productVariantsBulkCreate.productVariants[0].id;
  const old = m.variants.filter((v) => Date.now() - new Date(v.createdAt) > 6 * 864e5).map((v) => v.id).filter((id) => id !== nv);
  if (old.length) gql(`mutation($p:ID!,$ids:[ID!]!){productVariantsBulkDelete(productId:$p,variantsIds:$ids){userErrors{message}}}`, { p: m.id, ids: old }).catch((er) => console.warn("Dekalo: limpieza de tamaños", er));
  return { id: numId(nv), url: m.url };
}
const EST_IC = {
  edit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
  dl: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><path d="m6 10 6 6 6-6"/><path d="M4 20h16"/></svg>',
  del: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  link: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  dup: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.4A9 9 0 1 1 21 12z"/></svg>',
  renew: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.9-3.5L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.9 3.5L20 15"/><path d="M20 20v-5h-5"/></svg>',
};
/* Estado del enlace de cada hoja de Recientes: pagada (hay orden con su _dekalo_hoja), vence pronto (<24 h) o vencido. */
const estCanOpen = (r) => r.editable || (r.remote && r.link && /^[a-z2-9]{10}$/.test(r.hoja || ""));
function estOpenRow(id, mode) {
  const r = (estList || []).find((x) => x.id === id); if (!r) return;
  if (r.editable) return openEstudio(id, mode);
  if (!estCanOpen(r)) return toast(t("stRemoteErr"), true);
  toast(t("stFetching"));
  return openEstudio(null, mode, { id: r.id, hoja: r.hoja, name: r.name, d: r.d, link: r.lkAll || r.link, linkExp: r.linkExp, msg: r.msg });
}
function estState(r, paidBy) {
  const ord = r.hoja && paidBy.get(r.hoja);
  if (ord) return { k: "paid", ord };
  if (r.link && r.linkExp - Date.now() < 864e5) return { k: "soon" };
  if (r.sent && !r.link) return { k: "exp" };
  return { k: r.link ? "live" : "" };
}
function estArt() {
  // Mini hoja de muestra: diseños acomodados en una tira de film.
  return `<div class="st-art" aria-hidden="true"><div class="st-film">
    <i style="left:8%;top:7%;width:38%;height:22%;border-radius:10px"></i><i style="left:52%;top:7%;width:40%;height:14%;border-radius:40px"></i>
    <i style="left:52%;top:25%;width:18%;height:18%;border-radius:50%"></i><i style="left:74%;top:25%;width:18%;height:18%;border-radius:6px"></i>
    <i style="left:8%;top:33%;width:38%;height:30%;border-radius:6px 30px 6px 30px"></i><i style="left:52%;top:47%;width:40%;height:16%;border-radius:8px"></i>
    <i class="ln" style="left:8%;top:68%;width:84%;height:7%"></i><i style="left:8%;top:80%;width:26%;height:13%;border-radius:50%"></i><i style="left:38%;top:80%;width:54%;height:13%;border-radius:8px"></i>
  </div><span class="st-dpi">300 DPI</span></div>`;
}
function renderStudio(fromList) {
  const pr = $("stPromo");
  if (pr) pr.innerHTML = !estNew() ? "" : `<div class="st-promo"><span class="st-pi">${EST_IC.plus}</span><div><b>${t("prT")} <span class="nw">${t("isNew")}</span></b><span>${t("prS")}</span></div><button class="btn pri" data-tab-go="studio">${t("prB")}</button></div>`;
  const el = $("studio"); if (!el) return;
  if (tab === "studio") estMarkSeen();
  if (tab === "studio" && estList === null && !estFetch) { estFetch = true; refreshEstList(); }
  const mine = estMonth(), used = usedThisMonth(), lim = LIMITS[plan], unl = !isFinite(lim);
  const pct = unl ? 0 : Math.min(100, Math.round(used / Math.max(1, lim) * 100));
  const ids = new Set((estList || []).map((r) => r.id));
  const other = mine.filter(([k]) => !ids.has(k.slice(4))).length;
  const list = estList || [];
  const paidBy = new Map(); (typeof sheets !== "undefined" ? sheets : []).forEach((x) => { const h = x.files && x.files._dekalo_hoja; if (h && !paidBy.has(h)) paidBy.set(h, x.ord); });
  const lkSince = Date.now() - 30 * 864e5, lk = (typeof sheets !== "undefined" ? sheets : []).filter((x) => x.files && x.files._dekalo_hoja && +new Date(x.ord.createdAt) >= lkSince);
  el.innerHTML = `<div class="st-hero">
     <div class="st-copy"><div class="eyebrow">${t("stEy")}${estNewDate() ? ` <span class="nw dark">${t("isNew")}</span>` : ""}</div>
       <h1>${t("stT")}</h1><p>${t("stS")}</p>
       <div class="st-b"><span>${t("stB1")}</span><span>${t("stB2")}</span><span>${t("stB3")}</span><span>${t("stB4")}</span></div>
       <button class="btn st-go" data-est-go>${EST_IC.plus}${t("stGo")}</button></div>
     ${estArt()}
   </div>
   <div class="st-kpis">
     <div><span>${t("stMonth")}</span><b>${mine.length}</b></div>
     <div><span>${t("stLinkSales")}</span><b>${money(lk.reduce((a, x) => a + x.total, 0))}</b><i>${lk.length} ${lk.length === 1 ? t("stLinkN1") : t("stLinkN")}</i></div>
     <div><span>${t("stPlanUse")}</span><b>${used}${unl ? "" : ` <em>/ ${lim}</em>`}</b>${unl ? `<i>${t("stUnl")}</i>` : `<div class="bar sm"><i style="width:${pct}%"></i></div>`}</div>
   </div>
   <div class="card st-rec"><div class="sec-h"><div><h2>${t("stRecent")}</h2><p class="sub">${t("stRecentS")}</p></div></div>
   ${estList === null ? `<div class="skel" style="height:56px"></div>` : list.length ? `<div class="st-list">${list.map((r) => `<div class="st-row">
       <div class="st-th" aria-hidden="true">${/^data:image\/(png|webp);base64,/.test(r.thumb || "") ? `<img src="${r.thumb}" alt="">` : `<i></i>`}</div>
       <div class="st-m"><b>${esc(r.name || "—")}</b><span>${dim(r.w, r.h, shopU())} · ${ago(r.d)}${r.remote ? ` · ${t("stElse")}` : ""}${(() => { const st = estState(r, paidBy), dt = new Date(r.linkExp).toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "short" });
         return st.k === "paid" ? ` · <em class="st-st ok">✓ ${t("stPaid")} · ${esc(st.ord.name)}</em>` : st.k === "soon" ? ` · <em class="st-st wa">${t("stSoon")} · ${dt}</em>` : st.k === "exp" ? ` · <em class="st-st">${t("stExpired")}</em>` : st.k === "live" ? ` · <em class="st-lk">${t("stLinkTag")} · ${t("stVence")} ${dt}</em>` : ""; })()}</span></div>
       ${(() => { const st = estState(r, paidBy); return st.k === "paid" ? `<span class="tag ok">${t("stPaid")}</span>` : st.k === "soon" ? `<span class="tag wa">${t("stSoon")}</span>` : `<span class="tag">${t("stEy")}</span>`; })()}
       <div class="st-a">${(() => { const st = estState(r, paidBy);
         if (st.k === "paid") return `<button class="btn st-cp" data-est-paid="${esc(st.ord.name)}" title="${t("stSeeProd")}">${ICO.ok}<span>${t("stSeeProd")}</span></button>`;
         if (st.k === "soon") return `<button class="btn st-cp" data-est-wa="${esc(((r.msg ? r.msg + " " : "") + r.link))}" title="${t("stResend")}">${EST_IC.wa}<span>${t("stResendS")}</span></button>${estCanOpen(r) ? `<button class="btn icon" data-est-renew="${esc(r.id)}" title="${t("stRenew")}" aria-label="${t("stRenew")}">${EST_IC.renew}</button>` : ""}`;
         if (st.k === "exp" && r.editable) return `<button class="btn st-cp" data-est-renew="${esc(r.id)}" title="${t("stRenew")}">${EST_IC.renew}<span>${t("stRenew")}</span></button>`;
         if (st.k === "live") return `<button class="btn st-cp" data-est-link="${esc(r.link)}" title="${t("stCopyLink")}">${EST_IC.link}<span>${t("stCopyLink")}</span></button>`;
         return ""; })()}${estCanOpen(r) ? `<button class="btn icon" data-est-edit="${esc(r.id)}" title="${t("stEdit")}" aria-label="${t("stEdit")}">${EST_IC.edit}</button><button class="btn icon" data-est-dup="${esc(r.id)}" title="${t("stDup")}" aria-label="${t("stDup")}">${EST_IC.dup}</button>` : ""}${/^blob:/.test(r.url || "") ? `<a class="btn icon pri" href="${esc(r.url)}" download="${esc(r.file || "hoja_300dpi.png")}" title="${t("stDl")}" aria-label="${t("stDl")}">${EST_IC.dl}</a>` : ""}<button class="btn icon ghost" data-est-del="${esc(r.id)}" title="${t("stDel")}" aria-label="${t("stDel")}">${EST_IC.del}</button></div>
     </div>`).join("")}</div>` : `<div class="empty"><div class="empty-ic">${EST_IC.plus}</div><b>${t("stEmptyT")}</b>${t("stEmptyS")}<div class="row" style="justify-content:center;margin-top:12px"><button class="btn pri" data-est-go>${t("stGo")}</button></div></div>`}
   ${other ? `<p class="mu" style="margin:10px 0 0">${t("stOther")} ${other}</p>` : ""}</div>`;
}
document.addEventListener("click", async (e) => {
  const go = e.target.closest("[data-est-go]"); if (go) { e.preventDefault(); openEstudio(); return; }
  const ed = e.target.closest("[data-est-edit]"); if (ed) { e.preventDefault(); estOpenRow(ed.dataset.estEdit); return; }
  const du = e.target.closest("[data-est-dup]"); if (du) { e.preventDefault(); estOpenRow(du.dataset.estDup, "copy"); return; }
  const rn = e.target.closest("[data-est-renew]"); if (rn) { e.preventDefault(); estOpenRow(rn.dataset.estRenew, "send"); return; }
  const wa = e.target.closest("[data-est-wa]"); if (wa) { e.preventDefault(); window.open("https://wa.me/?text=" + encodeURIComponent(wa.dataset.estWa), "_blank", "noopener"); return; }
  const pd = e.target.closest("[data-est-paid]"); if (pd) { e.preventDefault(); filter = "all"; query = pd.dataset.estPaid; setTab("prod"); renderOrders(false); return; }
  const lk = e.target.closest("[data-est-link]");
  if (lk) { e.preventDefault(); const v = lk.dataset.estLink; const done = () => toast(t("stCopied")); try { await navigator.clipboard.writeText(v); done(); } catch (er) { const i = document.createElement("textarea"); i.value = v; document.body.appendChild(i); i.select(); try { document.execCommand("copy"); } catch (e2) {} i.remove(); done(); } return; }
  const dl = e.target.closest("[data-est-dl]");
  if (dl) { e.preventDefault(); try { const E = await loadEstudio(); if (!(await E.download(shopDomain(), dl.dataset.estDl))) toast(t("stNoFile"), true); } catch (er) { toast(t("stLoadErr"), true); } return; }
  const dd = e.target.closest("[data-est-del]");
  if (dd) { e.preventDefault(); if (!dd.classList.contains("arm")) { dd.classList.add("arm"); dd.innerHTML = t("stDelQ2"); setTimeout(() => { if (dd.isConnected) { dd.classList.remove("arm"); dd.innerHTML = EST_IC.del; } }, 3500); return; } const id = dd.dataset.estDel; if (estSync) { estSync.x = (estSync.x || []).filter((v) => v !== id).concat([id]).slice(-100); estSync.list = (estSync.list || []).filter((r) => r.id !== id); estSyncLast = ""; } try { const E = await loadEstudio(); await E.remove(shopDomain(), id); } catch (er) {} refreshEstList(); }
});

/* ---------- biblioteca de diseños por catálogos ----------
   Cada catálogo es un producto en borrador «Dekalo · Biblioteca · …» (etiqueta dekalo-biblioteca) y sus diseños son las
   imágenes de ese producto: se guardan gratis en el propio Shopify de la tienda, sin permisos nuevos.
   La lista que ven el builder y el Estudio vive en el metafield de la instalación dekalo.library. */
const LIB_TAG = "dekalo-biblioteca";
const LIB_LIM = { none: { c: 2, d: 30 }, free: { c: 2, d: 30 }, pro: { c: 10, d: 300 }, taller: { c: 30, d: 600 } };
let lib = null, libSel = 0, libBusy = false, libUp = null, libNewOpen = false;
const libLim = () => LIB_LIM[plan] || LIB_LIM.free;
const libCount = () => (lib ? lib.c.reduce((a, c) => a + c.d.length, 0) : 0);
const libForBuilder = () => (lib ? lib.c.map((c) => ({ n: c.n, d: c.d.map((d) => ({ u: d.u, n: d.n, w: d.w || 0 })) })).filter((c) => c.d.length) : []);
async function libLoad() {
  try { const d = await gql(`query{currentAppInstallation{lib:metafield(namespace:"dekalo",key:"library"){value}}}`); const v = JSON.parse(d.currentAppInstallation.lib?.value || "{}") || {}; lib = { v: 1, c: Array.isArray(v.c) ? v.c : [] }; }
  catch (e) { lib = lib || { v: 1, c: [] }; }
  renderLib();
}
async function libSave() {
  if (!instId) return false;
  const value = JSON.stringify({ v: 1, c: lib.c });
  if (value.length > 125000) { toast(t("lbFull"), true); return false; }
  try { const r = await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: [{ ownerId: instId, namespace: "dekalo", key: "library", type: "json", value }] }); if (r.metafieldsSet.userErrors.length) throw new Error(r.metafieldsSet.userErrors[0].message); return true; }
  catch (e) { showErr(e); return false; }
}
async function libNewCat(name) {
  name = String(name || "").trim().slice(0, 40); if (!name) return;
  if (lib.c.length >= libLim().c) return toast(t("lbLimC"), true);
  libBusy = true; renderLib();
  try {
    const r = await gql(`mutation($input:ProductSetInput!){productSet(synchronous:true,input:$input){product{id} userErrors{field message}}}`, { input: { title: `Dekalo · ${lang === "es" ? "Biblioteca" : "Library"} · ${name}`, status: "DRAFT", tags: [LIB_TAG], productType: "Dekalo", descriptionHtml: lang === "es" ? "<p>No borres este producto: guarda los diseños de tu biblioteca de Dekalo.</p>" : "<p>Don't delete this product: it stores your Dekalo library designs.</p>" } });
    const e = r.productSet.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
    lib.c.push({ id: Date.now().toString(36), n: name, pid: r.productSet.product.id, d: [] }); libSel = lib.c.length - 1; libNewOpen = false;
    await libSave();
  } catch (e) { showErr(e); }
  libBusy = false; renderLib();
}
/* Shopify guarda imágenes de producto de hasta 20 MB y 20 megapíxeles: si un diseño pasa de eso, se reduce un poco. */
async function libFit(f) {
  if (f.size <= 19.5 * 1048576 && f.type !== "image/webp") { try { const bm = await createImageBitmap(f); if (bm.width * bm.height <= 20e6) return { f, w: bm.width }; } catch (e) { return { f, w: 0 }; } }
  const bm = await createImageBitmap(f); let k = Math.min(1, Math.sqrt(19.5e6 / (bm.width * bm.height)));
  for (let i = 0; i < 6; i++) { const c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, "image/png")); if (b && b.size <= 19.5 * 1048576) return { f: new File([b], f.name.replace(/\.\w+$/, "") + ".png", { type: "image/png" }), w: c.width }; k *= 0.85; }
  throw new Error(t("lbBig"));
}
async function libUpload(files) {
  const cat = lib.c[libSel]; if (!cat || libBusy) return;
  files = [...files].filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type)); if (!files.length) return toast(t("lbType"), true);
  const room = libLim().d - libCount(); if (room <= 0) return toast(t("lbLimD"), true);
  if (files.length > room) { toast(`${t("lbOnly")} ${room}`, true); files = files.slice(0, room); }
  libBusy = true; let ok = 0;
  for (let i = 0; i < files.length; i++) {
    libUp = { i: i + 1, n: files.length }; renderLib();
    try {
      const { f, w: px } = await libFit(files[i]);
      const st = await gql(`mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}} userErrors{message}}}`, { input: [{ filename: f.name, mimeType: f.type, resource: "IMAGE", httpMethod: "POST", fileSize: String(f.size) }] });
      const tg = st.stagedUploadsCreate.stagedTargets[0]; if (!tg) throw new Error((st.stagedUploadsCreate.userErrors[0] || {}).message || "upload");
      const fd = new FormData(); tg.parameters.forEach((p) => fd.append(p.name, p.value)); fd.append("file", f);
      const up = await fetch(tg.url, { method: "POST", body: fd }); if (!up.ok) throw new Error("upload " + up.status);
      const tok = "dk" + Math.random().toString(36).slice(2, 10);
      const r = await gql(`mutation($p:ProductUpdateInput!,$m:[CreateMediaInput!]){productUpdate(product:$p,media:$m){product{media(last:20){nodes{id alt}}} userErrors{message}}}`, { p: { id: cat.pid }, m: [{ originalSource: tg.resourceUrl, mediaContentType: "IMAGE", alt: tok }] });
      if (r.productUpdate.userErrors.length) throw new Error(r.productUpdate.userErrors[0].message);
      const med = (r.productUpdate.product.media.nodes || []).find((x) => x.alt === tok); if (!med) throw new Error("media");
      let url = "";
      for (let k = 0; k < 30 && !url; k++) { await new Promise((z) => setTimeout(z, k < 5 ? 800 : 1500)); const q = await gql(`query($id:ID!){node(id:$id){... on MediaImage{status image{url}}}}`, { id: med.id }); const n = q.node || {}; if (n.status === "FAILED") throw new Error(t("lbFail")); if (n.image && n.image.url) url = n.image.url; }
      if (!url) throw new Error(t("lbFail"));
      const name = files[i].name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 40) || t("lbDesign");
      cat.d.push({ m: numId(med.id), u: url, n: name, w: px ? Math.min(11, Math.round(px / 300 * 4) / 4) : 0 }); ok++;
      await libSave();
    } catch (e) { toast(`${files[i].name}: ${e.message || e}`, true); }
  }
  libBusy = false; libUp = null; renderLib(); if (ok) toast(`${ok} ${t("lbAdded")}`);
}
async function libDelDesign(ci, di) {
  const cat = lib.c[ci], d = cat && cat.d[di]; if (!d) return;
  cat.d.splice(di, 1); renderLib(); await libSave();
  if (d.m) gql(`mutation($p:ID!,$m:[ID!]!){productDeleteMedia(productId:$p,mediaIds:$m){mediaUserErrors{message}}}`, { p: cat.pid, m: ["gid://shopify/MediaImage/" + d.m] }).catch(() => {});
}
async function libDelCat(ci) {
  const cat = lib.c[ci]; if (!cat) return;
  lib.c.splice(ci, 1); libSel = 0; renderLib(); await libSave();
  if (cat.pid) gql(`mutation($i:ProductDeleteInput!){productDelete(input:$i){userErrors{message}}}`, { i: { id: cat.pid } }).catch(() => {});
}
const LB_IC = { up: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>', grid: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>' };
function renderLib() {
  const el = $("lib"); if (!el) return;
  if (tab === "lib" && lib === null) { lib = false; libLoad(); }
  if (!lib) { el.innerHTML = `<div class="card"><div class="skel" style="height:120px"></div></div>`; return; }
  const L = libLim(), used = libCount(), cat = lib.c[libSel];
  el.innerHTML = `<div class="card lb-hd"><div><div class="eyebrow">${t("lbEy")}</div><h2>${t("lbT")}</h2><p class="sub">${t("lbS")}</p></div>
    <div class="lb-use"><b>${used}</b> / ${L.d} ${t("lbDesigns")} · ${lib.c.length} / ${L.c} ${t("lbCats")}${plan === "free" || plan === "none" ? `<a href="#" data-tab-go="plan">${t("lbMore")}</a>` : ""}</div></div>
  <div class="card">
    <div class="lb-cats">${lib.c.map((c, i) => `<button class="chip-b ${i === libSel ? "on" : ""}" data-lb-cat="${i}">${esc(c.n)} <em>${c.d.length}</em></button>`).join("")}
      ${libNewOpen ? `<span class="lb-new"><input id="lbName" maxlength="40" placeholder="${t("lbNamePh")}"><button class="btn pri" data-lb-create ${libBusy ? "disabled" : ""}>${t("lbCreate")}</button><button class="btn ghost" data-lb-cancel>✕</button></span>` : `<button class="btn" data-lb-newcat ${lib.c.length >= L.c ? "disabled" : ""}>+ ${t("lbNew")}</button>`}</div>
    ${!lib.c.length ? `<div class="empty"><div class="empty-ic">${LB_IC.grid}</div><b>${t("lbEmptyT")}</b>${t("lbEmptyS")}</div>` : `
    <div class="lb-bar"><b>${esc(cat.n)}</b><span class="sp"></span>
      <label class="btn pri ${libBusy || used >= L.d ? "dis" : ""}">${LB_IC.up} ${libUp ? `${t("lbUploading")} ${libUp.i}/${libUp.n}` : t("lbUpload")}<input type="file" id="lbFile" accept="image/png,image/jpeg,image/webp" multiple hidden ${libBusy || used >= L.d ? "disabled" : ""}></label>
      <button class="btn ghost" data-lb-delcat="${libSel}">${t("lbDelCat")}</button></div>
    ${cat.d.length ? `<div class="lb-grid">${cat.d.map((d, j) => `<div class="lb-it"><div class="lb-th"><img loading="lazy" src="${esc(d.u + (d.u.includes("?") ? "&" : "?") + "width=300")}" alt=""></div>
      <input class="lb-n" data-lb-name="${j}" value="${esc(d.n)}" maxlength="40">
      <label class="lb-w" title="${t("lbW")}"><span>${t("lbWs")}</span><input type="number" min="0" max="${shopU() === "cm" ? 58 : 22}" step="${shopU() === "cm" ? 0.5 : 0.25}" data-lb-w="${j}" value="${d.w ? (shopU() === "cm" ? cm1(d.w) : d.w) : ""}" placeholder="auto"><span>${shopU()}</span></label>
      <button class="btn icon ghost lb-x" data-lb-del="${j}" title="${t("lbDel")}" aria-label="${t("lbDel")}">✕</button></div>`).join("")}</div>`
      : `<div class="lb-drop" id="lbDrop">${LB_IC.up}<b>${t("lbDropT")}</b><span>${t("lbDropS")}</span></div>`}
    <p class="mu lb-note">${t("lbNote")}</p>`}
  </div>`;
  const fi = $("lbFile"); if (fi) fi.onchange = (e) => { libUpload(e.target.files); e.target.value = ""; };
  const nm = $("lbName"); if (nm) { nm.focus(); nm.onkeydown = (e) => { if (e.key === "Enter") libNewCat(nm.value); if (e.key === "Escape") { libNewOpen = false; renderLib(); } }; }
  const dr = el.querySelector(".lb-grid,.lb-drop"); if (dr) { dr.ondragover = (e) => { e.preventDefault(); dr.classList.add("ov"); }; dr.ondragleave = () => dr.classList.remove("ov"); dr.ondrop = (e) => { e.preventDefault(); dr.classList.remove("ov"); libUpload(e.dataTransfer.files); }; }
  const dz = $("lbDrop"); if (dz) dz.onclick = () => { const f = $("lbFile"); if (f) f.click(); };
}
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-lb-cat]"); if (c) { libSel = +c.dataset.lbCat; renderLib(); return; }
  if (e.target.closest("[data-lb-newcat]")) { libNewOpen = true; renderLib(); return; }
  if (e.target.closest("[data-lb-cancel]")) { libNewOpen = false; renderLib(); return; }
  if (e.target.closest("[data-lb-create]")) { libNewCat(($("lbName") || {}).value); return; }
  const d = e.target.closest("[data-lb-del]");
  if (d) { if (!d.classList.contains("arm")) { d.classList.add("arm"); d.textContent = t("stDelQ2"); setTimeout(() => { if (d.isConnected) { d.classList.remove("arm"); d.textContent = "✕"; } }, 3500); return; } libDelDesign(libSel, +d.dataset.lbDel); return; }
  const dc = e.target.closest("[data-lb-delcat]");
  if (dc) { if (!dc.classList.contains("arm")) { dc.classList.add("arm"); dc.textContent = t("lbDelCatQ"); setTimeout(() => { if (dc.isConnected) { dc.classList.remove("arm"); dc.textContent = t("lbDelCat"); } }, 3500); return; } libDelCat(+dc.dataset.lbDelcat); }
});
document.addEventListener("click", (e) => { if (e.target.closest("[data-fee-guard]")) goAdmin("themes/current/editor?context=apps&activateAppId=9699d3ab216cb40e3635e61f083fca30/fee-guard"); });
document.addEventListener("change", (e) => {
  const n = e.target.closest("[data-lb-name]"); if (n && lib && lib.c[libSel]) { const d = lib.c[libSel].d[+n.dataset.lbName]; if (d) { d.n = n.value.trim().slice(0, 40) || d.n; libSave(); } return; }
  const w = e.target.closest("[data-lb-w]"); if (w && lib && lib.c[libSel]) { const d = lib.c[libSel].d[+w.dataset.lbW]; if (d) { const cmU = shopU() === "cm", v = cmU ? r2i(parseFloat(w.value)) : Math.round(parseFloat(w.value) * 4) / 4; d.w = v > 0 ? Math.min(cmU ? 22.84 : 22, v) : 0; libSave(); } }
});

/* ---------- hoja de largo libre con precio por tramos ----------
   Producto «DTF Gang Sheet · Largo libre» (etiquetas dekalo + dekalo-largo) con un tamaño por cada largo (máx. 240):
   precio = largo × precio por pulgada del tramo (más largo, más barato) y nunca menos del mínimo.
   El builder escoge solo el largo justo donde cabe todo. La configuración vive en el metafield dekalo.largo. */
let llReady = null, ll = null, llBusy = false, llOpen = false, llDraft = null;
const LL_DEF = { w: 22, min: 12, max: 120, step: 1, minP: 5, rates: [{ from: 0, r: 0.35 }, { from: 60, r: 0.3 }, { from: 120, r: 0.25 }] };
const LL_DEF_CM = { u: "cm", w: 58, min: 30, max: 300, step: 2, minP: 5, rates: [{ from: 0, r: 0.14 }, { from: 150, r: 0.12 }, { from: 300, r: 0.1 }] };
const llU = (c) => (c && c.u === "cm" ? "cm" : "in");
// Cambia la unidad del formulario. El precio por pulgada se convierte a precio por cm (y al revés).
function llConv(c, u) {
  if (llU(c) === u) return c; if (c.off) return { off: true, ...(u === "cm" ? LL_DEF_CM : LL_DEF) };
  const k = u === "cm" ? 2.54 : 1 / 2.54, n = (v) => Math.max(1, Math.round(v * k));
  const o = { ...c, u, w: u === "cm" ? Math.round(c.w * k * 2) / 2 : Math.round(c.w * k * 10) / 10, min: n(c.min), max: n(c.max), step: n(c.step), rates: c.rates.map((r) => ({ from: Math.round(r.from * k), r: Math.round(r.r / k * 1000) / 1000 })) };
  while ((o.max - o.min) / o.step + 1 > 240) o.step++; return o;
}
function llPrice(c, L) { let r = c.rates[0].r; for (const t of c.rates) if (L >= t.from) r = t.r; return Math.max(c.minP || 0, Math.round(L * r * 100) / 100); }
const llRate = (r) => (Math.round(r * 100) / 100 === r ? money(r) : money(r).replace(/[\d.,]+/, String(r)));
const llTouched = () => { const d = llDraft || ll, c = llRead(); return ["w", "min", "max", "step"].some((k) => c[k] !== d[k]) || JSON.stringify(c.rates) !== JSON.stringify(d.rates); };
function llLengths(c) { const out = []; for (let L = c.min; L <= c.max + 1e-9 && out.length < 240; L += c.step) out.push(Math.round(L * 100) / 100); return out; }
async function llLoad() {
  try { const d = await gql(`query{currentAppInstallation{ll:metafield(namespace:"dekalo",key:"largo"){value}}}`); const v = JSON.parse(d.currentAppInstallation.ll?.value || "null"); ll = v && v.pid ? v : { off: true, ...LL_DEF }; }
  catch (e) { ll = { off: true, ...LL_DEF }; }
  renderLL();
}
function llRead() {
  const n = (id, d) => { const v = parseFloat(String(($(id) || {}).value || "").replace(",", ".")); return isFinite(v) ? v : d; };
  const u = llU(llDraft || ll), M = u === "cm" ? 2.54 : 1;
  const c = { u, w: Math.min(Math.round(60 * M), Math.max(1, n("llW", 22))), min: Math.max(1, n("llMin", 12)), max: Math.min(Math.round(600 * M), n("llMax", 120)), step: Math.max(0.5, n("llStep", 1)), minP: Math.max(0, n("llMinP", 0)), rates: [] };
  document.querySelectorAll("[data-ll-rate]").forEach((r) => { const from = parseFloat(r.querySelector("[data-ll-from]").value), rate = parseFloat(r.querySelector("[data-ll-r]").value); if (rate > 0) c.rates.push({ from: isFinite(from) ? Math.max(0, from) : 0, r: rate }); });
  c.rates.sort((a, b) => a.from - b.from); if (!c.rates.length) c.rates = [{ from: 0, r: 0.35 }]; c.rates[0].from = 0;
  if (c.max < c.min) c.max = c.min;
  return c;
}
async function llSave() {
  const c = llRead(), Ls = llLengths(c);
  if (Ls.length > 240 || (c.max - c.min) / c.step + 1 > 240) return toast(t("llMany"), true);
  if (!instId) return;
  llDraft = { ...(ll && ll.off ? { off: true } : {}), ...c }; llBusy = true; renderLL();
  try {
    const opt = lang === "es" ? "Tamaño" : "Size", base = products.find((p) => !(p.tags || []).includes("dekalo-largo")) || products[0] || {};
    const variants = Ls.map((L) => ({ optionValues: [{ optionName: opt, name: `${c.w} x ${L}${c.u === "cm" ? " cm" : ""}` }], price: llPrice(c, L).toFixed(2), inventoryPolicy: "CONTINUE", inventoryItem: { tracked: false, requiresShipping: true } }));
    const input = { title: lang === "es" ? "DTF Gang Sheet · Largo libre" : "DTF Gang Sheet · Any length", status: "ACTIVE", productType: "DTF Gang Sheet", tags: [TAG, "dekalo-largo"], templateSuffix: base.templateSuffix || null,
      productOptions: [{ name: opt, values: variants.map((v) => ({ name: v.optionValues[0].name })) }], variants };
    if (ll && ll.pid) input.id = ll.pid;
    else input.descriptionHtml = lang === "es" ? "<p>Arma tu hoja y paga solo el largo que usas.</p>" : "<p>Build your sheet and pay only for the length you use.</p>";
    const r = await gql(`mutation($input:ProductSetInput!){productSet(synchronous:true,input:$input){product{id handle onlineStoreUrl} userErrors{field message}}}`, { input });
    const e = r.productSet.userErrors; if (e.length) throw new Error(e.map((x) => x.message).join("; "));
    const pid = r.productSet.product.id; if (!ll || !ll.pid) await publishOnline(pid);
    const cfg = { pid, handle: r.productSet.product.handle, url: r.productSet.product.onlineStoreUrl || "", ...c };
    await gql(`mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{message}}}`, { m: [{ ownerId: instId, namespace: "dekalo", key: "largo", type: "json", value: JSON.stringify(cfg) }] });
    ll = cfg; llOpen = false; llDraft = null; toast(t("llSaved")); loadSetup();
  } catch (e) { showErr(e); }
  llBusy = false; renderLL();
}
function renderLL() {
  const el = $("ll"); if (!el) return;
  if (ll === null) { ll = false; llReady = llLoad(); }
  if (!ll) { el.innerHTML = ""; return; }
  const c = (llOpen && llDraft) || ll, u = llU(c), ex = [c.min, Math.round((c.min + c.max) / 2), c.max].filter((v, i, a) => a.indexOf(v) === i);
  const head = `<div class="sec-h"><div><h2>${t("llT")} ${estNewDate() ? `<span class="nw">${t("isNew")}</span>` : ""}</h2><p class="sub">${t("llS")}</p></div>${!llOpen ? `<button class="btn ${c.off ? "pri" : ""}" data-ll-edit>${c.off ? t("llOn") : t("llEdit")}</button>` : ""}</div>`;
  if (!llOpen) {
    el.innerHTML = head + (c.off ? "" : `<div class="ll-sum"><span>${c.w} ${u} × ${c.min}–${c.max} ${u}</span>${c.rates.map((r, i) => `<span>${i ? `${t("llFrom")} ${r.from} ${u}: ` : ""}${llRate(r.r)}/${u}</span>`).join("")}<span>${t("llEx")} ${ex.map((L) => `${L} ${u} = ${money(llPrice(c, L))}`).join(" · ")}</span>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${t("llSee")}</a>` : ""}</div>`);
    return;
  }
  el.innerHTML = head + `<div class="ll-form">${unitSeg(u, "data-llu")}
    <div class="g4"><label class="fld2"><span>${inU(t("llW"), u)}</span><input id="llW" type="number" min="1" max="${u === "cm" ? 152 : 60}" step="0.5" value="${c.w}"></label>
    <label class="fld2"><span>${inU(t("llMin"), u)}</span><input id="llMin" type="number" min="1" step="1" value="${c.min}"></label>
    <label class="fld2"><span>${inU(t("llMax"), u)}</span><input id="llMax" type="number" min="1" max="${u === "cm" ? 1524 : 600}" step="1" value="${c.max}"></label>
    <label class="fld2"><span>${inU(t("llStep"), u)}</span><input id="llStep" type="number" min="0.5" step="0.5" value="${c.step}"></label></div>
    <h3>${t(u === "cm" ? "llRatesCm" : "llRates")}</h3><p class="mu" style="margin:0 0 8px;font-size:13px">${t("llRatesS")}</p>
    ${c.rates.concat(c.rates.length < 4 ? [{ from: "", r: "" }] : []).map((r, i) => `<div class="ll-rate" data-ll-rate><span>${i ? t("llFrom") : t("llBase")}</span><input data-ll-from type="number" min="0" step="1" value="${i ? r.from : 0}" ${i ? "" : "disabled"} placeholder="${u}"><span>${u} →</span><input data-ll-r type="number" min="0" step="${u === "cm" ? 0.001 : 0.01}" value="${r.r}" placeholder="${u === "cm" ? "0.12" : "0.30"}"><span>/${u}</span></div>`).join("")}
    <label class="fld2" style="max-width:220px;margin-top:8px"><span>${t("llMinP")}</span><input id="llMinP" type="number" min="0" step="0.5" value="${c.minP || 0}"></label>
    <div class="ll-prev" id="llPrev"></div>
    <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn ghost" data-ll-cancel>${t("cancel") || "Cancelar"}</button><button class="btn pri" data-ll-save ${llBusy ? "disabled" : ""}>${llBusy ? t("llSaving") : c.off ? t("llCreate") : t("llUpdate")}</button></div></div>`;
  llPrev();
}
function llPrev() { const el = $("llPrev"); if (!el) return; const c = llRead(), Ls = llLengths(c); const ex = [c.min, ...(c.u === "cm" ? [60, 150, 300] : [24, 60, 120]), c.max].filter((L) => L >= c.min && L <= c.max).filter((v, i, a) => a.indexOf(v) === i);
  el.innerHTML = `${Ls.length} ${t("llSizes")}${Ls.length >= 240 ? ` · ${t("llMany")}` : ""}<br>${ex.map((L) => `<b>${c.w} × ${L}${c.u === "cm" ? " cm" : ""}</b> ${money(llPrice(c, L))}`).join(" · ")}`; }
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-ll-edit]")) { llOpen = true; llDraft = ll && ll.off && shopU() === "cm" ? { off: true, ...LL_DEF_CM } : null; renderLL(); return; }
  const lu = e.target.closest("[data-llu]"); if (lu) { const b = llDraft || ll, off = !!b.off, o = llConv({ ...b, ...llRead(), off: off && !llTouched() }, lu.dataset.llu); llDraft = { ...o, off }; renderLL(); return; }
  const nu = e.target.closest("[data-newu]"); if (nu) { const a = formU(), b = nu.dataset.newu; if (a !== b) { const D = a === "cm" ? DEF_SIZES_CM : DEF_SIZES; sizes = JSON.stringify(sizes) === JSON.stringify(D) ? (b === "cm" ? DEF_SIZES_CM : DEF_SIZES).map((s) => ({ ...s })) : sizes.map((s) => ({ ...s, w: b === "cm" ? Math.round(s.w * 5.08) / 2 : Math.round(s.w / 2.54 * 2) / 2, h: b === "cm" ? Math.round(s.h * 2.54) : Math.round(s.h / 2.54) })); newU = b; renderSetup(); } return; }
  if (e.target.closest("[data-ll-cancel]")) { llOpen = false; llDraft = null; renderLL(); return; }
  if (e.target.closest("[data-ll-save]")) { llSave(); }
});
document.addEventListener("input", (e) => { if (e.target.closest("#ll .ll-form")) llPrev(); });

/* ---------- inicio ---------- */
function renderAll() { $("tagline").textContent = t("tagline"); $("langBtn").textContent = lang === "es" ? "EN" : "ES"; document.documentElement.lang = lang; renderWelcome(); renderPlan(); renderNoPlan(); renderSetup(); renderOrders(false); renderHelp(); renderTabs(); renderStudio(); renderLib(); renderLL(); }
$("langBtn").onclick = () => { lang = lang === "es" ? "en" : "es"; try { LS.setItem("dekalo_lang", lang); } catch (e) {} renderAll(); };
renderHelp(); renderWelcome(); renderTabs(); renderStudio(); renderLib(); renderLL(); document.body.classList.add("js"); $("tagline").textContent = t("tagline"); $("langBtn").textContent = lang === "es" ? "EN" : "ES"; document.documentElement.lang = lang;
Promise.allSettled([loadPlan(), loadSetup(), loadOrders(), llReady]).then(bootDone);
setTimeout(bootDone, 4000); // si una consulta se tarda, se enseña lo que haya

/* ---------- sesión verificada (session token -> backend) ---------- */
const BACKEND = "https://dekalo.divine-dust-049c.workers.dev";
async function verifySession() { try { const tok = await SB().idToken(); await fetch(BACKEND + "/api/session", { headers: { Authorization: "Bearer " + tok } }); } catch (e) { console.warn("Dekalo: sesión", e); } }
verifySession();
