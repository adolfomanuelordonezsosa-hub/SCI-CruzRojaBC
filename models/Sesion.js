const mongoose = require("mongoose");

// Sesiones guardadas en la base: así el servidor puede reiniciarse (o
// tener varias copias corriendo) sin que nadie pierda su sesión.
const sesionSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  creada: { type: Date, default: Date.now },
  // Mongo borra sola la sesión cuando llega esta fecha.
  expira: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = mongoose.model("Sesion", sesionSchema);
