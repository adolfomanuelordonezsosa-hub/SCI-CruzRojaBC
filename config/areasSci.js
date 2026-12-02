// =====================================================================
//  FORMULARIOS POR ÁREA (NOM-010-SSPC-2019)
// ---------------------------------------------------------------------
//  Cada área (sección) lleva SUS formularios una sola vez, aunque tenga
//  varias personas: así no se repiten formularios para lo mismo.
//  "puestos": quién queda como responsable, en orden de preferencia
//  (el primero que esté asignado en el organigrama).
// =====================================================================
const AREAS_SCI = [
  { seccion: "Mando", titulo: "Mando", formularios: [
    { formulario: "SCI-201", puestos: ["CI"] },
  ] },
  { seccion: "Operaciones", titulo: "Sección de Operaciones", formularios: [
    { formulario: "SCI-204", puestos: ["JSO"] },
    { formulario: "SCI-214", puestos: ["JSO"] }, // solo si nadie más trabaja en la sección (ver utils/organigrama.js)
  ] },
  { seccion: "Planificación", titulo: "Sección de Planificación", formularios: [
    { formulario: "SCI-202", puestos: ["JSP"] },
    { formulario: "SCI-211", puestos: ["U-REC"] },   // el JSP solo la revisa y aprueba
    { formulario: "SCI-221", puestos: ["U-DES"] },   // el JSP y el JSO solo la revisan y aprueban
    { formulario: "SCI-214", puestos: ["JSP"] },
  ] },
  { seccion: "Logística", titulo: "Sección de Logística", formularios: [
    { formulario: "SCI-205", puestos: ["U-COM", "JSL"] },
    { formulario: "SCI-206", puestos: ["U-MED", "JSL"] },
    { formulario: "SCI-207", puestos: ["ACV", "U-MED"] }, // Encargado del ACV y Unidad Médica (tabla de uso de formularios)
    { formulario: "SCI-214", puestos: ["JSL"] },
  ] },
  { seccion: "Administración y Finanzas", titulo: "Sección de Administración y Finanzas", formularios: [
    { formulario: "SCI-214", puestos: ["JSAF"] },
  ] },
];

// NOM-010 numeral 7.2 d): los 3 formularios obligatorios. Si nadie de su
// área está asignado, los cubre el Comandante del Incidente.
const OBLIGATORIOS = ["SCI-201", "SCI-207", "SCI-211"];

// Quién REVISA / APRUEBA cada formulario (tabla "Uso de los formularios SCI por
// posiciones", Manual de Campo SCI 2016). Quien lo llena es "puestos".
const VERIFICA = {
  "SCI-201": "Revisa: Jefe de Planificación · Lo archiva: Unidad de Documentación",
  "SCI-202": "Revisan: CI, Oficiales y Jefes de Sección",
  "SCI-204": "Se asegura de que se complete: Jefe de Operaciones",
  "SCI-205": "Aprueba: Comandante del Incidente · Revisan: Jefes de Sección",
  "SCI-206": "Revisan y aprueban: CI y Jefe de Operaciones",
  "SCI-207": "",
  "SCI-211": "Aprueba: CI · Revisa y aprueba: Jefe de Planificación",
  "SCI-214": "",
  "SCI-221": "Aprueba: CI · Revisan y aprueban: Jefes de Operaciones y Planificación",
};

// Puestos que preparan su propio SCI-204 y que llevan su propia bitácora SCI-214
const CODIGOS_204 = ["RAMA", "DIV", "GRP", "FT"];

module.exports = { AREAS_SCI, OBLIGATORIOS, VERIFICA, CODIGOS_204 };
