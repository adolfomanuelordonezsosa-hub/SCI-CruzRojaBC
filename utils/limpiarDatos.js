const { obtenerFormulario } = require("../config/formularios");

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
    case "seleccion":
      return (campo.opciones || []).includes(v) ? v : "";
    case "firma": {
      if (!v || typeof v !== "object") return { nombre: "", trazo: "" };
      const trazo = typeof v.trazo === "string" && v.trazo.startsWith("data:image/png;base64,") && v.trazo.length < 400000 ? v.trazo : "";
      return { nombre: texto(v.nombre, 200), trazo, fecha: trazo || v.nombre ? texto(v.fecha, 40) : "" };
    }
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
    if (campo.tipo === "aviso" || campo.auto) continue;
    if (datos[campo.id] === undefined) continue;
    salida[campo.id] = valorCampo(campo, datos[campo.id]);
  }
  return salida;
}

module.exports = { limpiarDatos };
