// Organigrama SCI: estructura general (desde SQL Server) y organigrama de
// cada incidente (quién ocupa cada puesto). Va montado en /api/admin.
const express = require("express");
const Incidente = require("../models/Incidente");
const Catalogo = require("../models/Catalogo");
const { requiereSesion, filtroDelegacion } = require("../middleware/auth");
const { obtenerFormulario } = require("../config/formularios");
const { obtenerOrganigrama, mapaPosiciones, personaActual } = require("../utils/organigrama");
const { tokenAleatorio } = require("../utils/seguridad");

const router = express.Router();
router.use(requiereSesion);

const txt = (v, max = 150) => String(v ?? "").trim().slice(0, max);
const escaparRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------------------------------------------------------------- estructura
router.get("/organigrama", async (req, res, next) => {
  try { res.json(await obtenerOrganigrama()); } catch (err) { next(err); }
});

// Lista de personas para elegir responsables. Sin SQL Server, se arma con
// las personas que ya se han usado en reportes anteriores (nombre y
// teléfono); si algún día se carga el catálogo "personal", también entra.
// Primero salen quienes ya ocuparon ese mismo puesto.
router.get("/personal", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().slice(0, 60);
    const re = q ? new RegExp(escaparRegex(q), "i") : null;
    const pos = String(req.query.posicion || "");
    const porNombre = new Map();
    const agregar = (nombre, telefono, extra = {}) => {
      nombre = String(nombre || "").trim();
      if (!nombre || (re && !re.test(nombre))) return;
      const k = nombre.toLowerCase();
      const actual = porNombre.get(k) || { nombre, telefono: "", puesto: "", capacitado: false, veces: 0 };
      if (telefono && !actual.telefono) actual.telefono = telefono;
      if (extra.capacitado) actual.capacitado = true;
      if (extra.puesto && !actual.puesto) actual.puesto = extra.puesto;
      actual.veces++;
      porNombre.set(k, actual);
    };
    const catalogo = await Catalogo.find({ tipo: "personal", ...(re ? { texto: re } : {}) }).limit(300).lean();
    for (const c of catalogo) {
      agregar(c.texto, c.datos?.telefono, { puesto: c.datos?.puesto, capacitado: !!pos && String(c.datos?.posiciones || "").split(",").map((x) => x.trim()).includes(pos) });
    }
    const previos = await Incidente.find(filtroDelegacion(req.usuario), { organigrama: 1, "asignaciones.responsable": 1 }).sort({ inicio: -1 }).limit(150).lean();
    for (const inc of previos) {
      for (const n of inc.organigrama || []) for (const p of n.personas || []) agregar(p.nombre, p.telefono, { capacitado: !!pos && n.codigo === pos });
      for (const a of inc.asignaciones || []) agregar(a.responsable?.nombre, a.responsable?.telefono);
    }
    const lista = [...porNombre.values()].sort((a, b) => b.capacitado - a.capacitado || b.veces - a.veces || a.nombre.localeCompare(b.nombre));
    res.json(lista.slice(0, 40));
  } catch (err) { next(err); }
});

// ---------------------------------------------------------------- reglas de jerarquía
// ¿De qué puestos puede depender un puesto que permite varios?
// - de su padre normal
// - de los "hermanos" de su padre del mismo tipo (ej. un Equipo de
//   Intervención puede ir en una División o en un Grupo)
// - si su padre también es de varios, directo del abuelo (ej. una División
//   sin Rama depende directo del Jefe de Operaciones)
function padresPermitidos(mapa, codigo) {
  const t = mapa[codigo];
  if (!t || !t.padre) return [];
  const padre = mapa[t.padre];
  const lista = new Set([t.padre]);
  if (padre) {
    for (const p of Object.values(mapa)) if (p.padre === padre.padre && p.tipo === padre.tipo && p.permiteMultiples && p.codigo !== padre.codigo) lista.add(p.codigo);
    if (padre.permiteMultiples && padre.padre && mapa[padre.padre] && !mapa[padre.padre].permiteMultiples) lista.add(padre.padre);
  }
  return [...lista];
}

