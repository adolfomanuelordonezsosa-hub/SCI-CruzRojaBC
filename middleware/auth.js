const Sesion = require("../models/Sesion");
const Usuario = require("../models/Usuario");

// Lee el token de sesión ("Authorization: Bearer xxx" o ?token=xxx para
// descargas directas) y deja en req.usuario al administrador.
async function requiereSesion(req, res, next) {
  try {
    const cabecera = req.headers.authorization || "";
    const token = cabecera.startsWith("Bearer ") ? cabecera.slice(7) : req.query.token;
    if (!token) return res.status(401).json({ error: "Inicia sesión." });
    const sesion = await Sesion.findOne({ token, expira: { $gt: new Date() } }).lean();
    if (!sesion) return res.status(401).json({ error: "Tu sesión expiró. Vuelve a iniciar sesión." });
    const usuario = await Usuario.findById(sesion.usuario).lean();
    if (!usuario || !usuario.activo) return res.status(401).json({ error: "Usuario inactivo." });
    req.usuario = usuario;
    req.tokenSesion = token;
    next();
  } catch (err) {
    next(err);
  }
}

function soloAdmin(req, res, next) {
  if (req.usuario?.rol !== "admin") return res.status(403).json({ error: "Solo un administrador puede hacer esto." });
  next();
}

// Filtro de Mongo según lo que el usuario tiene permitido ver.
function filtroDelegacion(usuario) {
  if (usuario.rol === "admin") return {}; // los admin ven todo el estado
  return { delegacion: usuario.delegacion || "__sin_delegacion__" };
}

// Para la API externa (app de triage y sincronización con SQL Server).
function requiereLlaveApi(req, res, next) {
  const llave = req.headers["x-api-key"];
  const validas = String(process.env.API_KEYS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!validas.length) return res.status(503).json({ error: "La API externa no está configurada (falta API_KEYS)." });
  if (!llave || !validas.includes(llave)) return res.status(401).json({ error: "Llave de API inválida." });
  next();
}

module.exports = { requiereSesion, soloAdmin, filtroDelegacion, requiereLlaveApi };
