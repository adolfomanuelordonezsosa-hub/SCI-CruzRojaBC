// Organigramas de Administración (el Estado). Administración los crea,
// les pone nombres, quita las áreas que no trabajan y los asigna a cada
// dependencia. Las dependencias solo los reciben al crear un reporte.
// Va montado en /api/admin.
const express = require("express");
const OrganigramaPlantilla = require("../models/OrganigramaPlantilla");
const { requiereSesion, soloAdmin } = require("../middleware/auth");
const { DELEGACIONES } = require("../config/formularios");
const { obtenerOrganigrama, mapaPosiciones } = require("../utils/organigrama");
const { construirNodos } = require("./organigrama");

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

// Organigrama que le toca a una dependencia: el asignado o, si no tiene, el principal.
async function organigramaDeDelegacion(delegacion) {
  let p = await OrganigramaPlantilla.findOne({ delegaciones: delegacion }).lean();
  let origen = "asignado";
  if (!p) { p = await OrganigramaPlantilla.findOne({ principal: true }).lean(); origen = "principal"; }
  if (!p) return null;
  return { ...p, origen };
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
  if (b.delegaciones !== undefined) p.delegaciones = [...new Set((Array.isArray(b.delegaciones) ? b.delegaciones : []).filter((d) => DELEGACIONES.includes(d)))];
  if (b.nodos !== undefined) {
    const mapa = mapaPosiciones(await obtenerOrganigrama());
    p.nodos = construirNodos(mapa, b.nodos, { staffActivo: p.staffActivo, seccionesOcultas: p.seccionesOcultas });
  }
  p.actualizadoPorNombre = req.usuario.nombre;
}

// Una dependencia solo trabaja con un organigrama; y solo hay un principal.
async function exclusividad(p) {
  if (p.delegaciones.length) await OrganigramaPlantilla.updateMany({ _id: { $ne: p._id } }, { $pull: { delegaciones: { $in: p.delegaciones } } });
  if (p.principal) await OrganigramaPlantilla.updateMany({ _id: { $ne: p._id }, principal: true }, { $set: { principal: false } });
}

// ---------------------------------------------------------------- consulta para crear reporte (todos)
router.get("/organigrama-delegacion", async (req, res, next) => {
  try {
    const delegacion = req.usuario.rol === "admin" ? String(req.query.delegacion || "") : req.usuario.delegacion;
    const p = await organigramaDeDelegacion(delegacion);
    if (!p) return res.json(null);
    res.json({ ...resumen(p, true), origen: p.origen });
  } catch (err) { next(err); }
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
      await aplicarCuerpo(p, { nombre: "Nuevo organigrama", principal: esPrimero, ...b, desde: undefined }, req);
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
