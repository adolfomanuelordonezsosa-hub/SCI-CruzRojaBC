const mongoose = require("mongoose");

// Listas de opciones que la administración configura para cada pregunta
// de los formularios SCI (ej. "Mensaje general de seguridad"). Al llenar,
// el responsable puede tocar una opción en lugar de escribirla.
// clave = "SCI-201.objetivos"  o, para columnas de tabla, "SCI-202.plan.objetivo"
const opcionesCampoSchema = new mongoose.Schema(
  {
    clave: { type: String, required: true, unique: true },
    opciones: [{ type: String, trim: true }],
    ayuda: { type: String, default: "" }, // instrucción corta que se muestra debajo de la pregunta
    actualizadoPor: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("OpcionesCampo", opcionesCampoSchema);
