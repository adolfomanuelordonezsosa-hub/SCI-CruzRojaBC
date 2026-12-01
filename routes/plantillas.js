// Organigramas de Administración (el Estado). Administración los crea,
// les pone nombres, quita las áreas que no trabajan y despliega uno para
// TODAS las dependencias. Las dependencias solo lo reciben al crear un reporte.
// Va montado en /api/admin.
const express = require("express");
const OrganigramaPlantilla = require("../models/OrganigramaPlantilla");
const { requiereSesion, soloAdmin } = require("../middleware/auth");
const { obtenerOrganigrama, mapaPosiciones } = require("../utils/organigrama");
const { construirNodos } = require("./organigrama");
const { NOMBRE_ORGANIGRAMA_DEFAULT, RESPONSABLES_DEFAULT, nodosDefault, obtenerResponsables, guardarResponsables } = require("../config/organigramaDefault");

const router = express.Router();
router.use(requiereSesion);

const SECCIONES = ["Operaciones", "Planificación", "Logística", "Administración y Finanzas"];

function resumen(p, conNodos = false) {
  return {
    id: p._id, nombre: p.nombre, descripcion: p.descripcion || "", principal: !!p.principal,
    staffActivo: !!p.staffActivo, seccionesOcultas: p.seccionesOcultas || [],
    delegaciones: p.delegaciones || [], puestos: (p.nodos || []).length,
    conResponsable: (p.nodos || []).filter((n) => (n.personas || []).some((x) => x.nombre)).length,
    actualizado: p.updatedAt, actualizadoPorNombre: p.actualizadoPorNombre || p.creadoPorNombre || "",
    ...(conNodos ? { nodos: p.nodos || [] } : {}),
  };
}

// Organigrama de Administración para los reportes: SIEMPRE el último que se
// hizo o se guardó, y es el mismo para TODAS las dependencias (Estatal,
// Tijuana, Tecate, San Quintín...). Se saltan los que están vacíos. Si no hay
// ninguno, se usan los responsables por defecto (config/organigramaDefault.js).
async function organigramaDeDelegacion() {
  const lista = await OrganigramaPlantilla.find().sort({ updatedAt: -1 }).limit(20).lean();
  const p = lista.find((x) => (x.nodos || []).length) || lista[0];
  if (p) return { ...p, origen: "estado" };
  const mapa = mapaPosiciones(await obtenerOrganigrama());
  return {
    _id: undefined, nombre: NOMBRE_ORGANIGRAMA_DEFAULT, descripcion: "", principal: true, staffActivo: false,
    seccionesOcultas: [], delegaciones: [], nodos: construirNodos(mapa, nodosDefault(await obtenerResponsables())), origen: "default",
  };
}

async function aplicarCuerpo(p, b, req) {
  if (b.nombre !== undefined) {
    const nombre = String(b.nombre || "").trim().slice(0, 150);
    if (!nombre) { const e = new Error(); e.status = 400; e.publico = "Escribe el nombre del organigrama."; throw e; }
    p.nombre = nombre;
  }
  if (b.descripcion !== undefined) p.descripcion = String(b.descripcion || "").slice(0, 1000);
  if (b.staffActivo !== undefined) p.staffActivo = !!b.staffActivo;
  if (b.seccionesOcultas !== undefined) p.seccionesOcultas = (Array.isArray(b.seccionesOcultas) ? b.seccionesOcultas : []).filter((s) => SECCIONES.includes(s));
  if (b.principal !== undefined) p.principal = !!b.principal;
  if (b.nodos !== undefined) {
    const mapa = mapaPosiciones(await obtenerOrganigrama());
    p.nodos = construirNodos(mapa, b.nodos, { staffActivo: p.staffActivo, seccionesOcultas: p.seccionesOcultas });
  }
  p.actualizadoPorNombre = req.usuario.nombre;
}

// Solo hay un organigrama desplegado a la vez (para todas las dependencias).
async function exclusividad(p) {
  if (p.principal) await OrganigramaPlantilla.updateMany({ _id: { $ne: p._id }, principal: true }, { $set: { principal: false } });
}

// ---------------------------------------------------------------- consulta para crear reporte (todos)
router.get("/organigrama-delegacion", async (req, res, next) => {
  try {
    const p = await organigramaDeDelegacion();
    if (!p) return res.json(null);
    res.json({ ...resumen(p, true), origen: p.origen });
  } catch (err) { next(err); }
});

// ---------------------------------------------------------------- responsables por defecto
router.get("/responsables-default", soloAdmin, async (req, res, next) => {
  try { res.json({ lista: await obtenerResponsables(), predeterminados: RESPONSABLES_DEFAULT }); } catch (err) { next(err); }
});
router.put("/responsables-default", soloAdmin, async (req, res, next) => {
  try { res.json({ lista: await guardarResponsables((req.body || {}).lista, req.usuario.nombre) }); } catch (err) { next(err); }
});

// ---------------------------------------------------------------- administración
router.get("/plantillas", soloAdmin, async (req, res, next) => {
  try {
    const lista = await OrganigramaPlantilla.find().sort({ principal: -1, nombre: 1 }).lean();
    res.json(lista.map((p) => resumen(p)));
  } catch (err) { next(err); }
});

router.get("/plantillas/:id", soloAdmin, async (req, res, next) => {
  try {
    const p = await OrganigramaPlantilla.findById(req.params.id).lean();
    if (!p) return res.status(404).json({ error: "Organigrama no encontrado." });
    res.json(resumen(p, true));
  } catch (err) { next(err); }
});

// Nuevo: en blanco, o copia de otro (desde)
router.post("/plantillas", soloAdmin, async (req, res, next) => {
  try {
    const b = req.body || {};
    const p = new OrganigramaPlantilla({ nombre: "Organigrama", creadoPorNombre: req.usuario.nombre });
    if (b.desde) {
      const origen = await OrganigramaPlantilla.findById(b.desde).lean();
      if (!origen) return res.status(404).json({ error: "Organigrama de origen no encontrado." });
      await aplicarCuerpo(p, { nombre: b.nombre || `${origen.nombre} (copia)`, descripcion: origen.descripcion, staffActivo: origen.staffActivo, seccionesOcultas: origen.seccionesOcultas, nodos: origen.nodos.map((n) => ({ ...n, id: String(n._id) })) }, req);
    } else {
      const esPrimero = !(await OrganigramaPlantilla.exists({}));
      // Organigrama nuevo: siempre trae los responsables por defecto
      const cuerpo = { nombre: NOMBRE_ORGANIGRAMA_DEFAULT, principal: esPrimero, ...b, desde: undefined };
      if (!Array.isArray(cuerpo.nodos) || !cuerpo.nodos.length) cuerpo.nodos = nodosDefault(await obtenerResponsables());
      await aplicarCuerpo(p, cuerpo, req);
    }
    await p.save();
    await exclusividad(p);
    res.status(201).json(resumen(p, true));
  } catch (err) { next(err); }
});

router.put("/plantillas/:id", soloAdmin, async (req, res, next) => {
  try {
    const p = await OrganigramaPlantilla.findById(req.params.id);
    if (!p) return res.status(404).json({ error: "Organigrama no encontrado." });
    await aplicarCuerpo(p, req.body || {}, req);
    await p.save();
    await exclusividad(p);
    res.json(resumen(p, true));
  } catch (err) { next(err); }
});

router.delete("/plantillas/:id", soloAdmin, async (req, res, next) => {
  try {
    const p = await OrganigramaPlantilla.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ error: "Organigrama no encontrado." });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
module.exports.organigramaDeDelegacion = organigramaDeDelegacion;
