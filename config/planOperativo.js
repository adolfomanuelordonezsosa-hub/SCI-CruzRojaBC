// =====================================================================
//  SCI-201 · Puntos 5, 6, 7 y 12
//  Objetivos → Estrategias → Tácticas encadenados, y mensajes de seguridad.
//
//  Orden de prioridades del SCI: 1) vida (primero la del personal),
//  2) estabilizar el incidente, 3) proteger bienes y ambiente.
//  Todo está pensado para lo que realmente hace Cruz Roja Mexicana
//  (atención prehospitalaria, traslado, apoyo a población); lo que es
//  de otras instituciones se pone como "coordinar con".
//
//  Para cambiar opciones solo se edita este archivo. Los ids no se deben
//  cambiar una vez en uso (los reportes guardados los usan).
//  Lo que va entre corchetes [ ] lo completa quien llena el formulario;
//  [lugar] se llena solo con el lugar del incidente.
// =====================================================================

// ---------------------------------------------------------------- TÁCTICAS (acciones concretas)
const TACTICAS = [
  { grupo: "Seguridad del personal", items: [
    { id: "S1", texto: "Delimitar la zona de trabajo con cinta y conos" },
    { id: "S2", texto: "Verificar el uso de EPP antes de ingresar a la zona" },
    { id: "S3", texto: "Realizar pase de lista del personal al inicio y cada [x] horas" },
    { id: "S4", texto: "Designar un punto de reunión del personal en [lugar]" },
    { id: "S5", texto: "Asignar al personal en binas y registrar cada bina con su supervisor" },
    { id: "S6", texto: "Establecer horarios de descanso e hidratación del personal" },
    { id: "S7", texto: "Designar al Oficial de Seguridad e informar a todo el personal su canal de radio" },
  ] },
  { grupo: "Triage y atención", items: [
    { id: "T1", texto: "Ubicar [número] binas en la zona de impacto para triage" },
    { id: "T2", texto: "Colocar tarjeta de triage a todos los pacientes" },
    { id: "T3", texto: "Instalar el ACV con lonas de colores por prioridad" },
    { id: "T4", texto: "Asignar [número] TUM a cada área del ACV" },
    { id: "T5", texto: "Registrar a cada paciente atendido (nombre, prioridad y destino)" },
    { id: "T6", texto: "Realizar re-triage de los pacientes en el ACV cada [x] minutos" },
    { id: "T7", texto: "Ubicar el ACV en [lugar], en zona segura y con acceso para ambulancias" },
  ] },
  { grupo: "Traslado", items: [
    { id: "R1", texto: "Asignar la unidad [número] a pacientes prioridad roja" },
    { id: "R2", texto: "Establecer un punto de carga de ambulancias" },
    { id: "R3", texto: "Reportar cada traslado al Centro Regulador" },
    { id: "R4", texto: "Registrar el hospital de destino de cada paciente" },
    { id: "R5", texto: "Señalizar la ruta de entrada y salida de ambulancias" },
  ] },
  { grupo: "Evacuación y albergue", items: [
    { id: "E1", texto: "Ubicar una ambulancia en el punto de reunión de la población" },
    { id: "E2", texto: "Evaluar signos vitales de adultos mayores y personas con enfermedades crónicas" },
    { id: "E3", texto: "Instalar un puesto de atención médica en el albergue [nombre]" },
    { id: "E4", texto: "Asignar [número] binas para apoyar a personas con movilidad limitada" },
    { id: "E5", texto: "Registrar a las personas atendidas en el albergue o punto de reunión" },
  ] },
  { grupo: "Búsqueda de personas", items: [
    { id: "B1", texto: "Asignar un sector de búsqueda a cada bina y registrar los sectores revisados" },
    { id: "B2", texto: "Llevar a las personas localizadas al ACV para su valoración" },
    { id: "B3", texto: "Solicitar a Bomberos o grupo USAR la búsqueda dentro de estructuras colapsadas" },
  ] },
  { grupo: "Ayuda humanitaria", items: [
    { id: "H1", texto: "Recibir y clasificar los insumos en el centro de acopio [lugar]" },
    { id: "H2", texto: "Entregar los insumos por familia según el censo y registrar cada entrega" },
  ] },
  { grupo: "Cobertura de eventos", items: [
    { id: "V1", texto: "Instalar un puesto de socorro en [lugar]" },
    { id: "V2", texto: "Asignar [número] binas móviles por sector del evento" },
    { id: "V3", texto: "Ubicar una ambulancia en [punto de salida] con ruta libre" },
  ] },
  { grupo: "Logística de apoyo", items: [
    { id: "L1", texto: "Establecer un Área de Espera para las unidades disponibles" },
    { id: "L2", texto: "Abastecer agua y alimentos al personal" },
    { id: "L3", texto: "Solicitar insumos médicos a la base" },
  ] },
  { grupo: "Coordinación y comunicación", items: [
    { id: "C1", texto: "Reportar el estado del incidente al Puesto de Comando cada [x] minutos" },
    { id: "C2", texto: "Asignar el canal de radio [número] para operaciones" },
    { id: "C3", texto: "Instalar el Puesto de Comando en [lugar]" },
    { id: "C4", texto: "Designar al Oficial de Enlace con [institución]" },
  ] },
];

