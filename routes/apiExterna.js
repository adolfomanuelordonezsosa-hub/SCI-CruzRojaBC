// =====================================================================
//  API EXTERNA (versión 1)
//  - App de triage de los paramédicos -> manda víctimas al SCI-207
//  - Sincronización con SQL Server     -> catálogos y respaldo
//  Todas las llamadas llevan la cabecera:  x-api-key: <llave>
//  (las llaves se ponen en la variable API_KEYS, separadas por coma)
//  Documentación completa: API_TRIAGE.md
// =====================================================================
const express = require("express");
const Incidente = require("../models/Incidente");
const Catalogo = require("../models/Catalogo");
const { requiereLlaveApi } = require("../middleware/auth");
const { FORMULARIOS } = require("../config/formularios");
const { limpiarCache } = require("../utils/organigrama");

const router = express.Router();
router.use(requiereLlaveApi);

const TRIAGE = { rojo: "Rojo", amarillo: "Amarillo", verde: "Verde", negro: "Negro", red: "Rojo", yellow: "Amarillo", green: "Verde", black: "Negro" };

function normalizarVictima(v) {
  const t = TRIAGE[String(v.triage || v.clasificacion || "").trim().toLowerCase()] || "";
  const fecha = v.fechaHora ? new Date(v.fechaHora) : new Date();
  return {
    idExterno: String(v.idExterno || v.id || "").slice(0, 80),
    nombre: String(v.nombre || "Desconocido").slice(0, 150),
    sexo: String(v.sexo || "").slice(0, 20),
    edad: String(v.edad ?? "").slice(0, 20),
    triage: t,
    lugarTraslado: String(v.lugarTraslado || "").slice(0, 200),
    trasladadoPor: String(v.trasladadoPor || "").slice(0, 200),
    fechaHora: isNaN(fecha) ? new Date() : fecha,
    notas: String(v.notas || "").slice(0, 1000),
    origen: String(v.origen || "app-triage").slice(0, 40),
    recibido: new Date(),
  };
}

// Lista de incidentes activos (para que la app de triage elija a cuál mandar)
router.get("/incidentes", async (req, res, next) => {
  try {
    const filtro = { estado: req.query.estado === "cerrado" ? "cerrado" : "activo" };
    if (req.query.delegacion) filtro.delegacion = String(req.query.delegacion);
    const lista = await Incidente.find(filtro).select("folio nombre tipo delegacion lugar inicio estado").sort({ inicio: -1 }).limit(100).lean();
    res.json(lista.map(({ _id, ...i }) => i));
  } catch (err) { next(err); }
});

// Recibe una o varias víctimas. Si ya existe una con el mismo idExterno se
// ACTUALIZA (ej. cambió de amarillo a rojo, o ya se trasladó), no se duplica.
router.post("/incidentes/:folio/victimas", async (req, res, next) => {
  try {
    const entrada = Array.isArray(req.body) ? req.body : Array.isArray(req.body?.victimas) ? req.body.victimas : [req.body];
    if (!entrada.length || entrada.length > 500) return res.status(400).json({ error: "Manda entre 1 y 500 víctimas." });
    // Se reintenta si otra petición guardó el mismo incidente al mismo tiempo
    let inc, nuevas, actualizadas;
    for (let intento = 0; intento < 4; intento++) {
      inc = await Incidente.findOne({ folio: req.params.folio });
      if (!inc) return res.status(404).json({ error: "No existe un incidente con ese folio." });
      if (inc.estado !== "activo") return res.status(423).json({ error: "El incidente ya está cerrado." });
      nuevas = 0; actualizadas = 0;
      for (const bruta of entrada) {
        const v = normalizarVictima(bruta || {});
        const existente = v.idExterno && inc.victimas.find((x) => x.idExterno === v.idExterno);
        if (existente) { Object.assign(existente, v); actualizadas++; }
        else { inc.victimas.push(v); nuevas++; }
      }
      inc.bitacora.push({ quien: "API triage", accion: `Recibió ${nuevas} víctima(s) nueva(s) y ${actualizadas} actualización(es)` });
      try { await inc.save(); break; }
      catch (e) { if (e.name !== "VersionError" || intento === 3) throw e; }
    }
    res.status(201).json({ ok: true, nuevas, actualizadas, total: inc.victimas.length });
  } catch (err) { next(err); }
});

