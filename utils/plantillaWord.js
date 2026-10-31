// =====================================================================
//  LLENADO DEL FORMATO OFICIAL SCI (plantilla original, sin modificarla)
// ---------------------------------------------------------------------
//  Se abre plantillas/Formularios_SCI_NOM010.docx (el documento que nos
//  dieron) y solo se ESCRIBE en él:
//   - el valor va justo después de cada etiqueta ("1. Nombre del Incidente:")
//   - las casillas "[ ]" de la opción elegida pasan a "[X]"
//   - los renglones vacíos de las tablas se llenan (si faltan, se agregan
//     renglones iguales a los de la plantilla)
//   - firmas, croquis y organigrama se insertan como imagen
//  El diseño, tamaños, encabezados y textos de la plantilla no se tocan.
// =====================================================================
const fs = require("fs");
const path = require("path");
const JSZip = require("jszip");
const convert = require("xml-js");
const { imageSize } = require("image-size");
const { textoLista } = require("../config/evaluacionInicial");
const { textoPlan, textoSeguridad202 } = require("../config/planOperativo");

const RAIZ = path.join(__dirname, "..");
const PLANTILLA = path.join(RAIZ, "plantillas", "Formularios_SCI_NOM010.docx");
const ORDEN = ["SCI-201", "SCI-202", "SCI-204", "SCI-205", "SCI-206", "SCI-207", "SCI-211", "SCI-214", "SCI-221"];