// ---------------------------------------------------------------- OBJETIVOS y sus ESTRATEGIAS
// Cada tema tiene sus objetivos; las estrategias del tema se sugieren al
// elegir un objetivo, y cada estrategia sugiere sus tácticas.
const TEMAS = [
  { id: "seg", titulo: "Seguridad del personal (siempre va primero)",
    objetivos: [
      { id: "O-SEG1", texto: "Garantizar la seguridad del personal de Cruz Roja durante todo el periodo operacional" },
      { id: "O-SEG2", texto: "Mantener comunicación y control de todo el personal desplegado durante el periodo operacional" },
    ],
    estrategias: [
      { id: "E-SEG1", texto: "Establecer zonas de trabajo (caliente, tibia y fría)", tacticas: ["S1", "S2"] },
      { id: "E-SEG2", texto: "Asignar un responsable de seguridad", tacticas: ["S7", "S2"] },
      { id: "E-SEG3", texto: "Trabajar en binas", tacticas: ["S5", "S3", "S4"] },
      { id: "E-SEG4", texto: "Rotar al personal con periodos de descanso", tacticas: ["S6", "L2"] },
    ] },
  { id: "tri", titulo: "Triage",
    objetivos: [
      { id: "O-TRI1", texto: "Realizar triage de todos los lesionados en [lugar] antes de las [hora]" },
    ],
    estrategias: [
      { id: "E-TRI1", texto: "Aplicar triage START (adultos) y JumpSTART (pediátrico)", tacticas: ["T1", "T2", "T5"] },
      { id: "E-TRI2", texto: "Establecer un punto único de triage", tacticas: ["T1", "T2"] },
      { id: "E-TRI3", texto: "Realizar re-triage en el ACV", tacticas: ["T6", "T5"] },
    ] },
  { id: "aph", titulo: "Atención a lesionados",
    objetivos: [
      { id: "O-APH1", texto: "Brindar atención prehospitalaria a los lesionados identificados en [lugar] durante el periodo operacional" },
    ],
    estrategias: [
      { id: "E-APH1", texto: "Atender en el ACV por orden de prioridad", tacticas: ["T3", "T4", "T5"] },
      { id: "E-APH2", texto: "Estabilizar al paciente antes de trasladarlo", tacticas: ["T4", "T5"] },
      { id: "E-APH3", texto: "Asignar unidades según la prioridad del paciente", tacticas: ["R1", "R2", "L1"] },
    ] },
  { id: "tra", titulo: "Traslado de pacientes",
    objetivos: [
      { id: "O-TRA1", texto: "Trasladar a los pacientes prioridad roja y amarilla a hospitales receptores antes de las [hora]" },
    ],
    estrategias: [
      { id: "E-TRA1", texto: "Distribuir a los pacientes entre hospitales según su capacidad", tacticas: ["R4", "R3"] },
      { id: "E-TRA2", texto: "Coordinar los destinos con el Centro Regulador", tacticas: ["R3", "R4"] },
      { id: "E-TRA3", texto: "Establecer ruta de entrada y salida de ambulancias", tacticas: ["R5", "R2"] },
    ] },
  { id: "acv", titulo: "Área de Concentración de Víctimas (ACV)",
    objetivos: [
      { id: "O-ACV1", texto: "Establecer un Área de Concentración de Víctimas (ACV) en [lugar] antes de las [hora]" },
    ],
    estrategias: [
      { id: "E-ACV1", texto: "Ubicar el ACV en zona segura con acceso vehicular", tacticas: ["T7", "R5"] },
      { id: "E-ACV2", texto: "Dividir el ACV por prioridades (rojo, amarillo, verde y negro)", tacticas: ["T3", "T4", "T6"] },
    ] },
  { id: "eva", titulo: "Evacuación y población afectada",
    objetivos: [
      { id: "O-EVA1", texto: "Apoyar la evacuación de la población de [colonia o zona] en coordinación con Protección Civil antes de las [hora]" },
      { id: "O-EVA2", texto: "Brindar atención médica a la población en el albergue [nombre] durante el periodo operacional" },
      { id: "O-EVA3", texto: "Instalar un puesto de atención médica en [lugar] antes de las [hora]" },
    ],
    estrategias: [
      { id: "E-EVA1", texto: "Apoyar la evacuación de personas con movilidad limitada", tacticas: ["E4", "E1"] },
      { id: "E-EVA2", texto: "Evaluar a la población evacuada en el punto de reunión", tacticas: ["E1", "E2", "E5"] },
      { id: "E-EVA3", texto: "Instalar un consultorio de primer contacto en el albergue", tacticas: ["E3", "E5", "L3"] },
      { id: "E-EVA4", texto: "Realizar vigilancia de salud a grupos vulnerables", tacticas: ["E2", "E5"] },
    ] },
  { id: "bus", titulo: "Búsqueda de personas (solo con personal capacitado)",
    objetivos: [
      { id: "O-BUS1", texto: "Apoyar la búsqueda y localización de personas reportadas en [lugar] en coordinación con [institución]" },
    ],
    estrategias: [
      { id: "E-BUS1", texto: "Realizar búsqueda superficial por sectores", tacticas: ["B1", "B2", "S5"] },
      { id: "E-BUS2", texto: "Coordinar con Bomberos o grupos USAR la búsqueda especializada", tacticas: ["B3", "C4"] },
    ] },
  { id: "coo", titulo: "Coordinación",
    objetivos: [
      { id: "O-COO1", texto: "Coordinar con [institución] la atención del incidente durante el periodo operacional" },
      { id: "O-COO2", texto: "Mantener informado al Centro Regulador / C5 sobre el estado de pacientes y recursos cada [x] horas" },
    ],
    estrategias: [
      { id: "E-COO1", texto: "Establecer el Puesto de Comando", tacticas: ["C3", "C1", "L1"] },
      { id: "E-COO2", texto: "Asignar un Oficial de Enlace", tacticas: ["C4"] },
      { id: "E-COO3", texto: "Usar un canal de radio común con las demás instituciones", tacticas: ["C2", "C1"] },
    ] },
  { id: "hum", titulo: "Ayuda humanitaria",
    objetivos: [
      { id: "O-HUM1", texto: "Distribuir [agua / víveres / cobijas / kits de higiene] a [número] familias en [lugar] antes de las [hora]" },
    ],
    estrategias: [
      { id: "E-HUM1", texto: "Centralizar los insumos en un centro de acopio", tacticas: ["H1"] },
      { id: "E-HUM2", texto: "Distribuir por censo de familias afectadas", tacticas: ["H2"] },
    ] },
  { id: "eve", titulo: "Eventos masivos y operativos preventivos",
    objetivos: [
      { id: "O-EVE1", texto: "Brindar cobertura de atención prehospitalaria durante el evento [nombre] de [hora] a [hora]" },
    ],
    estrategias: [
      { id: "E-EVE1", texto: "Ubicar puestos de socorro fijos", tacticas: ["V1", "L2"] },
      { id: "E-EVE2", texto: "Asignar binas móviles", tacticas: ["V2", "S5", "C2"] },
      { id: "E-EVE3", texto: "Mantener una ambulancia en el punto de salida", tacticas: ["V3", "R5"] },
    ] },
];

