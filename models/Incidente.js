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
    bitacora: [bitacoraSchema],
  },
  { timestamps: true }
);
incidenteSchema.index({ delegacion: 1, estado: 1, inicio: -1 });

module.exports = mongoose.model("Incidente", incidenteSchema);
