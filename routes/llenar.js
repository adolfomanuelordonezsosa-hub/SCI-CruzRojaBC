// Rutas PÚBLICAS para los responsables que entran con el QR.
// No necesitan usuario: el enlace (token largo y aleatorio) es su llave y
// solo abre SU sección de SU incidente.
const express = require("express");
const Incidente = require("../models/Incidente");
const Catalogo = require("../models/Catalogo");
const OpcionesCampo = require("../models/OpcionesCampo");
const { obtenerOrganigrama, arbolIncidente } = require("../utils/organigrama");
const { obtenerFormulario, calcularAvance } = require("../config/formularios");
const { limpiarDatos } = require("../utils/limpiarDatos");
const { textoSeguridadDesde201 } = require("../config/planOperativo");
const { subirImagen } = require("../utils/subidas");

const router = express.Router();

function tokenValido(t) {
  return typeof t === "string" && /^[A-Za-z0-9_-]{20,60}$/.test(t);
}

async function buscarPorToken(token, proyeccionExtra = {}) {
  token = String(token || "").trim().replace(/[^A-Za-z0-9_-]/g, "");
  if (!tokenValido(token)) return null;
  const inc = await Incidente.findOne(
    { "asignaciones.token": token },
    { folio: 1, nombre: 1, tipo: 1, delegacion: 1, lugar: 1, estado: 1, inicio: 1, coordenadas: 1, organigrama: 1, organigramaImagen: 1, periodoActual: 1, asignaciones: { $elemMatch: { token } }, ...proyeccionExtra }
  ).lean();
  if (!inc || !inc.asignaciones?.length) return null;
  return { inc, a: inc.asignaciones[0] };
}

