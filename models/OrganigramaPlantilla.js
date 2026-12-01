const mongoose = require("mongoose");

// Organigrama que arma Administración (el Estado). El que está desplegado
// ("principal") es el mismo para TODAS las dependencias: cuando cualquiera
// crea un reporte, se copia solo al incidente. Solo hay uno desplegado.
const personaSchema = new mongoose.Schema(
  {
    nombre: { type: String, default: "" },
    telefono: { type: String, default: "" },
    personalId: { type: String, default: "" },
    rol: { type: String, default: "Titular" },
  },
  { _id: false }
);

const nodoSchema = new mongoose.Schema(
  {
    codigo: { type: String, required: true },
    etiqueta: { type: String, default: "" },
    padreNodo: { type: String, default: "" },
    personas: [personaSchema],
    notas: { type: String, default: "" },
  },
  { _id: true }
);

const plantillaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, default: "" },
    principal: { type: Boolean, default: false },
    staffActivo: { type: Boolean, default: false },
    seccionesOcultas: [{ type: String }], // áreas que no están trabajando
    nodos: [nodoSchema],
    delegaciones: [{ type: String }],     // (ya no se usa: el desplegado aplica a todas)
    creadoPorNombre: String,
    actualizadoPorNombre: String,
  },
  { timestamps: true }
);
plantillaSchema.index({ delegaciones: 1 });

module.exports = mongoose.model("OrganigramaPlantilla", plantillaSchema);
