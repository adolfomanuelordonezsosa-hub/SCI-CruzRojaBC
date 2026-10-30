// Genera el documento Word del SCI completo (o de una sola sección) a partir
// de lo que cada responsable llenó. Cada formulario sale en su propia
// sección del documento (las tablas anchas, en horizontal).
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType,
  ImageRun, BorderStyle, ShadingType, PageOrientation, VerticalAlign, Footer, PageNumber,
} = require("docx");
const { imageSize } = require("image-size");
const { FORMULARIOS, obtenerFormulario } = require("../config/formularios");

const ROJO = "C8102E";
const GRIS = "F2F2F2";
const RAIZ = path.join(__dirname, "..");
const LOGO = fs.readFileSync(path.join(RAIZ, "public", "img", "logo-crm.png"));
const HORIZONTALES = new Set(["SCI-207", "SCI-211"]);

const borde = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const BORDES = { top: borde, bottom: borde, left: borde, right: borde };

function fmtFecha(v) {
  if (!v) return "";
  const d = new Date(v);
  if (isNaN(d)) return String(v);
  return d.toLocaleString("es-MX", { timeZone: "America/Tijuana", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function txt(t, opts = {}) {
  return new TextRun({ text: String(t ?? ""), size: opts.size || 18, bold: !!opts.bold, color: opts.color, italics: opts.italics, font: "Arial" });
}
function parrafo(runs, opts = {}) {
  return new Paragraph({ children: Array.isArray(runs) ? runs : [runs], alignment: opts.align, spacing: { before: opts.antes || 0, after: opts.despues ?? 40 } });
}
// Respeta los saltos de línea que escribió el responsable
function parrafosTexto(valor, size = 18) {
  const lineas = String(valor ?? "").split(/\r?\n/);
  return lineas.map((l) => parrafo(txt(l || " ", { size }), { despues: 0 }));
}

function celda(children, opts = {}) {
  return new TableCell({
    children: Array.isArray(children) ? children : [children],
    borders: BORDES,
    width: opts.ancho ? { size: opts.ancho, type: WidthType.PERCENTAGE } : undefined,
    columnSpan: opts.span,
    shading: opts.fondo ? { type: ShadingType.CLEAR, color: "auto", fill: opts.fondo } : undefined,
    verticalAlign: opts.vAlign || VerticalAlign.TOP,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
  });
}

function imagenDesdeUploads(url, anchoMax, altoMax) {
  try {
    if (!url || !String(url).startsWith("/uploads/")) return null;
    const ruta = path.join(RAIZ, path.normalize(url).replace(/^([/\\])+/, ""));
    if (!ruta.startsWith(path.join(RAIZ, "uploads")) || !fs.existsSync(ruta)) return null;
    const buf = fs.readFileSync(ruta);
    return imagenDesdeBuffer(buf, anchoMax, altoMax);
  } catch { return null; }
}
function imagenDesdeBuffer(buf, anchoMax, altoMax) {
  try {
    const dim = imageSize(buf);
    const tipo = { jpg: "jpg", jpeg: "jpg", png: "png", gif: "gif", bmp: "bmp" }[dim.type];
    if (!tipo) return null;
    const escala = Math.min(anchoMax / dim.width, altoMax / dim.height, 1);
    return new ImageRun({ type: tipo, data: buf, transformation: { width: Math.round(dim.width * escala), height: Math.round(dim.height * escala) } });
  } catch { return null; }
}

function ubicacionComoTexto(v) {
  if (!v) return "";
  if (typeof v === "string") return v;
  const lineas = [];
  if (v.texto) lineas.push(v.texto);
  if (Number.isFinite(v.lat) && Number.isFinite(v.lng)) {
    lineas.push(`Coordenadas: ${v.lat}, ${v.lng}${v.origen === "gps" ? ` (GPS${v.precision ? " ±" + v.precision + " m" : ""})` : ""}`);
    lineas.push(`https://maps.google.com/?q=${v.lat},${v.lng}`);
  }
  return lineas.join("\n");
}

function valorComoTexto(campo, v) {
  if (v === undefined || v === null) return "";
  if (campo.tipo === "ubicacion") return ubicacionComoTexto(v);
  if (campo.tipo === "fechahora") return fmtFecha(v);
  if (Array.isArray(v)) return v.join(", ");
  return String(v);
}

function encabezado(f, inc, a) {
  const logo = new ImageRun({ type: "png", data: LOGO, transformation: { width: 52, height: 65 } });
  const titulo = [
    parrafo(txt("SISTEMA DE COMANDO DE INCIDENTES", { bold: true, size: 24 }), { align: AlignmentType.CENTER }),
    parrafo(txt(f.titulo.toUpperCase(), { bold: true, size: 22, color: ROJO }), { align: AlignmentType.CENTER }),
  ];
  const codigo = [
    parrafo(txt("FORMULARIO", { bold: true, size: 18 }), { align: AlignmentType.CENTER }),
    parrafo(txt(f.codigo, { bold: true, size: 26 }), { align: AlignmentType.CENTER }),
  ];
  const tabla = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [
      celda(parrafo(logo, { align: AlignmentType.CENTER }), { ancho: 15, vAlign: VerticalAlign.CENTER }),
      celda(titulo, { ancho: 65, vAlign: VerticalAlign.CENTER }),
      celda(codigo, { ancho: 20, vAlign: VerticalAlign.CENTER }),
    ] })],
  });
  const meta = [
    `Folio: ${inc.folio}`,
    `Delegación: ${inc.delegacion}`,
    a.etiqueta ? `Sección: ${a.etiqueta}` : null,
    a.responsable?.nombre ? `Responsable: ${a.responsable.nombre}` : null,
    `Estado: ${a.estado === "terminado" ? "Terminado " + fmtFecha(a.terminadoEn) : a.estado === "en_proceso" ? "En proceso" : "Pendiente"}`,
  ].filter(Boolean).join("   ·   ");
  return [tabla, parrafo(txt(meta, { size: 15, italics: true, color: "555555" }), { antes: 60, despues: 120 })];
}