router.get("/:token", async (req, res, next) => {
  try {
    const r = await buscarPorToken(req.params.token, { victimas: 1 });
    if (!r) return res.status(404).json({ error: "Este enlace no es válido o ya fue reemplazado. Pide el QR nuevo al administrador." });
    const { inc, a } = r;
    const f = obtenerFormulario(a.formulario);
    // La primera vez que el RESPONSABLE abre su sección se registran solas
    // la apertura y la "fecha y hora de preparación" del formulario.
    // (Cuando la administración abre el enlace para revisarlo, ?vista=admin,
    // no se marca nada.)
    const esVistaAdmin = req.query.vista === "admin";
    a.datos = a.datos || {};
    if (!esVistaAdmin && inc.estado === "activo") {
      const ahora = new Date();
      const llevaFechaPrep = f && f.campos.some((c) => c.id === "fechaPrep" && c.autoApertura);
      if (llevaFechaPrep && !a.datos.fechaPrep) {
        const set = { "asignaciones.$.datos.fechaPrep": ahora.toISOString() };
        if (!a.abiertoPrimeraVez) set["asignaciones.$.abiertoPrimeraVez"] = ahora;
        // Solo se escribe si sigue vacía (por si dos celulares abren al mismo tiempo)
        const r2 = await Incidente.updateOne(
          { _id: inc._id, asignaciones: { $elemMatch: { _id: a._id, "datos.fechaPrep": { $in: [null, ""] } } } },
          { $set: set }
        );
        if (r2.modifiedCount) a.datos.fechaPrep = set["asignaciones.$.datos.fechaPrep"];
        else a.datos.fechaPrep = (await buscarPorToken(req.params.token))?.a?.datos?.fechaPrep || "";
      } else if (!a.abiertoPrimeraVez) {
        await Incidente.updateOne({ _id: inc._id, "asignaciones._id": a._id }, { $set: { "asignaciones.$.abiertoPrimeraVez": ahora } });
      }
    }
    // Opciones que configuró la administración para las preguntas de este formulario
    const prefijo = a.formulario + ".";
    const conf = await OpcionesCampo.find({ clave: { $regex: "^" + a.formulario.replace(/[^A-Z0-9-]/gi, "") + "\\." } }).lean();
    const opciones = {};
    for (const o of conf) if (o.opciones?.length || o.ayuda) opciones[o.clave.slice(prefijo.length)] = { opciones: o.opciones || [], ayuda: o.ayuda || "" };
    // Organigrama del incidente (para llenar nombres solos y para el SCI-201)
    let organigrama = [];
    try {
      const arbol = arbolIncidente(await obtenerOrganigrama(), inc.organigrama || []);
      organigrama = arbol.map((e) => ({
        codigo: e.nodo.codigo, puesto: e.pos.nombre, etiqueta: e.nodo.etiqueta || "", profundidad: e.profundidad,
        nombre: e.persona?.nombre || "", reportaA: e.padre ? (arbol.find((x) => x.nodo === e.padre)?.persona?.nombre || "") : "",
      }));
    } catch { organigrama = []; }
    // Lo que el formulario toma del SCI-201 (mensaje de seguridad, ubicación para el clima)
    let desde201 = null;
    if (f && f.campos.some((c) => c.tipo === "desde201" || c.tipo === "clima")) {
      const i201 = await Incidente.findOne({ _id: inc._id }, { asignaciones: { $elemMatch: { formulario: "SCI-201" } } }).lean();
      const a201 = (i201?.asignaciones || []).find((x) => x.formulario === "SCI-201");
      const d201 = a201?.datos || {};
      const punto = [d201.ubicacionPC, d201.ubicacionAE].find((u) => u && Number.isFinite(u.lat) && Number.isFinite(u.lng));
      desde201 = {
        seguridad: textoSeguridadDesde201(d201),
        coordenadas: inc.coordenadas && Number.isFinite(inc.coordenadas.lat) ? { ...inc.coordenadas, origen: "Ubicación del incidente" } : punto ? { lat: punto.lat, lng: punto.lng, origen: "Puesto de Comando (SCI-201)" } : null,
      };
    }
    res.json({
      desde201,
      opciones,
      organigrama,
      organigramaImagen: inc.organigramaImagen || "",
      incidente: { folio: inc.folio, nombre: inc.nombre, tipo: inc.tipo, delegacion: inc.delegacion, lugar: inc.lugar, estado: inc.estado, inicio: inc.inicio, coordenadas: inc.coordenadas, periodoActual: inc.periodoActual || 1 },
      asignacion: { formulario: a.formulario, etiqueta: a.etiqueta, responsable: a.responsable, estado: a.estado, version: a.version, datos: a.datos || {}, actualizado: a.actualizado, periodo: a.periodo || 1 },
      formulario: f,
      victimas: f?.recibeTriage ? inc.victimas || [] : undefined,
      soloLectura: inc.estado !== "activo" || a.estado === "terminado",
    });
  } catch (err) { next(err); }
});

