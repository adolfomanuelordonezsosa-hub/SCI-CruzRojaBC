// =====================================================================
//  RESPONSABLES POR DEFECTO DEL ORGANIGRAMA (Administración / Estado)
// ---------------------------------------------------------------------
//  Siempre aparecen al crear un organigrama nuevo y, si todavía no hay
//  ningún organigrama, en los reportes. De aquí salen también los
//  encabezados (responsable) de los formularios SCI de cada área.
//  Estos son los nombres predeterminados; Administración los puede
//  cambiar desde el panel (Organigrama SCI → Responsables por defecto) y
//  se guardan en la base de datos.
// =====================================================================
const NOMBRE_ORGANIGRAMA_DEFAULT = "Organigrama Estatal";

const RESPONSABLES_DEFAULT = [
  { codigo: "CI", personas: ["Valeria de la Torre B"] },
  { codigo: "JSO", personas: ["Ulises Rodriguez Fernandez"] },
  { codigo: "JSP", personas: ["Mariana Martinez Sanchez"] },
  { codigo: "JSL", personas: ["Rafael Hernandez Hernandez"] },
  { codigo: "JSAF", personas: ["Irma Palominoz", "Ernesto Cruz"] },
];

const Catalogo = require("../models/Catalogo");
const FILTRO = { tipo: "config-sci", clave: "responsablesDefault" };

function limpiar(lista) {
  const porCodigo = Object.fromEntries((Array.isArray(lista) ? lista : []).map((r) => [r.codigo, r]));
  return RESPONSABLES_DEFAULT.map((d) => {
    const r = porCodigo[d.codigo];
    if (!r) return d;
    return { codigo: d.codigo, personas: (Array.isArray(r.personas) ? r.personas : []).map((x) => String(x || "").trim().slice(0, 150)).filter(Boolean).slice(0, 4) };
  });
}

// Los que están guardados por Administración o, si no, los predeterminados
async function obtenerResponsables() {
  const c = await Catalogo.findOne(FILTRO).lean();
  return c && c.datos && Array.isArray(c.datos.lista) ? limpiar(c.datos.lista) : RESPONSABLES_DEFAULT;
}
async function guardarResponsables(lista, quien) {
  const limpia = limpiar(lista);
  await Catalogo.updateOne(FILTRO, { $set: { texto: "Responsables por defecto del organigrama", datos: { lista: limpia, actualizadoPor: quien } } }, { upsert: true });
  return limpia;
}

// Nodos listos para guardar (ids temporales "d1", "d2"...)
function nodosDefault(lista = RESPONSABLES_DEFAULT) {
  return lista.filter((r) => r.personas.length).map((r, i) => ({
    id: "d" + (i + 1),
    codigo: r.codigo,
    etiqueta: "",
    padreNodo: "",
    // Si el puesto lleva dos personas (Administración y Finanzas), las dos
    // quedan juntas como responsables del puesto y salen en el organigrama
    // y en los encabezados de los formularios.
    personas: [{ nombre: r.personas.join(", "), telefono: "", rol: "Titular" }],
  }));
}

module.exports = { NOMBRE_ORGANIGRAMA_DEFAULT, RESPONSABLES_DEFAULT, nodosDefault, obtenerResponsables, guardarResponsables };
