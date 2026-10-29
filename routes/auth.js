const express = require("express");
const bcrypt = require("bcryptjs");
const Usuario = require("../models/Usuario");
const Sesion = require("../models/Sesion");
const { requiereSesion } = require("../middleware/auth");
const { tokenAleatorio } = require("../utils/seguridad");

const router = express.Router();
const HORAS_SESION = 12;

// Freno simple contra adivinar contraseñas: 10 intentos fallidos por IP
// cada 15 minutos.
const intentos = new Map();
function bloqueado(ip) {
  const r = intentos.get(ip);
  if (!r) return false;
  if (Date.now() - r.desde > 15 * 60 * 1000) { intentos.delete(ip); return false; }
  return r.n >= 10;
}
function fallo(ip) {
  const r = intentos.get(ip) || { n: 0, desde: Date.now() };
  r.n++; intentos.set(ip, r);
}

router.post("/login", async (req, res, next) => {
  try {
    const ip = req.ip;
    if (bloqueado(ip)) return res.status(429).json({ error: "Demasiados intentos. Espera 15 minutos." });
    const usuario = String(req.body.usuario || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const u = await Usuario.findOne({ usuario });
    if (!u || !u.activo || !(await bcrypt.compare(password, u.passwordHash))) {
      fallo(ip);
      return res.status(401).json({ error: "Usuario o contraseña incorrectos." });
    }
    intentos.delete(ip);
    const token = tokenAleatorio(32);
    await Sesion.create({ token, usuario: u._id, expira: new Date(Date.now() + HORAS_SESION * 3600 * 1000) });
    u.ultimoAcceso = new Date();
    await u.save();
    res.json({ token, usuario: { id: u._id, nombre: u.nombre, usuario: u.usuario, rol: u.rol, delegacion: u.delegacion } });
  } catch (err) { next(err); }
});

router.get("/yo", requiereSesion, (req, res) => {
  const u = req.usuario;
  res.json({ id: u._id, nombre: u.nombre, usuario: u.usuario, rol: u.rol, delegacion: u.delegacion });
});

router.post("/logout", requiereSesion, async (req, res) => {
  await Sesion.deleteOne({ token: req.tokenSesion });
  res.json({ ok: true });
});

router.post("/cambiar-password", requiereSesion, async (req, res, next) => {
  try {
    const { actual, nueva } = req.body;
    if (!nueva || String(nueva).length < 6) return res.status(400).json({ error: "La nueva contraseña debe tener al menos 6 caracteres." });
    const u = await Usuario.findById(req.usuario._id);
    if (!(await bcrypt.compare(String(actual || ""), u.passwordHash))) return res.status(400).json({ error: "La contraseña actual no coincide." });
    u.passwordHash = await bcrypt.hash(String(nueva), 10);
    await u.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
