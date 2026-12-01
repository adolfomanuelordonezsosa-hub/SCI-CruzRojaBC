require("dotenv").config();
process.env.TZ = process.env.TZ || "America/Tijuana";

const path = require("path");
const fs = require("fs");
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 3000;
const CARPETA_UPLOADS = path.join(__dirname, "uploads");
fs.mkdirSync(CARPETA_UPLOADS, { recursive: true });

app.set("trust proxy", 1);
app.use(express.json({ limit: "6mb" })); // las firmas viajan como imagen dentro del JSON
app.use(express.urlencoded({ extended: true }));

// Cabeceras básicas de seguridad
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  // "strict-origin-when-cross-origin": a otros sitios solo se manda el dominio
  // (no la dirección completa con el token del QR). Los servidores de mapas
  // lo exigen; con "same-origin" bloqueaban las imágenes del mapa.
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
});

app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));
app.use("/uploads", express.static(CARPETA_UPLOADS, { maxAge: "7d" }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/admin", require("./routes/organigrama").router);
app.use("/api/admin", require("./routes/plantillas"));
app.use("/api/llenar", require("./routes/llenar"));
app.use("/api/v1", require("./routes/apiExterna"));

app.get("/api/salud", (req, res) => res.json({ ok: true, base: mongoose.connection.name, estado: mongoose.connection.readyState }));
// Fotos de fondo del inicio de sesión: basta con dejar imágenes en
// public/img/fondos y aparecen solas.
app.get("/api/fondos", (req, res) => {
  try {
    const dir = path.join(__dirname, "public", "img", "fondos");
    const lista = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => `/img/fondos/${encodeURIComponent(f)}`);
    res.json(lista);
  } catch { res.json([]); }
});
app.get("/", (req, res) => res.redirect("/login.html"));

app.use((err, req, res, next) => {
  console.error("Error:", err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.publico || "Ocurrió un error en el servidor." });
});

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sciCruzRojaBC";
mongoose
  .connect(URI, { maxPoolSize: 50 })
  .then(() => {
    console.log(`Conectado a MongoDB — base de datos: "${mongoose.connection.name}"`);
    app.listen(PORT, () => console.log(`Sistema de Comando de Incidentes en el puerto ${PORT}`));
  })
  .catch((err) => {
    console.error("No se pudo conectar a MongoDB:", err.message);
    process.exit(1);
  });
