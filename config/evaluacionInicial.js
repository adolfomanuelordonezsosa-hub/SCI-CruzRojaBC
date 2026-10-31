// =====================================================================
//  SCI-201 · Punto 4: Evaluación inicial
//  Listas de opciones más comunes en Baja California. El responsable toca
//  el recuadro y ve solo los títulos de cada grupo; al tocar un título se
//  despliegan sus opciones. Siempre puede escribir "Otro".
// =====================================================================

const MUNICIPIOS = ["Tijuana", "Playas de Rosarito", "Tecate", "Ensenada", "San Quintín", "San Felipe", "Mexicali"];

const NATURALEZA = {
  id: "naturaleza",
  etiqueta: "4. Evaluación inicial — Naturaleza del incidente",
  tipo: "lista",
  max: 2, // una principal y, opcional, una secundaria
  nombresSeleccion: ["Principal", "Secundaria"],
  ayuda: "Toca un grupo para ver sus opciones. Elige una principal y, si aplica, una secundaria.",
  grupos: [
    { titulo: "Geológicos", opciones: [
      "Sismo",
      "Deslizamiento de ladera / deslave",
      "Hundimiento o agrietamiento de terreno",
      "Tsunami (alerta o impacto)",
    ] },
    { titulo: "Hidrometeorológicos", opciones: [
      "Inundación por lluvias",
      "Inundación por desbordamiento de río o arroyo (Río Tijuana, canales)",
      "Tormenta / lluvias intensas",
      "Vientos Santa Ana / vientos fuertes",
      "Ola de calor (golpe de calor)",
      "Frío extremo / helada / nevada (La Rumorosa, sierra)",
      "Mar de fondo / marejada",
      "Granizada",
    ] },
    { titulo: "Químico-tecnológicos", opciones: [
      "Incendio forestal / de pastizal",
      "Incendio urbano (casa habitación)",
      "Incendio industrial o comercial",
      "Fuga de gas (LP o natural)",
      "Derrame o fuga de materiales peligrosos",
      "Explosión",
      "Incendio de vehículo",
    ] },
    { titulo: "Sanitario-ecológicos", opciones: [
      "Brote epidemiológico",
      "Intoxicación masiva (alimentos, monóxido de carbono)",
      "Contaminación de agua / descarga de aguas residuales",
      "Plaga o fauna nociva",
    ] },
    { titulo: "Socio-organizativos", opciones: [
      "Accidente vial con múltiples víctimas",
      "Accidente de transporte público",
      "Accidente en carretera (Escénica Tijuana-Ensenada, La Rumorosa, Transpeninsular)",
      "Colapso de estructura",
      "Evento masivo / concentración de personas",
      "Atención a población migrante / albergue",
      "Incidente con múltiples víctimas por violencia",
      "Búsqueda y rescate de personas",
      "Rescate acuático / ahogamiento",
      "Accidente aéreo o marítimo",
      "Simulacro",
    ] },
  ],
  otro: true,
};

const AMENAZAS = {
  id: "amenazas",
  etiqueta: "4. Evaluación inicial — Amenazas presentes",
  tipo: "lista",
  ayuda: "Toca un grupo para ver sus opciones. Marca todas las que apliquen.",
  grupos: [
    { titulo: "Estructuras y terreno", opciones: [
      "Riesgo de colapso estructural",
      "Réplicas sísmicas",
      "Nuevos deslizamientos de ladera",
      "Escombros y objetos punzocortantes",
    ] },
    { titulo: "Agua", opciones: [
      "Corrientes de agua / arrastre",
      "Aumento del nivel del agua",
    ] },
    { titulo: "Fuego, gas y electricidad", opciones: [
      "Propagación del fuego",
      "Humo / mala calidad del aire",
      "Cambio de dirección del viento",
      "Explosión secundaria",
      "Atmósfera tóxica o inflamable",
      "Fuga de gas activa",
      "Cables eléctricos expuestos / energizados",
    ] },
    { titulo: "Clima y visibilidad", opciones: [
      "Temperatura extrema (calor o frío)",
      "Visibilidad reducida (niebla, humo, noche)",
      "Estrés térmico o fatiga del personal",
    ] },
    { titulo: "Personas y entorno", opciones: [
      "Tráfico vehicular en la zona de trabajo",
      "Inseguridad / violencia en la zona",
      "Multitud / aglomeración",
      "Animales (perros, fauna silvestre, abejas)",
      "Agentes biológicos / riesgo de contagio",
    ] },
    { titulo: "Servicios e infraestructura", opciones: [
      "Daño a red eléctrica",
      "Daño a red de agua o drenaje",
      "Interrupción de comunicaciones / telefonía",
      "Vías de acceso bloqueadas",
      "Daño a hospitales o centros de salud",
    ] },
  ],
  otro: true,
};