// Celda de "etiqueta + valor" para campos simples
function celdaCampo(campo, valor, ancho, span) {
  const hijos = [parrafo(txt(campo.etiqueta + ":", { bold: true, size: 17 }), { despues: 20 })];
  if (campo.tipo === "imagen") {
    const img = imagenDesdeUploads(valor, 600, 420);
    hijos.push(img ? parrafo(img, { align: AlignmentType.CENTER }) : parrafo(txt(valor ? "(imagen no disponible)" : " ")));
  } else if (campo.tipo === "firma") {
    const v = valor || {};
    hijos.push(parrafo(txt(v.nombre || " ")));
    if (v.trazo) {
      const buf = Buffer.from(String(v.trazo).split(",")[1] || "", "base64");
      const img = imagenDesdeBuffer(buf, 200, 70);
      if (img) hijos.push(parrafo(img));
    }
    if (v.fecha) hijos.push(parrafo(txt(fmtFecha(v.fecha), { size: 14, color: "666666" })));
  } else if (campo.tipo === "casillas") {
    const marcadas = Array.isArray(valor) ? valor : [];
    hijos.push(parrafo((campo.opciones || []).map((o, i) => txt(`${i ? "    " : ""}${marcadas.includes(o) ? "☒" : "☐"} ${o}`, { size: 17 }))));
  } else if (campo.tipo === "seleccion") {
    hijos.push(parrafo((campo.opciones || []).map((o, i) => txt(`${i ? "   " : ""}${valor === o ? "☒" : "☐"} ${o}`, { size: 17 }))));
  } else {
    hijos.push(...parrafosTexto(valorComoTexto(campo, valor)));
  }
  return celda(hijos, { ancho, span });
}

function tablaDatos(campo, filas) {
  const cols = campo.columnas || [];
  const util = (filas || []).filter((f) => Object.values(f || {}).some((x) => String(x ?? "").trim()));
  const mostrar = util.length ? util : [{}, {}, {}];
  const anchoCol = Math.floor(100 / cols.length);
  return [
    parrafo(txt(campo.etiqueta, { bold: true, size: 19 }), { antes: 120, despues: 60 }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ tableHeader: true, children: cols.map((c) => celda(parrafo(txt(c.etiqueta, { bold: true, size: 15 })), { ancho: anchoCol, fondo: GRIS })) }),
        ...mostrar.map((fila) => new TableRow({ children: cols.map((c) => celda(parrafosTexto(valorComoTexto(c, fila[c.id]), 16), { ancho: anchoCol })) })),
      ],
    }),
  ];
}

function cuerpoFormulario(f, inc, a) {
  const datos = { ...(a.datos || {}) };
  // Campos que se llenan solos con la información del incidente
  for (const c of f.campos) if (c.auto) datos[c.id] = inc[c.auto.split(".")[1]];
  // SCI-207: las víctimas de la app de triage van primero
  if (f.recibeTriage) {
    const deTriage = (inc.victimas || []).map((v) => ({
      nombre: v.nombre, sexo: v.sexo, edad: v.edad, triage: v.triage, lugarTraslado: v.lugarTraslado, trasladadoPor: v.trasladadoPor, fechaHora: v.fechaHora,
    }));
    datos.pacientes = [...deTriage, ...(Array.isArray(datos.pacientes) ? datos.pacientes : [])];
  }

  const bloques = [...encabezado(f, inc, a)];
  let fila = [];
  let ocupado = 0;
  const cerrarFila = () => {
    if (!fila.length) return;
    bloques.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: fila })] }));
    fila = []; ocupado = 0;
  };
  for (const c of f.campos) {
    if (c.tipo === "aviso") {
      cerrarFila();
      bloques.push(parrafo(txt(c.etiqueta, { bold: true, size: 22, color: ROJO }), { align: AlignmentType.CENTER, antes: 120, despues: 120 }));
      continue;
    }
    if (c.tipo === "tabla") {
      cerrarFila();
      bloques.push(...tablaDatos(c, datos[c.id]));
      bloques.push(parrafo(txt(" "), { despues: 60 }));
      continue;
    }
    const ancho = c.ancho === "medio" ? 50 : c.ancho === "tercio" ? 33 : 100;
    if (ocupado + ancho > 100) cerrarFila();
    fila.push(celdaCampo(c, datos[c.id], ancho));
    ocupado += ancho;
    if (ocupado >= 99) cerrarFila();
  }
  cerrarFila();
  return bloques;
}