// ---------------------------------------------------------------- qué va en cada formulario
// d = despues de la etiqueta · g = sobre los guiones "____" que siguen a la etiqueta
// x = casillas [ ] dentro del mismo párrafo · t = tabla (por el texto de su encabezado)
// f = firma (nombre + imagen) · i = imagen en un párrafo nuevo · org = organigrama
const LLENADO = {
  "SCI-201": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha y hora de preparación:", "fechaPrep"],
    ["d", "3. Lugar del Incidente:", "lugar"],
    ["d", "- Naturaleza del incidente:", "naturaleza"], ["d", "- Amenazas presentes:", "amenazas"],
    ["d", "- Áreas afectadas:", "areasAfectadas"], ["d", "- Aislamiento perimetral:", "aislamiento"],
    ["d", "5. Objetivos Operacionales:", "objetivos"], ["d", "6. Estrategias:", "estrategias"], ["d", "7. Tácticas:", "tacticas"],
    ["d", "8. Ubicación del Puesto de Comando (PC):", "ubicacionPC"], ["d", "9. Ubicación del Área de Espera (AE):", "ubicacionAE"],
    ["d", "10. Ruta de Ingreso:", "rutaIngreso"], ["d", "11. Ruta de Egreso:", "rutaEgreso"],
    ["d", "12. Mensaje General de Seguridad:", "mensajeSeguridad"], ["d", "13. Distribución de Canales de Comunicación:", "canales"],
    ["f", "14. Comandante del Incidente (Nombre, Apellidos y Firma):", "firmaCI"],
    ["i", "15. Mapa Situacional o Croquis del Incidente:", "croquis"],
    ["org", "18. Organigrama Actual de la Estructura:", "organigrama"],
  ],
  "SCI-202": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha y Hora de Prep:", "fechaPrep"],
    ["d", "3. Periodo Operacional No.:", "periodo"], ["d", "4. Fecha/Hora Inicio Periodo:", "periodoInicio"], ["d", "5. Fecha/Hora Fin Periodo:", "periodoFin"],
    ["d", "11. Mensaje General de Seguridad de acuerdo a las amenazas identificadas:", "mensajeSeguridad"], ["d", "12. Pronóstico del Tiempo:", "pronostico"],
    ["t", "6. Objetivo(s)", "plan"],
    ["f", "13. Preparado por Jefe de Planificación (Nombre y Firma):", "firmaPrepara"],
    ["f", "14. Aprobado por Comandante del Incidente (Firma):", "firmaAprueba"],
  ],
  "SCI-204": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha/Hora Prep:", "fechaPrep"],
    ["d", "3. Periodo Operacional No.:", "periodo"], ["d", "4. Fecha/Hora Inicio:", "periodoInicio"], ["d", "5. Fecha/Hora Fin:", "periodoFin"],
    ["x", "6. Posición en la Sección de Operaciones:", "posicion"], ["g", "Nombre específico del puesto / área:", "puestoEspecifico"],
    ["t", "Nombre del Responsable bajo su cargo", "recursos"],
    ["f", "8. Preparado por (Nombre y Firma):", "firmaPrepara"],
    ["f", "9. Aprobado por Jefe Sección de Operaciones (Firma):", "firmaAprueba"],
  ],
  "SCI-205": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha/Hora Prep:", "fechaPrep"],
    ["d", "3. Periodo Operacional No.:", "periodo"], ["d", "4. Fecha/Hora Inicio:", "periodoInicio"], ["d", "5. Fecha/Hora Fin:", "periodoFin"],
    ["t", "6. Sistema / Equipo", "canales"],
    ["f", "11. Preparado por el Líder de la Unidad de Comunicaciones (LUCO) - Nombre, Apellidos y Firma:", "firmaLUCO"],
  ],
  "SCI-206": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha/Hora Prep:", "fechaPrep"],
    ["d", "3. Nombre y Posición de quien prepara:", "preparaNombre"],
    ["d", "4. Periodo Operacional No.:", "periodo"], ["d", "5. Fecha/Hora Inicio:", "periodoInicio"], ["d", "6. Fecha/Hora Fin:", "periodoFin"],
    ["t", "7. Nombre", "instalaciones"], ["t", "17. Nombre Hospital", "hospitales"],
    ["d", "22. Notas adicionales:", "notas"],
    ["f", "23. Firma del Líder de la Unidad Médica:", "firmaUM"],
  ],
  "SCI-207": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"],
    ["x", "2. Lugar de Registro:", "lugarRegistro", { otro: "lugarOtro" }],
    ["d", "3. Nombre del Responsable de la Posición:", "responsablePosicion"],
    ["t", "4. Nombre del Paciente", "pacientes"],
    ["f", "Nombre y firma de quien lo elaboró (Encargado del ACV y/o Líder de la Unidad Médica):", "firmaElaboro"],
  ],
  "SCI-211": [
    ["d", "Nombre del Incidente:", "nombreIncidente"], ["d", "Fecha y hora de preparación:", "fechaPrep"],
    ["x", "Lugar de registro:", "lugarRegistro", { otro: "lugarOtro" }],
    ["t", "1. Solic. ¿Por quién?", "recursos"],
    ["f", "Nombre y firma de quien lo elaboró (Líder de la Unidad de Recursos y/o Registrador de Recursos):", "firmaElaboro"],
  ],
  "SCI-214": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha/Hora Prep:", "fechaPrep"],
    ["d", "3. Periodo Operacional No.:", "periodo"], ["d", "4. Fecha/Hora Inicio:", "periodoInicio"], ["d", "5. Fecha/Hora Fin:", "periodoFin"],
    ["g", "6. Nombre de persona a cargo:", "personaCargo"], ["g", "7. Posición:", "posicion"],
    ["g", "Institución a la que pertenece:", "institucion"], ["d", "8. Lista de Personal Asignado:", "personalAsignado"],
    ["t", "Hora", "eventos"],
    ["f", "10. Preparado por (Nombres, Apellidos, Firma y Posición):", "firmaPrepara"],
  ],
  "SCI-221": [
    ["d", "1. Nombre del Incidente:", "nombreIncidente"], ["d", "2. Fecha/Hora Prep:", "fechaPrep"],
    ["d", "3. Periodo Operacional No.:", "periodo"], ["d", "4. Tiempo Estimado Conclusión:", "conclusion"],
    ["x", "5. Lista de Verificación de la Sección de Planificación:", "checkPlanificacion", { firma: ["Firma JSP:", "firmaJSP"] }],
    ["x", "6. Lista de Verificación de la Sección de Operaciones:", "checkOperaciones", { firma: ["Firma JSO:", "firmaJSO"] }],
    ["x", "7. Lista de Verificación de la Sección de Logística:", "checkLogistica", { firma: ["Firma JSL:", "firmaJSL"] }],
    ["x", "8. Lista de Verificación de la Sección de Administración y Finanzas:", "checkFinanzas", { firma: ["Firma JSAF:", "firmaJSAF"] }],
    ["d", "9. Preparado por (Nombre):", "preparoNombre"], ["d", "10. Posición:", "preparoPosicion"],
  ],
};