// ---------------------------------------------------------------- MENSAJE GENERAL DE SEGURIDAD
// Se arma con los peligros identificados y cómo protegerse de ellos.
// "Generales" aplica casi siempre; los demás grupos se sugieren según la
// "Naturaleza del incidente" (punto 4).
const MENSAJES = [
  { titulo: "Generales (aplican a casi todo)", siempre: true, opciones: [
    "Usar el EPP completo en todo momento dentro de la zona de trabajo",
    "Trabajar siempre en binas; nadie ingresa solo a la zona",
    "No ingresar a la zona caliente sin autorización del mando",
    "Reportarse con su supervisor al llegar y antes de retirarse",
    "Mantener comunicación por radio en el canal asignado",
    "Conocer la ruta de evacuación y el punto de reunión del personal",
    "Reportar de inmediato cualquier lesión o exposición del personal",
    "Hidratarse y respetar los periodos de descanso",
    "Aplicar precauciones estándar (guantes, cubrebocas, lavado de manos)",
  ] },
  { titulo: "Sismo / colapso estructural", segun: ["Sismo", "Colapso de estructura", "Hundimiento o agrietamiento de terreno", "Explosión", "Búsqueda y rescate de personas"], opciones: [
    "Esperar réplicas; no ingresar a estructuras dañadas sin evaluación",
    "Mantenerse alejado de muros, bardas y postes inclinados",
    "Vigilar cables caídos y fugas de gas",
  ] },
  { titulo: "Inundación / lluvias", segun: ["Inundación por lluvias", "Inundación por desbordamiento de río o arroyo (Río Tijuana, canales)", "Tormenta / lluvias intensas", "Mar de fondo / marejada", "Tsunami (alerta o impacto)", "Rescate acuático / ahogamiento", "Granizada"], opciones: [
    "No cruzar corrientes de agua a pie ni en vehículo",
    "Usar chaleco salvavidas cerca de cauces",
    "Vigilar el aumento del nivel del agua y posibles deslaves",
    "Evitar contacto con agua contaminada; lavarse después de exponerse",
  ] },
  { titulo: "Deslave / ladera", segun: ["Deslizamiento de ladera / deslave", "Hundimiento o agrietamiento de terreno", "Tormenta / lluvias intensas", "Inundación por lluvias", "Sismo"], opciones: [
    "No trabajar al pie de laderas inestables",
    "Designar un vigía para detectar movimientos del terreno",
  ] },
  { titulo: "Incendio (urbano o forestal)", segun: ["Incendio forestal / de pastizal", "Incendio urbano (casa habitación)", "Incendio industrial o comercial", "Incendio de vehículo", "Explosión", "Vientos Santa Ana / vientos fuertes"], opciones: [
    "Mantenerse con el viento a la espalda, fuera de la dirección del humo",
    "No ingresar a zonas con humo sin protección respiratoria adecuada",
    "Mantener la ruta de escape libre y ubicar zonas seguras",
    "Seguir las indicaciones de Bomberos sobre el perímetro",
  ] },
  { titulo: "Materiales peligrosos / fuga de gas", segun: ["Fuga de gas (LP o natural)", "Derrame o fuga de materiales peligrosos", "Explosión", "Intoxicación masiva (alimentos, monóxido de carbono)", "Incendio industrial o comercial"], opciones: [
    "Aproximarse con el viento a favor y desde terreno más alto",
    "No ingresar a la zona caliente; atender solo en zona fría",
    "No usar fuentes de ignición cerca de la fuga",
    "Atender pacientes solo después de su descontaminación",
  ] },
  { titulo: "Accidente vial / carretera", segun: ["Accidente vial con múltiples víctimas", "Accidente de transporte público", "Accidente en carretera (Escénica Tijuana-Ensenada, La Rumorosa, Transpeninsular)", "Incendio de vehículo"], opciones: [
    "Usar chaleco reflejante en todo momento",
    "Posicionar la unidad para proteger la escena",
    "Mantener señalización y luces de emergencia encendidas",
    "Vigilar el tráfico de frente al flujo vehicular",
  ] },
  { titulo: "Calor extremo", segun: ["Ola de calor (golpe de calor)"], opciones: [
    "Rotar al personal cada [x] minutos en zonas de sol",
    "Ubicar un área de sombra e hidratación para el personal",
    "Vigilar signos de golpe de calor en el personal",
  ] },
  { titulo: "Frío extremo", segun: ["Frío extremo / helada / nevada (La Rumorosa, sierra)"], opciones: [
    "Usar ropa térmica y protección para manos y cabeza",
    "Vigilar signos de hipotermia en el personal",
  ] },
  { titulo: "Violencia / escena insegura", segun: ["Incidente con múltiples víctimas por violencia"], opciones: [
    "No ingresar hasta que Seguridad Pública declare la escena segura",
    "Retirarse de inmediato si la escena deja de ser segura",
    "No tocar ni mover posibles evidencias salvo para atender al paciente",
  ] },
  { titulo: "Brote / riesgo biológico", segun: ["Brote epidemiológico", "Intoxicación masiva (alimentos, monóxido de carbono)", "Contaminación de agua / descarga de aguas residuales", "Plaga o fauna nociva", "Atención a población migrante / albergue"], opciones: [
    "Usar EPP de acuerdo con el riesgo (N95, bata, lentes)",
    "Desinfectar el equipo y la unidad después de cada traslado",
  ] },
  { titulo: "Evento masivo", segun: ["Evento masivo / concentración de personas"], opciones: [
    "Identificar las salidas de emergencia y las rutas de ambulancia",
    "Vigilar aglomeraciones y avisar al mando ante riesgo de estampida",
  ] },
];

