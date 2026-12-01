const mongoose = require("mongoose");

// Organigrama que arma Administración (el Estado). Se asigna a una o varias
// dependencias (delegaciones); cuando una dependencia crea un reporte, el
// organigrama asignado se copia solo al incidente.
// Una dependencia solo puede tener UN organigrama asignado a la vez.
// El organigrama "principal" se usa en las dependencias que no tienen uno propio.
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
    delegaciones: [{ type: String }],     // dependencias que trabajan con este organigrama
    creadoPorNombre: String,
    actualizadoPorNombre: String,
  },
  { timestamps: true }
);
plantillaSchema.index({ delegaciones: 1 });

module.exports = mongoose.model("OrganigramaPlantilla", plantillaSchema);
