const mongoose = require("mongoose");

// Solo administradores y subadministradores inician sesión.
// Los responsables de cada sección NO tienen cuenta: entran con el QR.
const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    usuario: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    rol: { type: String, enum: ["admin", "subadmin"], default: "subadmin" },
    // Subadmin: solo ve / crea reportes de su delegación.
    // Admin: delegacion vacía = todo el estado.
    delegacion: { type: String, default: "" },
    activo: { type: Boolean, default: true },
    ultimoAcceso: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Usuario", usuarioSchema);