/**
 * @param inc            incidente (lean)
 * @param asignaciones   null = todas (en el orden oficial de los formularios)
 */
async function generarWordIncidente(inc, asignaciones = null) {
  const orden = (cod) => FORMULARIOS.findIndex((f) => f.codigo === cod);
  const lista = (asignaciones || inc.asignaciones || []).slice().sort((x, y) => orden(x.formulario) - orden(y.formulario));

  const secciones = [];
  if (!asignaciones) {
    // Portada / resumen general
    const filas = [
      ["Folio", inc.folio], ["Incidente", inc.nombre], ["Tipo", inc.tipo], ["Delegación", inc.delegacion],
      ["Lugar", inc.lugar], ["Prioridad", inc.prioridad], ["Inicio", fmtFecha(inc.inicio)],
      ["Cierre", inc.cierre ? fmtFecha(inc.cierre) : "Activo"], ["Creado por", inc.creadoPorNombre],
      ["Víctimas registradas (triage)", String((inc.victimas || []).length)],
    ];
    secciones.push({
      properties: {},
      children: [
        parrafo(new ImageRun({ type: "png", data: LOGO, transformation: { width: 110, height: 137 } }), { align: AlignmentType.CENTER, antes: 600 }),
        parrafo(txt("SISTEMA DE COMANDO DE INCIDENTES", { bold: true, size: 40 }), { align: AlignmentType.CENTER, antes: 300 }),
        parrafo(txt("Cruz Roja Mexicana — Baja California", { size: 26, color: ROJO, bold: true }), { align: AlignmentType.CENTER, despues: 400 }),
        new Table({ width: { size: 80, type: WidthType.PERCENTAGE }, alignment: AlignmentType.CENTER, rows: filas.map(([k, v]) => new TableRow({ children: [celda(parrafo(txt(k, { bold: true, size: 20 })), { ancho: 35, fondo: GRIS }), celda(parrafosTexto(v || "—", 20), { ancho: 65 })] })) }),
        parrafo(txt("Formularios incluidos:", { bold: true, size: 20 }), { antes: 300 }),
        ...lista.map((a) => {
          const f = obtenerFormulario(a.formulario);
          return parrafo(txt(`• ${a.formulario} — ${f ? f.titulo : ""}${a.etiqueta ? " (" + a.etiqueta + ")" : ""} — ${a.estado === "terminado" ? "Terminado" : a.estado === "en_proceso" ? "En proceso " + (a.avance || 0) + "%" : "Pendiente"}`, { size: 18 }));
        }),
        parrafo(txt(`Documento generado el ${fmtFecha(new Date())}`, { size: 16, italics: true, color: "777777" }), { antes: 400 }),
      ],
    });
  }

  for (const a of lista) {
    const f = obtenerFormulario(a.formulario);
    if (!f) continue;
    const horizontal = HORIZONTALES.has(f.codigo);
    secciones.push({
      properties: {
        page: {
          size: horizontal ? { orientation: PageOrientation.LANDSCAPE, width: 12240, height: 15840 } : { width: 12240, height: 15840 },
          margin: { top: 720, bottom: 720, left: 720, right: 720 },
        },
      },
      footers: {
        default: new Footer({ children: [parrafo([txt(`${inc.folio} · ${f.codigo} · Página `, { size: 14, color: "777777" }), new TextRun({ children: [PageNumber.CURRENT], size: 14, color: "777777" })], { align: AlignmentType.RIGHT })] }),
      },
      children: cuerpoFormulario(f, inc, a),
    });
  }

  const doc = new Document({
    creator: "Sistema de Comando de Incidentes — Cruz Roja Mexicana BC",
    title: `${inc.folio} — ${inc.nombre}`,
    styles: { default: { document: { run: { font: "Arial" } } } },
    sections: secciones.length ? secciones : [{ children: [parrafo(txt("Sin secciones."))] }],
  });
  return Packer.toBuffer(doc);
}

module.exports = { generarWordIncidente };
