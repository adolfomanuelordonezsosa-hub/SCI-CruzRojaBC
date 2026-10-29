const mongoose = require("mongoose");

// Datos que llegan desde SQL Server (hospitales, unidades, personal,
// canales de radio...). Se reemplazan completos en cada sincronización.
const catalogoSchema = new mongoose.Schema(
  {
    tipo: { type: String, required: true, index: true }, // "hospitales", "unidades", "personal", "canales"...
    clave: { type: String, required: true },              // id que tiene en SQL Server
    texto: { type: String, required: true },              // lo que se muestra al sugerir
    delegacion: { type: String, default: "" },
    datos: { type: mongoose.Schema.Types.Mixed, default: {} }, // el resto de columnas tal cual
  },
  { timestamps: true }
);
catalogoSchema.index({ tipo: 1, clave: 1 }, { unique: true });

module.exports = mongoose.model("Catalogo", catalogoSchema);