const AREAS_AFECTADAS = {
  id: "areasAfectadas",
  etiqueta: "4. Evaluación inicial — Áreas afectadas",
  tipo: "lista",
  ayuda: "Toca un grupo para ver sus opciones.",
  grupos: [
    { titulo: "Vivienda y población", opciones: [
      "Zona habitacional",
      "Asentamiento irregular",
      "Albergue / casa del migrante",
    ] },
    { titulo: "Comercio, industria y servicios", opciones: [
      "Zona comercial",
      "Zona industrial / parque industrial",
      "Zona escolar",
      "Hospital / centro de salud",
      "Instalación gubernamental",
    ] },
    { titulo: "Turismo y espacios públicos", opciones: [
      "Zona turística / playa",
      "Espacio público (parque, plaza, estadio)",
    ] },
    { titulo: "Campo, cerros y agua", opciones: [
      "Zona agrícola / campos de cultivo",
      "Zona forestal / cerros / sierra",
      "Cauce de río, arroyo o canal",
      "Zona costera",
    ] },
    { titulo: "Vialidades y frontera", opciones: [
      "Carretera / autopista",
      "Vialidad urbana principal",
      "Garita / cruce fronterizo",
    ] },
  ],
  otro: true,
  extras: [
    { id: "municipio", etiqueta: "Municipio", tipo: "seleccion", opciones: MUNICIPIOS, desdeDelegacion: true },
    { id: "magnitud", etiqueta: "Magnitud estimada", tipo: "seleccion", opciones: [
      "Puntual (una estructura o un punto)",
      "Una cuadra o manzana",
      "Varias manzanas / colonia",
      "Varias colonias",
      "Extensión mayor (indicar hectáreas o km)",
    ] },
    { id: "ubicacion", etiqueta: "Colonia o ubicación específica", tipo: "texto" },
  ],
};

const AISLAMIENTO = {
  id: "aislamiento",
  etiqueta: "4. Evaluación inicial — Aislamiento perimetral",
  tipo: "lista",
  ayuda: "Toca un grupo para ver sus opciones.",
  grupos: [
    { titulo: "Perímetro y zonas de trabajo", opciones: [
      "Perímetro establecido (cinta / conos)",
      "Zonas de trabajo delimitadas (caliente, tibia, fría)",
      "Control de acceso peatonal",
      "Aislamiento aún no establecido",
    ] },
    { titulo: "Vialidades", opciones: [
      "Cierre total de vialidad",
      "Cierre parcial de vialidad / carril",
      "Desvío vehicular",
      "Corredor de acceso y salida para unidades de emergencia",
    ] },
    { titulo: "Población", opciones: [
      "Evacuación de la zona",
      "Resguardo de la población en sitio",
    ] },
  ],
  otro: true,
  extras: [
    { id: "radio", etiqueta: "Radio aproximado del perímetro", tipo: "seleccion", opciones: [
      "Menos de 25 m", "25 a 50 m", "50 a 100 m", "100 a 300 m", "300 a 500 m", "500 m a 1 km", "Más de 1 km",
    ] },
    { id: "controla", etiqueta: "Quién controla el perímetro", tipo: "seleccion", opciones: [
      "Policía Municipal", "Guardia Nacional", "Policía Estatal", "Tránsito / Vialidad", "Bomberos",
      "Protección Civil", "Cruz Roja", "Ejército / Marina", "Seguridad privada", "Varias corporaciones",
    ] },
  ],
};

// ---------------------------------------------------------------- utilidades del tipo "lista"
const todasLasOpciones = (campo) => (campo.grupos || []).flatMap((g) => g.opciones);

// Valor guardado: { sel: [...], otro: "", detalle: "", <extras> }
// Los datos viejos (texto libre) se toman como detalle.
function normalizarLista(v) {
  if (v === undefined || v === null || v === "") return { sel: [] };
  if (typeof v === "string") return { sel: [], detalle: v };
  if (typeof v !== "object") return { sel: [] };
  return { ...v, sel: Array.isArray(v.sel) ? v.sel : [] };
}

function listaLlena(v) {
  const x = normalizarLista(v);
  return !!(x.sel.length || String(x.otro || "").trim() || String(x.detalle || "").trim());
}

// Texto para el Word y para la vista de la administración
function textoLista(campo, v) {
  const x = normalizarLista(v);
  const partes = [];
  let sel = x.sel.slice();
  if (String(x.otro || "").trim()) sel.push("Otro: " + String(x.otro).trim());
  if (campo.nombresSeleccion && sel.length) {
    partes.push(sel.map((s, i) => (campo.nombresSeleccion[i] ? `${campo.nombresSeleccion[i]}: ${s}` : s)).join(". "));
  } else if (sel.length && campo.enLineas) {
    // un renglón por mensaje (mensaje de seguridad)
    const lineas = x.sel.slice();
    for (const l of String(x.otro || "").split(/\r?\n/)) if (l.trim()) lineas.push(l.trim());
    return lineas.map((l) => "• " + l).join("\n");
  } else if (sel.length) {
    partes.push(sel.join(", "));
  }
  for (const e of campo.extras || []) {
    const val = String(x[e.id] || "").trim();
    if (val) partes.push(`${e.etiqueta}: ${val}`);
  }
  if (String(x.detalle || "").trim()) partes.push(String(x.detalle).trim());
  return partes.join(". ").replace(/\.\./g, ".");
}

module.exports = { NATURALEZA, AMENAZAS, AREAS_AFECTADAS, AISLAMIENTO, MUNICIPIOS, todasLasOpciones, normalizarLista, listaLlena, textoLista };