// ---------------------------------------------------------------- utilidades XML
const kids = (el) => (el.elements = el.elements || []);
const nuevo = (name, attributes, elements) => ({ type: "element", name, ...(attributes ? { attributes } : {}), elements: elements || [] });
const clonar = (o) => JSON.parse(JSON.stringify(o));
function* recorrer(el, nombre) {
  for (const k of el.elements || []) {
    if (k.type !== "element") continue;
    if (k.name === nombre) yield k;
    yield* recorrer(k, nombre);
  }
}
const hijo = (el, nombre) => (el.elements || []).find((k) => k.name === nombre);
function textoDe(el) {
  let t = "";
  for (const k of el.elements || []) {
    if (k.type === "text") t += k.text;
    else if (k.type === "element") t += k.name === "w:br" || k.name === "w:cr" ? "\n" : textoDe(k);
  }
  return t;
}
const textoW = (k) => (k.elements || []).filter((x) => x.type === "text").map((x) => x.text).join("");
const ponerTextoW = (k, txt) => { k.elements = txt ? [{ type: "text", text: txt }] : []; k.attributes = { ...(k.attributes || {}), "xml:space": "preserve" }; };

// Piezas de texto de un párrafo, en orden (cada w:t y cada salto)
function piezas(p) {
  const out = [];
  let pos = 0;
  for (const r of p.elements || []) {
    if (r.name !== "w:r") continue;
    for (const c of r.elements || []) {
      if (c.name === "w:t") { const t = textoW(c); out.push({ r, c, ini: pos, fin: pos + t.length, t }); pos += t.length; }
      else if (c.name === "w:br" || c.name === "w:cr") { out.push({ r, c, ini: pos, fin: pos + 1, t: "\n", salto: true }); pos += 1; }
      else if (c.name === "w:tab") { out.push({ r, c, ini: pos, fin: pos + 1, t: "\t", salto: true }); pos += 1; }
    }
  }
  return out;
}
const textoParrafo = (p) => piezas(p).map((x) => x.t).join("");

// Formato del texto que se escribe: el de la etiqueta pero sin negritas
function formatoDe(r) {
  const rPr = hijo(r, "w:rPr");
  if (!rPr) return null;
  const c = clonar(rPr);
  c.elements = (c.elements || []).filter((x) => !["w:b", "w:bCs", "w:u", "w:i", "w:iCs"].includes(x.name));
  return c;
}
function runTexto(texto, rPr) {
  const els = [];
  if (rPr) els.push(clonar(rPr));
  String(texto).split("\n").forEach((linea, i) => {
    if (i) els.push(nuevo("w:br"));
    els.push(nuevo("w:t", { "xml:space": "preserve" }, linea ? [{ type: "text", text: linea }] : []));
  });
  return nuevo("w:r", null, els);
}

// Parte el run en la posición "pos" del párrafo y devuelve el índice donde insertar
function partirEn(p, pos) {
  const ps = piezas(p);
  const pieza = ps.find((x) => !x.salto && pos > x.ini && pos < x.fin);
  if (pieza) {
    const idxRun = p.elements.indexOf(pieza.r);
    const idxC = pieza.r.elements.indexOf(pieza.c);
    const corte = pos - pieza.ini;
    const run2 = clonar(pieza.r);
    // run original: hasta el w:t partido; run2: el resto
    pieza.r.elements = pieza.r.elements.slice(0, idxC + 1);
    ponerTextoW(pieza.c, pieza.t.slice(0, corte));
    const rPr2 = hijo(run2, "w:rPr");
    const resto = run2.elements.slice(idxC);
    ponerTextoW(resto[0], pieza.t.slice(corte));
    run2.elements = [...(rPr2 ? [rPr2] : []), ...resto];
    p.elements.splice(idxRun + 1, 0, run2);
    return { idx: idxRun + 1, run: pieza.r };
  }
  // está justo en el borde entre piezas: después de la pieza que termina en pos
  const antes = [...ps].reverse().find((x) => x.fin <= pos);
  if (!antes) return { idx: (p.elements || []).findIndex((x) => x.name === "w:r"), run: null };
  const idxRun = p.elements.indexOf(antes.r);
  const idxC = antes.r.elements.indexOf(antes.c);
  if (idxC < antes.r.elements.length - 1) {
    // el run sigue con más cosas (ej. un salto): se separa
    const run2 = clonar(antes.r);
    const rPr2 = hijo(run2, "w:rPr");
    run2.elements = [...(rPr2 ? [rPr2] : []), ...run2.elements.slice(idxC + 1)];
    antes.r.elements = antes.r.elements.slice(0, idxC + 1);
    p.elements.splice(idxRun + 1, 0, run2);
  }
  return { idx: idxRun + 1, run: antes.r };
}