function validarPadre(inc, mapa, codigo, padreNodo) {
  const t = mapa[codigo];
  if (!t.permiteMultiples) return ""; // los puestos únicos cuelgan de su padre fijo
  const permitidos = padresPermitidos(mapa, codigo);
  if (padreNodo && padreNodo.startsWith("pos:")) {
    const c = padreNodo.slice(4);
    if (permitidos.includes(c) && mapa[c] && !mapa[c].permiteMultiples) return padreNodo;
  } else if (padreNodo) {
    const n = inc.organigrama.id(padreNodo);
    if (n && permitidos.includes(n.codigo)) return String(n._id);
  }
  // Por defecto: su padre normal si es puesto único
  if (mapa[t.padre] && !mapa[t.padre].permiteMultiples) return "pos:" + t.padre;
  return null;
}

function limpiarPersonas(lista) {
  return (Array.isArray(lista) ? lista : []).slice(0, 10).map((p) => {
    const ini = p.turnoInicio ? new Date(p.turnoInicio) : null;
    const fin = p.turnoFin ? new Date(p.turnoFin) : null;
    return {
      nombre: txt(p.nombre), telefono: txt(p.telefono, 40), personalId: txt(p.personalId, 40),
      turnoInicio: ini && !isNaN(ini) ? ini : undefined, turnoFin: fin && !isNaN(fin) ? fin : undefined,
      rol: p.rol === "Relevo" ? "Relevo" : "Titular",
    };
  }).filter((p) => p.nombre);
}

// ---------------------------------------------------------------- formularios automáticos
// Al poner a alguien en un puesto, los formularios que le tocan a ese
// puesto quedan con esa persona como responsable (y con su propio QR).
function sincronizarFormularios(inc, nodo, pos, opciones, req) {
  const persona = personaActual(nodo);
  if (!persona) return [];
  const puesto = pos.nombre + (nodo.etiqueta ? ` — ${nodo.etiqueta}` : "");
  const nid = String(nodo._id);
  const hechos = [];
  const ponerResponsable = (a) => {
    a.responsable = { nombre: persona.nombre, telefono: persona.telefono || "", correo: a.responsable?.correo || "", posicion: puesto };
    a.nodoOrganigrama = nid;
  };
  for (const f of pos.formularios || []) {
    if (f.rol !== "Llena") continue;
    const def = obtenerFormulario(f.formulario);
    if (!def) continue;
    let a = inc.asignaciones.find((x) => x.nodoOrganigrama === nid && x.formulario === f.formulario);
    if (a) { ponerResponsable(a); hechos.push(a); continue; }
    if (f.formulario === "SCI-214" && !opciones.crearBitacora) continue;
    // ¿Hay una sección de ese formulario sin responsable y sin llenar? se reutiliza
    const libre = inc.asignaciones.find((x) => x.formulario === f.formulario && !x.nodoOrganigrama && !x.responsable?.nombre && !(x.avance > 0) && x.estado === "pendiente");
    if (libre) {
      ponerResponsable(libre);
      if (def.multiple && !libre.etiqueta) libre.etiqueta = f.formulario === "SCI-214" ? puesto : (nodo.etiqueta || pos.nombre);
      hechos.push(libre);
      continue;
    }
    if (!def.multiple && inc.asignaciones.some((x) => x.formulario === f.formulario)) continue; // ya tiene responsable: no se pisa
    inc.asignaciones.push({
      formulario: f.formulario,
      etiqueta: def.multiple ? (f.formulario === "SCI-214" ? puesto : (nodo.etiqueta || pos.nombre)) : "",
      responsable: {}, token: tokenAleatorio(18),
    });
    a = inc.asignaciones[inc.asignaciones.length - 1];
    ponerResponsable(a);
    hechos.push(a);
  }
  nodo.asignacionesLigadas = [...new Set([...(nodo.asignacionesLigadas || []), ...hechos.map((x) => String(x._id))])];
  if (hechos.length) inc.bitacora.push({ quien: req.usuario.nombre, accion: `${persona.nombre} quedó como responsable de ${hechos.map((x) => x.formulario).join(", ")} (${puesto})` });
  return hechos.map((x) => x.formulario);
}

async function cargar(req, res) {
  const inc = await Incidente.findOne({ _id: req.params.id, ...filtroDelegacion(req.usuario) });
  if (!inc) { res.status(404).json({ error: "Reporte no encontrado." }); return null; }
  if (inc.estado !== "activo") { res.status(423).json({ error: "El reporte está cerrado; el organigrama ya no se puede cambiar." }); return null; }
  return inc;
}