// Guarda (autoguardado o "terminar"). Solo toca ESTA sección.
router.put("/:token", async (req, res, next) => {
  try {
    const token = req.params.token;
    const r = await buscarPorToken(token);
    if (!r) return res.status(404).json({ error: "Enlace no válido." });
    const { inc, a } = r;
    if (inc.estado !== "activo") return res.status(423).json({ error: "El reporte ya fue cerrado por la administración; solo se puede consultar." });
    if (a.estado === "terminado") return res.status(423).json({ error: "Esta sección ya se marcó como terminada. Pide a la administración que la reabra si necesitas cambiarla." });

    const datos = limpiarDatos(a.formulario, req.body.datos);
    // Los campos que pone el sistema (fecha de preparación) no los cambia el celular
    if (a.datos && a.datos.fechaPrep) datos.fechaPrep = a.datos.fechaPrep;
    const terminar = req.body.terminar === true;
    // Al terminar, si no eligieron la hora de fin del periodo, se pone la hora actual
    const defF = obtenerFormulario(a.formulario);
    if (terminar && defF && defF.campos.some((c) => c.finPeriodo) && !datos.periodoFin) datos.periodoFin = new Date().toISOString();
    const versionCliente = Number.isFinite(Number(req.body.version)) ? Number(req.body.version) : 0;
    const avance = calcularAvance(a.formulario, datos);
    const ahora = new Date();

    const set = {
      "asignaciones.$.datos": datos,
      "asignaciones.$.avance": avance,
      "asignaciones.$.actualizado": ahora,
      "asignaciones.$.estado": terminar ? "terminado" : "en_proceso",
    };
    if (terminar) set["asignaciones.$.terminadoEn"] = ahora;

    // Solo se guarda si nadie más guardó esta misma sección desde que la
    // abriste (por si dos celulares abrieron el mismo QR).
    const resultado = await Incidente.updateOne(
      { _id: inc._id, estado: "activo", asignaciones: { $elemMatch: { token, version: versionCliente, estado: { $ne: "terminado" } } } },
      {
        $set: set,
        $inc: { "asignaciones.$.version": 1 },
        ...(terminar ? { $push: { bitacora: { quien: a.responsable?.nombre || "Responsable", accion: `Terminó ${a.formulario}${a.etiqueta ? " — " + a.etiqueta : ""}` } } } : {}),
      }
    );
    if (!resultado.modifiedCount) {
      const actual = await buscarPorToken(token);
      return res.status(409).json({
        error: "Otra persona guardó cambios en esta misma sección desde otro celular. Se cargará la versión más reciente.",
        version: actual?.a?.version, datos: actual?.a?.datos,
      });
    }
    res.json({ ok: true, version: versionCliente + 1, avance, estado: set["asignaciones.$.estado"], guardado: ahora });
  } catch (err) { next(err); }
});

// Personal de Cruz Roja para elegir (ej. SCI-214 "Lista de personal asignado").
// Solo nombre, delegación, nivel y cursos; primero los de la delegación del reporte.
router.get("/:token/personal", async (req, res, next) => {
  try {
    const r = await buscarPorToken(req.params.token);
    if (!r) return res.status(404).json({ error: "Enlace no válido." });
    const lista = await Catalogo.find({ tipo: "personal" }).limit(5000).lean();
    const del = r.inc.delegacion;
    res.json(lista
      .map((c) => ({ nombre: c.texto, delegacion: c.delegacion || "", nivel: c.datos?.nivel || c.datos?.puesto || "", cursos: Array.isArray(c.datos?.cursos) ? c.datos.cursos : [], institucion: c.datos?.institucion || "Cruz Roja Mexicana" }))
      .sort((a, b) => (a.delegacion === del ? 0 : 1) - (b.delegacion === del ? 0 : 1) || a.delegacion.localeCompare(b.delegacion) || a.nombre.localeCompare(b.nombre)));
  } catch (err) { next(err); }
});

// Fotos / croquis
router.post("/:token/imagen", async (req, res, next) => {
  const r = await buscarPorToken(req.params.token).catch(() => null);
  if (!r) return res.status(404).json({ error: "Enlace no válido." });
  if (r.inc.estado !== "activo") return res.status(423).json({ error: "El reporte está cerrado." });
  subirImagen.single("imagen")(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) return res.status(400).json({ error: "No llegó ninguna imagen." });
    res.json({ url: `/uploads/sci/${req.file.filename}` });
  });
});

// Sugerencias de catálogos (hospitales, unidades, personal) que vienen de SQL Server
router.get("/:token/catalogo/:tipo", async (req, res, next) => {
  try {
    const r = await buscarPorToken(req.params.token);
    if (!r) return res.status(404).json({ error: "Enlace no válido." });
    const filtro = { tipo: String(req.params.tipo).slice(0, 40) };
    if (req.query.q) filtro.texto = new RegExp(String(req.query.q).slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    // Primero lo de su delegación, luego lo del resto del estado
    const lista = await Catalogo.find(filtro).limit(40).lean();
    lista.sort((x, y) => (y.delegacion === r.inc.delegacion) - (x.delegacion === r.inc.delegacion) || x.texto.localeCompare(y.texto));
    res.json(lista.slice(0, 20).map((c) => ({ texto: c.texto, datos: c.datos })));
  } catch (err) { next(err); }
});

module.exports = router;
