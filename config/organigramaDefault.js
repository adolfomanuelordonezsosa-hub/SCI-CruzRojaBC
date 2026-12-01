// =====================================================================
//  RESPONSABLES POR DEFECTO DEL ORGANIGRAMA (Administración / Estado)
// ---------------------------------------------------------------------
//  Siempre aparecen al crear un organigrama nuevo y, si todavía no hay
//  ningún organigrama, en los reportes. De aquí salen también los
//  encabezados (responsable) de los formularios SCI de cada área.
//  Para cambiar un nombre, solo se edita esta lista.
// =====================================================================
const NOMBRE_ORGANIGRAMA_DEFAULT = "Organigrama Estatal";

const RESPONSABLES_DEFAULT = [
  { codigo: "CI", personas: ["Valeria de la Torre B"] },
  { codigo: "JSO", personas: ["Ulises Rodriguez Fernandez"] },
  { codigo: "JSP", personas: ["Mariana Martinez Sanchez"] },
  { codigo: "JSL", personas: ["Rafael Hernandez Hernandez"] },
  { codigo: "JSAF", personas: ["Irma Palominoz", "Ernesto Cruz"] },
];

// Nodos listos para guardar (ids temporales "d1", "d2"...)
function nodosDefault() {
  return RESPONSABLES_DEFAULT.map((r, i) => ({
    id: "d" + (i + 1),
    codigo: r.codigo,
    etiqueta: "",
    padreNodo: "",
    personas: r.personas.map((nombre, k) => ({ nombre, telefono: "", rol: k === 0 ? "Titular" : "Relevo" })),
  }));
}

module.exports = { NOMBRE_ORGANIGRAMA_DEFAULT, RESPONSABLES_DEFAULT, nodosDefault };
