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
    { formulario: "SCI-207", puestos: ["ACV", "JSO"] },
    { formulario: "SCI-214", puestos: ["JSO"] },
  ] },
  { seccion: "Planificación", titulo: "Sección de Planificación", formularios: [
    { formulario: "SCI-202", puestos: ["JSP"] },
    { formulario: "SCI-211", puestos: ["U-REC", "JSP"] },
    { formulario: "SCI-221", puestos: ["JSP", "U-DES"] },
    { formulario: "SCI-214", puestos: ["JSP"] },
  ] },
  { seccion: "Logística", titulo: "Sección de Logística", formularios: [
    { formulario: "SCI-205", puestos: ["U-COM", "JSL"] },
    { formulario: "SCI-206", puestos: ["U-MED", "JSL"] },
    { formulario: "SCI-214", puestos: ["JSL"] },
  ] },
  { seccion: "Administración y Finanzas", titulo: "Sección de Administración y Finanzas", formularios: [
    { formulario: "SCI-214", puestos: ["JSAF"] },
  ] },
];

// NOM-010 numeral 7.2 d): los 3 formularios obligatorios. Si nadie de su
// área está asignado, los cubre el Comandante del Incidente.
const OBLIGATORIOS = ["SCI-201", "SCI-207", "SCI-211"];

module.exports = { AREAS_SCI, OBLIGATORIOS };