// ---------------------------------------------------------------- definiciones de campo
// La pantalla de llenado recibe el catálogo dentro de la definición del campo
const CAT_PLAN = { temas: TEMAS, tacticas: TACTICAS };
const OBJETIVOS_CAMPO = { id: "objetivos", etiqueta: "5. Objetivos operacionales", tipo: "plan", nivel: "objetivo", plan: CAT_PLAN,
  ayuda: "Toca un tema para ver sus objetivos. Prioridad del SCI: vida (primero el personal), estabilizar el incidente, proteger bienes y ambiente." };
const ESTRATEGIAS_CAMPO = { id: "estrategias", etiqueta: "6. Estrategias", tipo: "plan", nivel: "estrategia", depende: "objetivos", plan: CAT_PLAN,
  ayuda: "Se muestran solo las estrategias de los objetivos que elegiste." };
const TACTICAS_CAMPO = { id: "tacticas", etiqueta: "7. Tácticas", tipo: "plan", nivel: "tactica", depende: "estrategias", plan: CAT_PLAN,
  ayuda: "Se muestran solo las tácticas de las estrategias que elegiste." };
const MENSAJE_CAMPO = {
  id: "mensajeSeguridad", etiqueta: "12. Mensaje general de seguridad", tipo: "lista", enLineas: true,
  sugerirSegun: "naturaleza", otro: true,
  ayuda: "Toca un grupo para ver sus mensajes. Los marcados como «Sugerido» corresponden a la naturaleza del incidente (punto 4).",
  grupos: MENSAJES,
};

