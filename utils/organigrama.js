// Organigrama SCI: se toma del catálogo que manda SQL Server
// (vw_sci_organigrama). Si todavía no se ha sincronizado, se usa el
// integrado (config/organigramaBase.js), que es idéntico al script SQL.
const Catalogo = require("../models/Catalogo");
const BASE = require("../config/organigramaBase");
const { AREAS_SCI, OBLIGATORIOS, VERIFICA, CODIGOS_204 } = require("../config/areasSci");

// Nombre oficial del responsable según su nivel (NOM-010), por si el
// organigrama llega de SQL Server sin ese dato.
const NIVEL_POR_TIPO = { "Mando": "Comandante", "Staff de Comando": "Oficial", "Sección": "Jefe de Sección", "Rama": "Coordinador", "División": "Supervisor", "Grupo": "Supervisor", "Táctico": "Supervisor", "Recurso": "Líder", "Unidad": "Líder", "Especialista": "Líder", "Área": "Encargado", "Instalación": "Encargado" };

let cache = null;
let cacheHasta = 0;

function jsonSeguro(v, defecto) {
  if (Array.isArray(v)) return v;
  if (typeof v !== "string" || !v.trim()) return defecto;
  try { const r = JSON.parse(v); return Array.isArray(r) ? r : defecto; } catch { return defecto; }
}
function bool(v) { return v === true || v === 1 || v === "1" || v === "true"; }

async function obtenerOrganigrama() {
  if (cache && Date.now() < cacheHasta) return cache;
  const filas = await Catalogo.find({ tipo: "organigrama" }).lean();
  let posiciones, fuente, actualizado = null;
  if (filas.length) {
    fuente = "sql";
    actualizado = filas.reduce((m, f) => (f.updatedAt > m ? f.updatedAt : m), filas[0].updatedAt);
    posiciones = filas.map((f) => {
      const d = f.datos || {};
      return {
        codigo: f.clave,
        padre: d.padre || null,
        nombre: f.texto,
        sigla: d.sigla || "",
        tipo: d.tipo || "",
        seccion: d.seccion || "",
        nivel: Number(d.nivel) || 1,
        orden: Number(d.orden) || 0,
        siempreActiva: bool(d.siempreActiva),
        permiteMultiples: bool(d.permiteMultiples),
        descripcion: d.descripcion || "",
        nivelNom: d.nivelNom || NIVEL_POR_TIPO[d.tipo] || "",
        funciones: jsonSeguro(d.funciones, []).filter((x) => x && x.texto && x.tipo !== "Limitación"), // las limitaciones no se muestran
        formularios: jsonSeguro(d.formularios, []).filter((x) => x && x.formulario),
      };
    });
    // Si el padre de algún puesto no llegó, se cuelga del Comandante
    const codigos = new Set(posiciones.map((p) => p.codigo));
    const raiz = posiciones.find((p) => !p.padre) || posiciones[0];
    for (const p of posiciones) if (p.padre && !codigos.has(p.padre)) p.padre = raiz.codigo;
  } else {
    fuente = "base";
    posiciones = BASE;
  }
  posiciones = posiciones.slice().sort((a, b) => a.nivel - b.nivel || a.orden - b.orden);
  cache = { fuente, actualizado, posiciones, areas: AREAS_SCI, obligatorios: OBLIGATORIOS };
  cacheHasta = Date.now() + 60 * 1000;
  return cache;
}

function limpiarCache() { cache = null; }

function mapaPosiciones(org) {
  return Object.fromEntries(org.posiciones.map((p) => [p.codigo, p]));
}

// Persona a cargo en este momento: la que tiene turno vigente; si nadie
// tiene turno vigente, la primera de la lista.
function personaActual(nodo, ahora = new Date()) {
  const lista = (nodo && nodo.personas) || [];
  if (!lista.length) return null;
  const vigente = lista.find((p) => {
    const ini = p.turnoInicio ? new Date(p.turnoInicio) : null;
    const fin = p.turnoFin ? new Date(p.turnoFin) : null;
    return (ini || fin) && (!ini || ini <= ahora) && (!fin || fin >= ahora);
  });
  return vigente || lista[0];
}

