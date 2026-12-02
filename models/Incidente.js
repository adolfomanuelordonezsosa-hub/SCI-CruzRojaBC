const mongoose = require("mongoose");

// Cada "asignación" es una parte del reporte SCI (un formulario) que llena
// una persona responsable desde su celular, con su propio enlace / QR.
// Se guardan por separado dentro del incidente, y cada guardado actualiza
// SOLO su asignación — por eso muchas personas pueden llenar el mismo
// reporte al mismo tiempo sin pisarse.
const asignacionSchema = new mongoose.Schema(
  {
    formulario: { type: String, required: true },  // "SCI-201", "SCI-214"...
    etiqueta: { type: String, default: "" },        // ej. "División A", "Unidad Médica"
    responsable: {
      nombre: { type: String, default: "" },
      telefono: { type: String, default: "" },
      correo: { type: String, default: "" },
      posicion: { type: String, default: "" },
    },
    token: { type: String, required: true, index: true },
    nodoOrganigrama: { type: String, default: "" }, // nodo del organigrama al que está ligada
    verifica: { type: String, default: "" },        // quién revisa / aprueba este formulario (tabla de uso de formularios)
    area: { type: String, default: "" },            // área/sección dueña del formulario (ej. "Sección de Planificación")
    periodo: { type: Number, default: 1 },          // periodo operacional al que pertenece (202, 204, 205, 206, 214)
    datos: { type: mongoose.Schema.Types.Mixed, default: {} },
    estado: { type: String, enum: ["pendiente", "en_proceso", "terminado"], default: "pendiente" },
    avance: { type: Number, default: 0 },
    version: { type: Number, default: 0 },
    abiertoPrimeraVez: Date,
    actualizado: Date,
    terminadoEn: Date,
  },
  { _id: true }
);

// Víctimas que llegan desde la app de triage de los paramédicos.
const victimaSchema = new mongoose.Schema(
  {
    idExterno: { type: String, default: "" }, // id en la app de triage (para no duplicar)
    nombre: String,
    sexo: String,
    edad: String,
    triage: { type: String, default: "" }, // Rojo / Amarillo / Verde / Negro
    lugarTraslado: String,
    trasladadoPor: String,
    fechaHora: Date,
    notas: String,
    origen: { type: String, default: "app-triage" },
    recibido: { type: Date, default: Date.now },
  },
  { _id: true }
);

// Organigrama del incidente: cada "nodo" es un puesto SCI activado.
// Los puestos que permiten varios (Divisiones, Grupos, Ramas...) tienen un
// nodo por cada uno, con su etiqueta (ej. "División A") y de quién dependen.
// Un puesto puede tener varias personas por turnos (titular y relevos).
const personaNodoSchema = new mongoose.Schema(
  {
    nombre: { type: String, default: "" },
    telefono: { type: String, default: "" },
    personalId: { type: String, default: "" }, // clave en SQL Server, si salió de la lista
    turnoInicio: Date,
    turnoFin: Date,
    rol: { type: String, default: "Titular" }, // Titular / Relevo
  },
  { _id: true }
);
const nodoOrganigramaSchema = new mongoose.Schema(
  {
    codigo: { type: String, required: true },     // código del puesto (CI, JSO, DIV...)
    etiqueta: { type: String, default: "" },       // para los que pueden ser varios
    padreNodo: { type: String, default: "" },      // id de otro nodo o "pos:CODIGO"
    personas: [personaNodoSchema],
    notas: { type: String, default: "" },
    asignacionesLigadas: [{ type: String }],       // formularios que se llenan con este responsable
    creado: { type: Date, default: Date.now },
  },
  { _id: true }
);

const bitacoraSchema = new mongoose.Schema(
  { fecha: { type: Date, default: Date.now }, quien: String, accion: String },
  { _id: false }
);

const incidenteSchema = new mongoose.Schema(
  {
    folio: { type: String, required: true, unique: true }, // ej. TIJ-20261029-001
    nombre: { type: String, required: true, trim: true },
    tipo: { type: String, default: "" },
    delegacion: { type: String, required: true },
    lugar: { type: String, default: "" },
    coordenadas: { lat: Number, lng: Number },
    descripcion: { type: String, default: "" },
    prioridad: { type: String, enum: ["Baja", "Media", "Alta", "Crítica"], default: "Alta" },
    estado: { type: String, enum: ["activo", "cerrado"], default: "activo", index: true },
    inicio: { type: Date, default: Date.now },
    cierre: Date,
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
    creadoPorNombre: String,
    asignaciones: [asignacionSchema],
    victimas: [victimaSchema],
    organigrama: [nodoOrganigramaSchema],
    staffActivo: { type: Boolean },                 // Staff de Comando encendido / apagado
    seccionesOcultas: [{ type: String }],           // áreas quitadas por Administración
    plantillaId: { type: mongoose.Schema.Types.ObjectId, ref: "OrganigramaPlantilla" },
    plantillaNombre: { type: String, default: "" }, // organigrama de Administración que se usó
    periodoActual: { type: Number, default: 1 },    // periodo operacional en curso
    organigramaImagen: { type: String, default: "" }, // imagen del organigrama tal cual se armó (SCI-201, punto 18)
    organigramaFirma: { type: String, default: "" },  // huella para saber si la imagen está al día
    bitacora: [bitacoraSchema],
  },
  { timestamps: true }
);
incidenteSchema.index({ delegacion: 1, estado: 1, inicio: -1 });

module.exports = mongoose.model("Incidente", incidenteSchema);
