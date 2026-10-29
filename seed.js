// Crea el primer administrador. Se corre UNA vez:  npm run seed
// Si el usuario ya existe, no lo toca (no borra nada).
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Usuario = require("./models/Usuario");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sciCruzRojaBC");
  console.log(`Base de datos: "${mongoose.connection.name}"`);
  const usuario = (process.env.ADMIN_USUARIO || "admin").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "CambiaEsto2026";
  if (await Usuario.exists({ usuario })) {
    console.log(`El administrador "${usuario}" ya existe — no se modificó.`);
  } else {
    await Usuario.create({ nombre: process.env.ADMIN_NOMBRE || "Administrador General", usuario, rol: "admin", delegacion: "", passwordHash: await bcrypt.hash(password, 10) });
    console.log(`✅ Administrador creado:  usuario "${usuario}"  contraseña "${password}"`);
    console.log("   Cámbiala desde el panel en cuanto entres.");
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
