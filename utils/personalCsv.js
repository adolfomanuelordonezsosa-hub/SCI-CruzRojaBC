// =====================================================================
//  Importación del padrón de personal de Cruz Roja (CSV del Excel
//  "DELEGACIÓN / BASE, APELLIDO PATERNO, ... SCI, EDAN, ... TRIAGE ...").
//
//  Solo se guarda lo que sirve para el SCI: nombre, delegación, nivel de
//  formación, si es instructor, cursos que tiene y disponibilidad.
//  NO se guardan fecha de nacimiento, sexo, visa ni ocupación (datos
//  personales que el SCI no necesita).
// =====================================================================

// CSV con comillas y saltos de línea dentro de las celdas
function leerCsv(texto) {
  const filas = [];
  let fila = [], celda = "", comillas = false;
  const t = String(texto || "").replace(/^﻿/, "");
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (comillas) {
      if (ch === '"') { if (t[i + 1] === '"') { celda += '"'; i++; } else comillas = false; }
      else celda += ch;
    } else if (ch === '"') comillas = true;
    else if (ch === ",") { fila.push(celda); celda = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && t[i + 1] === "\n") i++;
      fila.push(celda); celda = "";
      if (fila.some((x) => x.trim())) filas.push(fila);
      fila = [];
    } else celda += ch;
  }
  fila.push(celda);
  if (fila.some((x) => x.trim())) filas.push(fila);
  return filas;
}

const sinAcentos = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
const clave = (s) => sinAcentos(s).toLowerCase().replace(/[^a-zñ ]/g, " ").replace(/\s+/g, " ").trim();
const limpio = (s) => String(s || "").replace(/\s+/g, " ").trim();
const MINUSCULAS = new Set(["de", "la", "del", "los", "las", "y"]);
function nombrePropio(s) {
  return limpio(s).toLowerCase().split(" ").map((p, i) => (i && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(" ");
}
// Celdas que significan "no tiene"
const VACIO = /^(n\s*\/?\s*a.*|na|no|ninguno|ninguna.*|ma|pendiente|no se cuenta|-|x)$/i;
const tiene = (v) => { const x = limpio(v); return !!x && !VACIO.test(x); };

// Columnas por su encabezado (por si cambian de lugar)
const CURSOS = [
  ["INTRODUC", "Introducción a desastres"], ["SERIE 3000", "Serie 3000"], ["^SCI$", "SCI"], ["^EDAN", "EDAN"],
  ["HAZMAT", "Materiales peligrosos"], ["SEGURO", "A+ Seguro"], ["^APS", "APS"], ["^BREC", "BREC"],
  ["RADIOCOMUNIC", "Radiocomunicación"], ["^COVE", "COVE"], ["^EVO", "EVO"], ["^TRV", "TRV"],
  ["TRIAGE", "Triage prehospitalario"], ["^PFI", "PFI"], ["^BLS", "BLS"], ["^ACLS", "ACLS"], ["^PHTLS", "PHTLS"],
  ["^B-CON", "B-CON"], ["^PALS", "PALS"], ["NALS|RENEO", "NALS/RENEO"], ["^RCF", "RCF"],
];

function nivelDe(nivel, constancia) {
  const n = sinAcentos(nivel).toUpperCase().replace(/\s+/g, " ").trim();
  if (/TUM.?A/.test(n)) return "TUM-A";
  if (/TUM.?I/.test(n)) return "TUM-I";
  if (/TUM.?B/.test(n)) return "TUM-B";
  if (/TSU/.test(n)) return "TSU-P";
  if (/ALUMNO/.test(n)) return "Alumno TUM";
  if (/SOCORRISTA/.test(n)) return "Socorrista";
  if (/^TUM$/.test(n)) return /TUM.?B/i.test(constancia) ? "TUM-B" : "TUM";
  if (/NO APLICA/.test(n)) return "Sin nivel TUM";
  return limpio(nivel) || "Sin dato";
}

function procesarPadron(texto) {
  const filas = leerCsv(texto);
  if (filas.length < 2) throw Object.assign(new Error("El archivo no tiene renglones."), { publico: "El archivo no tiene renglones." });
  const cab = filas[0].map((h) => sinAcentos(h).toUpperCase().replace(/\s+/g, " ").trim());
  const col = (re) => cab.findIndex((h) => new RegExp(re).test(h));
  const iDel = col("DELEGACION"), iPat = col("PATERNO"), iMat = col("MATERNO"), iNom = col("^NOMBRE");
  const iNivel = col("NIVEL DE FORMACION"), iConst = col("PRIMER CONSTANCIA"), iInstr = col("FACILITADORES");
  const iDisp = col("DISPONIBILIDAD"), iAct = col("ACTIVACION");
  if (iPat < 0 || iNom < 0) throw Object.assign(new Error("Formato no reconocido"), { publico: "No se reconocen las columnas (se esperan APELLIDO PATERNO, APELLIDO MATERNO y NOMBRE (S))." });
  const iCursos = CURSOS.map(([re, nombre]) => [col(re), nombre]).filter(([i]) => i >= 0);

  const porClave = new Map();
  const avisos = [];
  let duplicados = 0;
  filas.slice(1).forEach((f, n) => {
    const nombre = nombrePropio([f[iNom], f[iPat], f[iMat]].map(limpio).filter(Boolean).join(" "));
    if (!nombre) return;
    const k = clave(nombre);
    const persona = {
      nombre,
      delegacion: nombrePropio(f[iDel] || "") || "Sin delegación",
      nivel: nivelDe(f[iNivel], f[iConst]),
      instructor: tiene(f[iInstr]) ? limpio(f[iInstr]).replace(/^ninguno.*$/i, "") : "",
      cursos: iCursos.filter(([i]) => tiene(f[i])).map(([, c]) => c),
      disponible: /^s[ií]/i.test(limpio(f[iDisp])) ? "Sí" : /^no/i.test(limpio(f[iDisp])) ? "No" : "",
      experiencia: tiene(f[iAct]) && limpio(f[iAct]).length > 8 && !/no he participado/i.test(f[iAct]),
    };
    if (porClave.has(k)) {
      duplicados++;
      avisos.push(`Renglón ${n + 2}: ${nombre} está repetido; se juntaron sus cursos.`);
      const a = porClave.get(k);
      a.cursos = [...new Set([...a.cursos, ...persona.cursos])];
      if (!a.instructor) a.instructor = persona.instructor;
      if (!a.disponible) a.disponible = persona.disponible;
      a.experiencia = a.experiencia || persona.experiencia;
      return;
    }
    porClave.set(k, persona);
  });
  const personas = [...porClave.values()].sort((a, b) => a.delegacion.localeCompare(b.delegacion) || a.nombre.localeCompare(b.nombre));
  return { personas, duplicados, avisos };
}

// Texto corto para mostrar en listas: "TUM-B · SCI, Triage"
function resumenPersona(p) {
  const clave = ["SCI", "Triage prehospitalario", "Materiales peligrosos", "Radiocomunicación", "EDAN", "PHTLS"].filter((c) => (p.cursos || []).includes(c)).map((c) => c.replace(" prehospitalario", ""));
  return [p.nivel, clave.join(", ")].filter(Boolean).join(" · ");
}

module.exports = { procesarPadron, leerCsv, resumenPersona, clave };