// Arma el organigrama de un incidente en orden (de arriba hacia abajo) y
// dice a quién reporta cada puesto activado. Si el jefe directo de un puesto
// no está activado, reporta al siguiente que sí lo esté (al final, el CI).
function arbolIncidente(org, nodos = []) {
  const mapa = mapaPosiciones(org);
  const porId = Object.fromEntries(nodos.map((n) => [String(n._id), n]));
  const unicoPorCodigo = {};
  for (const n of nodos) if (mapa[n.codigo] && !mapa[n.codigo].permiteMultiples) unicoPorCodigo[n.codigo] = n;

  function padreDeCodigo(codigo, visitados = new Set()) {
    let c = codigo;
    while (c && !visitados.has(c)) {
      visitados.add(c);
      if (unicoPorCodigo[c]) return unicoPorCodigo[c];
      c = mapa[c] ? mapa[c].padre : null;
    }
    return null;
  }
  function padreDe(n) {
    if (n.padreNodo && !n.padreNodo.startsWith("pos:") && porId[n.padreNodo]) return porId[n.padreNodo];
    const desde = n.padreNodo && n.padreNodo.startsWith("pos:") ? n.padreNodo.slice(4) : (mapa[n.codigo] ? mapa[n.codigo].padre : null);
    const p = desde ? padreDeCodigo(desde) : null;
    return p && p !== n ? p : null;
  }
  const hijos = {};
  const raices = [];
  for (const n of nodos) {
    const p = padreDe(n);
    if (p) (hijos[String(p._id)] = hijos[String(p._id)] || []).push(n);
    else raices.push(n);
  }
  const ordenar = (lista) => lista.sort((a, b) => {
    const pa = mapa[a.codigo] || {}, pb = mapa[b.codigo] || {};
    return (pa.nivel || 9) - (pb.nivel || 9) || (pa.orden || 0) - (pb.orden || 0) || String(a.etiqueta).localeCompare(String(b.etiqueta));
  });
  const salida = [];
  const recorrer = (n, profundidad, padre) => {
    salida.push({ nodo: n, pos: mapa[n.codigo] || { nombre: n.codigo, sigla: n.codigo }, profundidad, padre, persona: personaActual(n) });
    for (const h of ordenar(hijos[String(n._id)] || [])) recorrer(h, profundidad + 1, n);
  };
  for (const r of ordenar(raices)) recorrer(r, 0, null);
  return salida;
}

// Qué persona del organigrama queda como responsable de cada formulario de
// cada área (ver config/areasSci.js). Igual que en la pantalla de crear.
function planFormularios(org, nodos = []) {
  const mapa = mapaPosiciones(org);
  const activos = nodos.filter((n) => personaActual(n) && mapa[n.codigo]);
  const porCodigo = {};
  for (const n of activos) (porCodigo[n.codigo] = porCodigo[n.codigo] || []).push(n);
  const activa = (seccion) => seccion === "Mando" || activos.some((n) => mapa[n.codigo].seccion === seccion);
  // Un Jefe de Sección solo lleva bitácora si nadie más trabaja en su sección
  const tieneEquipo = (seccion) => activos.some((n) => mapa[n.codigo].seccion === seccion && mapa[n.codigo].tipo !== "Sección");
  const salida = [];
  for (const a of AREAS_SCI) {
    for (const f of a.formularios) {
      let nodo = null;
      for (const c of f.puestos) if (porCodigo[c]) { nodo = porCodigo[c][0]; break; }
      const obligatorio = OBLIGATORIOS.includes(f.formulario);
      if (!nodo && obligatorio && porCodigo.CI) nodo = porCodigo.CI[0];
      // SCI-221: si nadie más trabaja en la sección, lo prepara su Jefe (una sola persona hace todo)
      if (!nodo && f.formulario === "SCI-221" && !tieneEquipo(a.seccion)) nodo = porCodigo.JSP ? porCodigo.JSP[0] : null;
      if (f.formulario === "SCI-214") {
        if (a.seccion === "Mando") continue;
        if (!nodo) continue;               // sin Jefe: la llevan los puestos de abajo (más adelante)
        if (tieneEquipo(a.seccion)) continue;
      }
      salida.push({ area: a.titulo, seccion: a.seccion, formulario: f.formulario, nodo, obligatorio, activa: activa(a.seccion), verifica: VERIFICA[f.formulario] || "" });
    }
  }
  // Puestos de abajo: cada uno lleva su bitácora (SCI-214) y, si es Rama / División /
  // Grupo / Fuerza de Tarea, también su propio SCI-204. El CI, los Oficiales y los
  // Jefes de Sección no llevan bitácora.
  const titulo = (sec) => (AREAS_SCI.find((x) => x.seccion === sec) || {}).titulo || sec;
  for (const n of activos) {
    const pos = mapa[n.codigo];
    if (pos.tipo === "Mando" || pos.tipo === "Staff de Comando" || pos.tipo === "Sección") continue;
    const etiqueta = pos.nombre + (n.etiqueta ? ` — ${n.etiqueta}` : "");
    const base = { area: titulo(pos.seccion), seccion: pos.seccion, nodo: n, obligatorio: false, activa: true, dinamico: true, etiqueta };
    if (CODIGOS_204.includes(n.codigo)) salida.push({ ...base, formulario: "SCI-204", verifica: VERIFICA["SCI-204"] });
    salida.push({ ...base, formulario: "SCI-214", verifica: "" });
  }
  return salida;
}

module.exports = { obtenerOrganigrama, limpiarCache, mapaPosiciones, personaActual, arbolIncidente, planFormularios };
