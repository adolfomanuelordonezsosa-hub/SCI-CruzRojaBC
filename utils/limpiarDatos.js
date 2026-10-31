const { obtenerFormulario } = require("../config/formularios");
const { todasLasOpciones, normalizarLista } = require("../config/evaluacionInicial");
const { CATALOGO, normalizarPlan } = require("../config/planOperativo");

// Solo deja pasar los campos que existen en la definición del formulario,
// con tamaños razonables. Así nadie puede meter basura a la base desde el
// enlace público.
const MAX_TEXTO = 5000;
const MAX_FILAS = 300;

function texto(v, max = MAX_TEXTO) {
  if (v === null || v === undefined) return "";
  return String(v).slice(0, max);
}

function valorCampo(campo, v) {
  switch (campo.tipo) {
    case "numero":
      return v === "" || v === null || v === undefined || isNaN(Number(v)) ? "" : Number(v);
    case "casillas":
      return Array.isArray(v) ? v.filter((x) => (campo.opciones || []).includes(x)) : [];
    case "seleccion": {
      // Opciones que dependen de otra columna (ej. Tipo según la Clase en el SCI-211)
      const validas = campo.opcionesSegun ? Object.values(campo.opcionesSegun.mapa).flat() : campo.opciones || [];
      return validas.includes(v) ? v : "";
    }
    case "persona":
    case "hospital":
      return texto(v, 200);
    case "firma": {
      if (!v || typeof v !== "object") return { nombre: "", trazo: "" };
      const trazo = typeof v.trazo === "string" && v.trazo.startsWith("data:image/png;base64,") && v.trazo.length < 400000 ? v.trazo : "";
      return { nombre: texto(v.nombre, 200), trazo, fecha: trazo || v.nombre ? texto(v.fecha, 40) : "" };
    }
    case "ubicacion": {
      if (typeof v === "string") return { texto: texto(v, 500) }; // datos viejos de texto
      if (!v || typeof v !== "object") return { texto: "" };
      const lat = Number(v.lat), lng = Number(v.lng);
      const valida = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && v.lat !== "" && v.lat !== null;
      return {
        texto: texto(v.texto, 500),
        ...(valida ? { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 } : {}),
        ...(valida && Number.isFinite(Number(v.precision)) ? { precision: Math.round(Number(v.precision)) } : {}),
        ...(valida ? { origen: v.origen === "gps" ? "gps" : "busqueda" } : {}),
      };
    }
    case "lista": {
      const x = normalizarLista(v);
      const validas = todasLasOpciones(campo);
      let sel = [...new Set(x.sel.filter((o) => validas.includes(o)))];
      if (campo.max) sel = sel.slice(0, campo.max);
      const salida = { sel };
      if (campo.otro) salida.otro = texto(x.otro, 200);
      if (campo.detalle) salida.detalle = texto(x.detalle, 1500);
      else if (typeof v === "string") salida.detalle = texto(v, 1500); // datos viejos de texto libre
      for (const e of campo.extras || []) salida[e.id] = e.tipo === "seleccion" ? ((e.opciones || []).includes(x[e.id]) ? x[e.id] : "") : texto(x[e.id], 300);
      return salida;
    }
    case "plan": {
      const x = normalizarPlan(v);
      const cat = CATALOGO[campo.nivel] || {};
      const vistos = new Set();
      const items = [];
      for (const it of x.items.slice(0, 40)) {
        if (!cat[it.id] || vistos.has(it.id)) continue;
        vistos.add(it.id);
        items.push({ id: it.id, texto: texto(it.texto || cat[it.id].texto, 400) });
      }
      return { items, otro: texto(x.otro, 2000) };
    }
    case "desde201":
      return { extra: texto(v && typeof v === "object" ? v.extra : v, 1500) };
    case "imagen":
      return typeof v === "string" && v.startsWith("/uploads/") ? v.slice(0, 300) : "";
    case "tabla": {
      if (!Array.isArray(v)) return [];
      return v.slice(0, MAX_FILAS).map((fila) => {
        const limpia = {};
        for (const col of campo.columnas || []) limpia[col.id] = valorCampo(col, fila ? fila[col.id] : "");
        return limpia;
      });
    }
    default:
      return texto(v);
  }
}

function limpiarDatos(codigo, datos) {
  const f = obtenerFormulario(codigo);
  const salida = {};
  if (!f || !datos || typeof datos !== "object") return salida;
  for (const campo of f.campos) {
    if (campo.tipo === "aviso" || campo.auto || campo.autoApertura || campo.autoSistema) continue;
    if (datos[campo.id] === undefined) continue;
    salida[campo.id] = valorCampo(campo, datos[campo.id]);
  }
  return salida;
}

module.exports = { limpiarDatos };