router.get("/incidentes/:folio/victimas", async (req, res, next) => {
  try {
    const inc = await Incidente.findOne({ folio: req.params.folio }).select("victimas").lean();
    if (!inc) return res.status(404).json({ error: "No existe un incidente con ese folio." });
    res.json(inc.victimas);
  } catch (err) { next(err); }
});

// Catálogos desde SQL Server: reemplaza TODO el catálogo de ese tipo con
// lo que se mande (así lo que borres en SQL Server también desaparece aquí).
router.put("/catalogos/:tipo", async (req, res, next) => {
  try {
    const tipo = String(req.params.tipo).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
    const registros = Array.isArray(req.body) ? req.body : req.body?.registros;
    if (!tipo || !Array.isArray(registros)) return res.status(400).json({ error: "Manda { registros: [ { clave, texto, ... } ] }" });
    if (registros.length > 20000) return res.status(400).json({ error: "Máximo 20,000 registros por catálogo." });
    const ops = [];
    const claves = [];
    for (const r of registros) {
      const clave = String(r.clave ?? r.id ?? "").trim();
      const texto = String(r.texto ?? r.nombre ?? "").trim();
      if (!clave || !texto) continue;
      claves.push(clave);
      const { clave: _c, id: _i, texto: _t, delegacion, ...datos } = r;
      ops.push({
        updateOne: {
          filter: { tipo, clave },
          update: { $set: { tipo, clave, texto: texto.slice(0, 300), delegacion: String(delegacion || ""), datos } },
          upsert: true,
        },
      });
    }
    if (ops.length) await Catalogo.bulkWrite(ops, { ordered: false });
    const borrados = req.query.reemplazar === "0" ? { deletedCount: 0 } : await Catalogo.deleteMany({ tipo, clave: { $nin: claves } });
    if (tipo === "organigrama") limpiarCache();
    res.json({ ok: true, tipo, recibidos: registros.length, guardados: ops.length, borrados: borrados.deletedCount });
  } catch (err) { next(err); }
});

// Respaldo: devuelve incidentes cambiados desde una fecha, ya "aplanados"
// para guardarlos en tablas de SQL Server.
router.get("/respaldo/incidentes", async (req, res, next) => {
  try {
    const desde = req.query.desde ? new Date(req.query.desde) : new Date(0);
    const lista = await Incidente.find({ updatedAt: { $gt: isNaN(desde) ? new Date(0) : desde } })
      .sort({ updatedAt: 1 }).limit(Math.min(Number(req.query.limite) || 200, 500)).lean();
    res.json(lista.map((i) => ({
      folio: i.folio, nombre: i.nombre, tipo: i.tipo, delegacion: i.delegacion, lugar: i.lugar,
      prioridad: i.prioridad, estado: i.estado, inicio: i.inicio, cierre: i.cierre || null,
      creadoPor: i.creadoPorNombre, actualizado: i.updatedAt,
      secciones: (i.asignaciones || []).map((a) => ({
        id: String(a._id), formulario: a.formulario, etiqueta: a.etiqueta, responsable: a.responsable?.nombre || "",
        estado: a.estado, avance: a.avance, actualizado: a.actualizado || null, datosJson: JSON.stringify(a.datos || {}),
      })),
      victimas: (i.victimas || []).map((v) => ({
        id: String(v._id), idExterno: v.idExterno, nombre: v.nombre, sexo: v.sexo, edad: v.edad, triage: v.triage,
        lugarTraslado: v.lugarTraslado, trasladadoPor: v.trasladadoPor, fechaHora: v.fechaHora,
      })),
    })));
  } catch (err) { next(err); }
});

router.get("/formularios", (req, res) => res.json(FORMULARIOS.map((f) => ({ codigo: f.codigo, titulo: f.titulo }))));

module.exports = router;