// ---------------------------------------------------------------- organigrama del incidente
router.post("/incidentes/:id/organigrama", async (req, res, next) => {
  try {
    const inc = await cargar(req, res);
    if (!inc) return;
    const org = await obtenerOrganigrama();
    const mapa = mapaPosiciones(org);
    const pos = mapa[req.body.codigo];
    if (!pos) return res.status(400).json({ error: "Puesto no válido." });
    if (!pos.permiteMultiples && inc.organigrama.some((n) => n.codigo === pos.codigo)) {
      return res.status(400).json({ error: `${pos.nombre} ya está en el organigrama; edítalo en lugar de agregar otro.` });
    }
    const padreNodo = validarPadre(inc, mapa, pos.codigo, String(req.body.padreNodo || ""));
    if (padreNodo === null) return res.status(400).json({ error: "Elige de quién depende este puesto." });
    inc.organigrama.push({
      codigo: pos.codigo, etiqueta: pos.permiteMultiples ? txt(req.body.etiqueta, 80) : "",
      padreNodo, personas: limpiarPersonas(req.body.personas), notas: txt(req.body.notas, 1000),
    });
    const nodo = inc.organigrama[inc.organigrama.length - 1];
    inc.bitacora.push({ quien: req.usuario.nombre, accion: `Activó en el organigrama: ${pos.nombre}${nodo.etiqueta ? " — " + nodo.etiqueta : ""}` });
    const formularios = sincronizarFormularios(inc, nodo, pos, { crearBitacora: req.body.crearBitacora !== false }, req);
    await inc.save();
    res.status(201).json({ nodo, formularios });
  } catch (err) { next(err); }
});

router.put("/incidentes/:id/organigrama/:nid", async (req, res, next) => {
  try {
    const inc = await cargar(req, res);
    if (!inc) return;
    const nodo = inc.organigrama.id(req.params.nid);
    if (!nodo) return res.status(404).json({ error: "Puesto no encontrado en el organigrama." });
    const org = await obtenerOrganigrama();
    const mapa = mapaPosiciones(org);
    const pos = mapa[nodo.codigo] || { nombre: nodo.codigo, formularios: [], permiteMultiples: true };
    if (req.body.etiqueta !== undefined && pos.permiteMultiples) nodo.etiqueta = txt(req.body.etiqueta, 80);
    if (req.body.personas !== undefined) nodo.personas = limpiarPersonas(req.body.personas);
    if (req.body.notas !== undefined) nodo.notas = txt(req.body.notas, 1000);
    inc.bitacora.push({ quien: req.usuario.nombre, accion: `Actualizó en el organigrama: ${pos.nombre}${nodo.etiqueta ? " — " + nodo.etiqueta : ""}` });
    const formularios = sincronizarFormularios(inc, nodo, pos, { crearBitacora: req.body.crearBitacora !== false }, req);
    await inc.save();
    res.json({ nodo, formularios });
  } catch (err) { next(err); }
});

router.delete("/incidentes/:id/organigrama/:nid", async (req, res, next) => {
  try {
    const inc = await cargar(req, res);
    if (!inc) return;
    const nodo = inc.organigrama.id(req.params.nid);
    if (!nodo) return res.status(404).json({ error: "Puesto no encontrado en el organigrama." });
    // Se quitan también los puestos que dependían de este (ej. los equipos de una División)
    const quitar = new Set([String(nodo._id)]);
    let cambio = true;
    while (cambio) {
      cambio = false;
      for (const n of inc.organigrama) if (!quitar.has(String(n._id)) && quitar.has(n.padreNodo)) { quitar.add(String(n._id)); cambio = true; }
    }
    // Los formularios NO se borran (pueden tener información); solo se desligan
    for (const a of inc.asignaciones) if (quitar.has(a.nodoOrganigrama)) a.nodoOrganigrama = "";
    const org = await obtenerOrganigrama();
    const pos = mapaPosiciones(org)[nodo.codigo];
    inc.organigrama = inc.organigrama.filter((n) => !quitar.has(String(n._id)));
    inc.bitacora.push({ quien: req.usuario.nombre, accion: `Quitó del organigrama: ${pos ? pos.nombre : nodo.codigo}${nodo.etiqueta ? " — " + nodo.etiqueta : ""}${quitar.size > 1 ? ` y ${quitar.size - 1} puesto(s) que dependían de él` : ""}` });
    await inc.save();
    res.json({ ok: true, quitados: quitar.size });
  } catch (err) { next(err); }
});

module.exports = { router, padresPermitidos, sincronizarFormularios, validarPadre, limpiarPersonas };