// ---------------------------------------------------------------- utilidades
const CATALOGO = {
  objetivo: Object.fromEntries(TEMAS.flatMap((t) => t.objetivos.map((o) => [o.id, { ...o, tema: t.id }]))),
  estrategia: Object.fromEntries(TEMAS.flatMap((t) => t.estrategias.map((e) => [e.id, { ...e, tema: t.id }]))),
  tactica: Object.fromEntries(TACTICAS.flatMap((g) => g.items.map((x) => [x.id, { ...x, grupo: g.grupo }]))),
};

function normalizarPlan(v) {
  if (v === undefined || v === null || v === "") return { items: [], otro: "" };
  if (typeof v === "string") return { items: [], otro: v }; // datos viejos de texto libre
  if (typeof v !== "object") return { items: [], otro: "" };
  return { items: Array.isArray(v.items) ? v.items.filter((x) => x && x.id) : [], otro: typeof v.otro === "string" ? v.otro : "" };
}
const planLleno = (v) => { const x = normalizarPlan(v); return !!(x.items.length || x.otro.trim()); };

// Texto para el Word: uno por renglón, numerados
function textoPlan(campo, v) {
  const x = normalizarPlan(v);
  const lineas = x.items.map((it) => String(it.texto || CATALOGO[campo.nivel]?.[it.id]?.texto || "").trim()).filter(Boolean);
  for (const l of x.otro.split(/\r?\n/)) if (l.trim()) lineas.push(l.trim().replace(/^\s*[•\-]\s*/, ""));
  return lineas.map((l, i) => `${i + 1}. ${l}`).join("\n");
}

// ---------------------------------------------------------------- SCI-202 punto 11 (sale del SCI-201)
// Amenazas identificadas (201 punto 4) + mensaje general de seguridad (201 punto 12)
function textoSeguridadDesde201(datos201) {
  const { AMENAZAS, textoLista } = require("./evaluacionInicial");
  const d = datos201 || {};
  const partes = [];
  const amenazas = textoLista(AMENAZAS, d.amenazas);
  if (amenazas) partes.push("Amenazas identificadas: " + amenazas);
  const mensajes = textoLista(MENSAJE_CAMPO, d.mensajeSeguridad);
  if (mensajes) partes.push(mensajes.includes("\n") || mensajes.startsWith("•") ? mensajes : "• " + mensajes);
  return partes.join("\n");
}
function textoSeguridad202(v, datos201) {
  const base = textoSeguridadDesde201(datos201);
  const extra = String((v && typeof v === "object" ? v.extra : v) || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => (l.startsWith("•") ? l : "• " + l));
  return [base, ...extra].filter(Boolean).join("\n");
}

module.exports = { textoSeguridadDesde201, textoSeguridad202, TEMAS, TACTICAS, MENSAJES, CATALOGO, OBJETIVOS_CAMPO, ESTRATEGIAS_CAMPO, TACTICAS_CAMPO, MENSAJE_CAMPO, normalizarPlan, planLleno, textoPlan };