function insertarRuns(p, pos, runsFn) {
  const { idx, run } = partirEn(p, pos);
  const rPr = run ? formatoDe(run) : null;
  const runs = runsFn(rPr);
  p.elements.splice(idx < 0 ? p.elements.length : idx, 0, ...runs);
}

// Reemplaza un texto del párrafo aunque esté repartido en varios w:t
function reemplazar(p, buscar, nuevoTxt, desde = 0) {
  const ps = piezas(p);
  const total = ps.map((x) => x.t).join("");
  const i = total.indexOf(buscar, desde);
  if (i < 0) return -1;
  const f = i + buscar.length;
  let puesto = false;
  for (const x of ps) {
    if (x.salto || x.fin <= i || x.ini >= f) continue;
    const a = Math.max(i, x.ini) - x.ini, b = Math.min(f, x.fin) - x.ini;
    ponerTextoW(x.c, x.t.slice(0, a) + (puesto ? "" : nuevoTxt) + x.t.slice(b));
    puesto = true;
  }
  return i;
}

// ---------------------------------------------------------------- imágenes
let MEDIA = null; // { zip, rels, contador, tipos:Set }
function idImagen(buffer, ext) {
  MEDIA.contador++;
  const nombre = `sci_${MEDIA.contador}.${ext}`;
  MEDIA.zip.file(`word/media/${nombre}`, buffer);
  const id = `rIdSci${MEDIA.contador}`;
  kids(MEDIA.rels).push(nuevo("Relationship", { Id: id, Type: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image", Target: `media/${nombre}` }));
  MEDIA.tipos.add(ext);
  return id;
}
function runImagen(buffer, anchoMaxPx, altoMaxPx) {
  let dim;
  try { dim = imageSize(buffer); } catch { return null; }
  const ext = { png: "png", jpg: "jpeg", jpeg: "jpeg", gif: "gif" }[dim.type];
  if (!ext) return null;
  const escala = Math.min(anchoMaxPx / dim.width, altoMaxPx / dim.height, 1);
  const cx = Math.round(dim.width * escala * 9525), cy = Math.round(dim.height * escala * 9525);
  const rid = idImagen(buffer, ext);
  const xml = `<w:r xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Imagen SCI"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="sci.${ext}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  return convert.xml2js(xml, { compact: false }).elements[0];
}
function leerUpload(url) {
  try {
    if (!url || !String(url).startsWith("/uploads/")) return null;
    const ruta = path.join(RAIZ, path.normalize(url).replace(/^([/\\])+/, ""));
    if (!ruta.startsWith(path.join(RAIZ, "uploads")) || !fs.existsSync(ruta)) return null;
    return fs.readFileSync(ruta);
  } catch { return null; }
}
const bufferFirma = (v) => (v && typeof v.trazo === "string" && v.trazo.startsWith("data:image/png;base64,") ? Buffer.from(v.trazo.split(",")[1], "base64") : null);

// ---------------------------------------------------------------- valores
function fmtFecha(v) {
  if (!v) return "";
  const d = new Date(v);
  if (isNaN(d)) return String(v);
  return d.toLocaleString("es-MX", { timeZone: "America/Tijuana", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function valorTexto(campo, v) {
  if (v === undefined || v === null || v === "") return "";
  if (campo && campo.tipo === "fechahora") return fmtFecha(v);
  if (campo && campo.tipo === "lista") return textoLista(campo, v);
  if (campo && campo.tipo === "plan") return textoPlan(campo, v);
  if (campo && campo.tipo === "ubicacion") {
    if (typeof v === "string") return v;
    const partes = [v.texto || ""];
    if (Number.isFinite(v.lat) && Number.isFinite(v.lng)) partes.push(`(${v.lat}, ${v.lng})`);
    return partes.filter(Boolean).join(" ");
  }
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "object") return v.nombre || v.texto || "";
  return String(v);
}

// ---------------------------------------------------------------- llenar un bloque (un formulario)
function parrafosDe(bloque) { const out = []; for (const el of bloque) { if (el.name === "w:p") out.push(el); else for (const p of recorrer(el, "w:p")) out.push(p); } return out; }

function llenarBloque(bloque, codigo, def, inc, a, extra) {
  const datos = { ...(a.datos || {}), nombreIncidente: inc.nombre, lugar: inc.lugar };
  // Periodo operacional: lo pone el sistema (número del periodo; inicio = fecha de preparación)
  if (def.campos.some((c) => c.autoSistema === "periodo")) datos.periodo = def.campos.some((c) => c.id === "periodoFin") ? (a.periodo || 1) : (inc.periodoActual || 1);
  if (def.campos.some((c) => c.autoSistema === "inicioPeriodo") && datos.fechaPrep) datos.periodoInicio = datos.fechaPrep;
  // Campos que salen del SCI-201 (ej. 202 punto 11)
  for (const c of def.campos.filter((x) => x.tipo === "desde201")) {
    const a201 = (inc.asignaciones || []).find((x) => x.formulario === "SCI-201");
    datos[c.id] = textoSeguridad202(datos[c.id], a201 && a201.datos);
  }
  const campo = (id) => def.campos.find((c) => c.id === id) || null;
  const pars = parrafosDe(bloque);
  const buscar = (etq) => pars.find((p) => textoParrafo(p).includes(etq));

  for (const [tipo, etq, id, opc] of LLENADO[codigo] || []) {
    if (tipo === "t") { llenarTabla(bloque, etq, campo(id), datos[id], codigo === "SCI-207" ? inc.victimas : null); continue; }
    const p = buscar(etq);
    if (!p) continue;
    const pos = textoParrafo(p).indexOf(etq) + etq.length;
    const v = datos[id];

    if (tipo === "d") {
      const txt = valorTexto(campo(id), v);
      // Listas de varios renglones (objetivos, mensajes…) empiezan abajo de la etiqueta
      if (txt) insertarRuns(p, pos, (rPr) => [runTexto((txt.includes("\n") ? "\n" : " ") + txt, rPr)]);
    } else if (tipo === "g") {
      const txt = valorTexto(campo(id), v);
      if (txt) marcarGuiones(p, pos, txt);
    } else if (tipo === "x") {
      const elegidas = Array.isArray(v) ? v : v ? [v] : [];
      for (const op of elegidas) reemplazar(p, "[ ] " + op, "[X] " + op, pos) >= 0 || reemplazar(p, "[ ]" + op, "[X]" + op, pos);
      if (opc && opc.otro && datos[opc.otro]) {
        const i = textoParrafo(p).indexOf("Otro:", pos);
        if (i >= 0) marcarGuiones(p, i + 5, String(datos[opc.otro]));
      }
      if (opc && opc.firma) {
        const i = textoParrafo(p).indexOf(opc.firma[0], pos);
        if (i >= 0) firmaEn(p, i + opc.firma[0].length, datos[opc.firma[1]], true);
      }
    } else if (tipo === "f") {
      firmaEn(p, pos, v, false);
    } else if (tipo === "i") {
      const buf = leerUpload(v);
      if (buf) insertarParrafoImagen(bloque, p, buf, 690, 520);
    } else if (tipo === "org") {
      // El organigrama tal cual se armó en el sistema (o la imagen que subieron)
      const buf = extra.organigrama || leerUpload(v);
      if (buf) insertarParrafoImagen(bloque, p, buf, 690, 880);
    }
  }
}

// Escribe sobre los guiones "____" que siguen a la posición (o después, si no hay)
function marcarGuiones(p, pos, txt) {
  const total = textoParrafo(p);
  const m = /_{3,}/.exec(total.slice(pos));
  if (m && total.slice(pos, pos + m.index).trim() === "") {
    reemplazar(p, m[0], " " + txt + " ", pos + m.index);
  } else {
    insertarRuns(p, pos, (rPr) => [runTexto(" " + txt, rPr)]);
  }
}

function firmaEn(p, pos, v, sobreGuiones) {
  if (!v || (!v.nombre && !v.trazo)) return;
  const fecha = v.fecha ? fmtFecha(v.fecha) : "";
  if (sobreGuiones) marcarGuiones(p, pos, v.nombre || "");
  else if (v.nombre) insertarRuns(p, pos, (rPr) => [runTexto(" " + v.nombre, rPr)]);
  // "Fecha/Hora: ____" dentro del mismo recuadro (SCI-204)
  const iF = textoParrafo(p).indexOf("Fecha/Hora:", pos);
  if (iF >= 0 && fecha) marcarGuiones(p, iF + "Fecha/Hora:".length, fecha);
  const buf = bufferFirma(v);
  if (buf) {
    const img = runImagen(buf, 170, 60);
    if (img) kids(p).push(nuevo("w:r", null, [nuevo("w:br")]), img);
  }
}

function insertarParrafoImagen(bloque, p, buffer, anchoMax, altoMax) {
  const img = runImagen(buffer, anchoMax, altoMax);
  if (!img) return;
  const pPr = hijo(p, "w:pPr");
  const nuevoP = nuevo("w:p", null, [...(pPr ? [clonar(pPr)] : []), img]);
  // Si la etiqueta termina con el salto de página de la plantilla, la imagen
  // va antes de ese salto (para que quede debajo de la etiqueta, en la misma hoja)
  const nuevos = [nuevoP];
  const ult = [...(p.elements || [])].reverse().find((x) => x.name === "w:r");
  if (ult && (ult.elements || []).some((x) => x.name === "w:br" && x.attributes && x.attributes["w:type"] === "page")) {
    p.elements.splice(p.elements.indexOf(ult), 1);
    nuevos.push(nuevo("w:p", null, [ult]));
  }
  // el párrafo puede estar suelto en el bloque o dentro de una tabla
  const padre = encontrarPadre(bloque, p);
  if (padre) padre.lista.splice(padre.idx + 1, 0, ...nuevos);
}
function encontrarPadre(lista, objetivo) {
  for (let i = 0; i < lista.length; i++) {
    if (lista[i] === objetivo) return { lista, idx: i };
    if (lista[i].elements) { const r = encontrarPadre(lista[i].elements, objetivo); if (r) return r; }
  }
  return null;
}

function llenarTabla(bloque, encabezado, campo, filas, victimas) {
  if (!campo) return;
  let tabla = null;
  for (const el of bloque) {
    const candidatos = el.name === "w:tbl" ? [el, ...recorrer(el, "w:tbl")] : [...recorrer(el, "w:tbl")];
    for (const t of candidatos) {
      const tr0 = (t.elements || []).find((x) => x.name === "w:tr");
      const tc0 = tr0 && (tr0.elements || []).find((x) => x.name === "w:tc");
      if (tc0 && textoDe(tc0).replace(/\s+/g, " ").trim().startsWith(encabezado)) { tabla = t; break; }
    }
    if (tabla) break;
  }
  if (!tabla) return;
  let datos = (Array.isArray(filas) ? filas : []).filter((f) => f && Object.values(f).some((x) => (x && typeof x === "object" ? x.texto || x.lat : String(x ?? "").trim())));
  if (victimas && victimas.length) {
    datos = [...victimas.map((v) => ({ nombre: v.nombre, sexo: v.sexo, edad: v.edad, triage: v.triage, lugarTraslado: v.lugarTraslado, trasladadoPor: v.trasladadoPor, fechaHora: v.fechaHora })), ...datos];
  }
  if (!datos.length) return;
  const filasTabla = tabla.elements.filter((x) => x.name === "w:tr");
  const vacias = filasTabla.slice(1);
  if (!vacias.length) return;
  const molde = clonar(vacias[vacias.length - 1]);
  // faltan renglones: se agregan iguales al último renglón vacío de la plantilla
  while (vacias.length < datos.length) {
    const r = clonar(molde);
    tabla.elements.push(r);
    vacias.push(r);
  }
  datos.forEach((fila, i) => {
    const celdas = vacias[i].elements.filter((x) => x.name === "w:tc");
    (campo.columnas || []).forEach((col, j) => {
      const tc = celdas[j];
      if (!tc) return;
      const txt = valorTexto(col, fila[col.id]);
      if (!txt) return;
      let p = (tc.elements || []).find((x) => x.name === "w:p");
      if (!p) { p = nuevo("w:p"); kids(tc).push(p); }
      // El formato que la plantilla ya trae para ese renglón (marca de párrafo)
      const pPr = hijo(p, "w:pPr");
      const rPrCelda = pPr && hijo(pPr, "w:rPr");
      // Letra y tamaño del encabezado, pero sin su color (blanco) ni negritas
      const rPrEtiqueta = (() => {
        const r0 = [...recorrer(filasTabla[0], "w:r")][0];
        const f = r0 ? formatoDe(r0) : null;
        if (f) f.elements = (f.elements || []).filter((x) => ["w:rFonts", "w:sz", "w:szCs"].includes(x.name));
        return f;
      })();
      kids(p).push(runTexto(txt, rPrCelda ? nuevo("w:rPr", null, clonar(rPrCelda).elements || []) : rPrEtiqueta));
    });
  });
}

// ---------------------------------------------------------------- documento completo
async function generarWordPlantilla(inc, asignaciones, { obtenerFormulario, organigramaPng }) {
  const zip = await JSZip.loadAsync(fs.readFileSync(PLANTILLA));
  const docXml = await zip.file("word/document.xml").async("string");
  const relsXml = await zip.file("word/_rels/document.xml.rels").async("string");
  const tiposXml = await zip.file("[Content_Types].xml").async("string");
  // captureSpacesBetweenElements: conserva los espacios sueltos de la plantilla (" ")
  const doc = convert.xml2js(docXml, { compact: false, captureSpacesBetweenElements: true });
  const rels = convert.xml2js(relsXml, { compact: false });
  const tipos = convert.xml2js(tiposXml, { compact: false });
  MEDIA = { zip, rels: rels.elements[0], contador: 0, tipos: new Set() };

  const body = [...recorrer(doc, "w:body")][0];
  const sectPr = body.elements.find((x) => x.name === "w:sectPr");
  const contenido = body.elements.filter((x) => x !== sectPr);

  // Bloques: desde la tabla de encabezado de cada formulario hasta la siguiente
  const inicios = [];
  contenido.forEach((el, i) => {
    if (el.name !== "w:tbl") return;
    const m = /FORMULARIO\s*(SCI-\d{3})/.exec(textoDe(el));
    if (m) inicios.push({ i, codigo: m[1] });
  });
  const bloques = {};
  inicios.forEach((x, k) => { bloques[x.codigo] = contenido.slice(x.i, k + 1 < inicios.length ? inicios[k + 1].i : contenido.length); });

  const lista = asignaciones.slice().sort((x, y) => ORDEN.indexOf(x.formulario) - ORDEN.indexOf(y.formulario));
  const salida = [];
  lista.forEach((a, n) => {
    const base = bloques[a.formulario];
    const def = obtenerFormulario(a.formulario);
    if (!base || !def) return;
    const bloque = clonar(base);
    llenarBloque(bloque, a.formulario, def, inc, a, { organigrama: organigramaPng });
    // salto de página entre formularios (como en la plantilla)
    const tieneSalto = (el) => [...recorrer(el, "w:br")].some((b) => b.attributes && b.attributes["w:type"] === "page");
    const ultimo = bloque[bloque.length - 1];
    if (n < lista.length - 1 && !(ultimo && ultimo.name === "w:p" && tieneSalto(ultimo))) {
      bloque.push(nuevo("w:p", null, [nuevo("w:r", null, [nuevo("w:br", { "w:type": "page" })])]));
    }
    if (n === lista.length - 1 && ultimo && ultimo.name === "w:p" && tieneSalto(ultimo) && !textoDe(ultimo).trim()) bloque.pop();
    salida.push(...bloque);
  });
  body.elements = [...salida, sectPr].filter(Boolean);

  // ids únicos para las imágenes (al copiar formularios se repiten)
  let id = 1;
  for (const d of recorrer(doc, "wp:docPr")) d.attributes.id = String(id++);

  // tipos de imagen nuevos
  const T = tipos.elements[0];
  for (const ext of MEDIA.tipos) {
    if (!T.elements.some((x) => x.name === "Default" && x.attributes.Extension === ext)) {
      T.elements.unshift(nuevo("Default", { Extension: ext, ContentType: ext === "png" ? "image/png" : ext === "gif" ? "image/gif" : "image/jpeg" }));
    }
  }
  zip.file("word/document.xml", convert.js2xml(doc, { compact: false }));
  zip.file("word/_rels/document.xml.rels", convert.js2xml(rels, { compact: false }));
  zip.file("[Content_Types].xml", convert.js2xml(tipos, { compact: false }));
  MEDIA = null;
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

module.exports = { generarWordPlantilla };
