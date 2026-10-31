// =====================================================================
//  Hospitales de Baja California (SCI-206, tabla C)
//  Al elegir el hospital se llenan solos: ubicación, responsable y
//  contacto, servicios y observaciones.
//
//  Datos tomados de directorios públicos (oct. 2026). Lo marcado como
//  "confirmar" no se pudo verificar: corríjanlo aquí cuando lo tengan.
//  El nombre del director cambia seguido, por eso "Responsable" lleva el
//  área (Dirección / Urgencias) y el conmutador; se puede editar en el
//  formulario.
//  La ubicación en el mapa se busca sola con la dirección.
// =====================================================================

const H = (municipio, id, nombre, institucion, direccion, telefono, servicios, obs = "") => ({ municipio, id, nombre, institucion, direccion, telefono, servicios, obs });

const GENERAL = "Urgencias 24 h, hospitalización, cirugía general, medicina interna, pediatría";
const IMSS = "Solo derechohabientes IMSS (urgencias calificadas sí se atienden)";
const ISSSTE = "Solo derechohabientes ISSSTE (urgencias calificadas sí se atienden)";
const PRIVADO = "Privado: requiere pago o seguro de gastos médicos";
const BIENESTAR = "Público (IMSS-Bienestar): atiende población sin seguridad social";

const CRUZ_ROJA = "Cruz Roja Mexicana";
const BASE_CR = "Base de ambulancias: atención prehospitalaria, estabilización y traslado (no es hospital)";
const DIR_CR = "Datos del directorio nacional de Cruz Roja Mexicana (2020): confirmar teléfono";

const HOSPITALES = [
  // ---------------------------------------------------------------- Cruz Roja Mexicana (hospitales y bases)
  H("Tijuana", "CR-TIJ-HOSP", "Hospital Cruz Roja Tijuana", CRUZ_ROJA, "Calle Alfonso Gamboa y Enrique Silvestre S/N, Zona Río 3a. Etapa, Tijuana, B.C.", "664 608 6733",
    "Urgencias 24 h, hospitalización, banco de sangre, ambulancias", DIR_CR),
  H("Mexicali", "CR-MXL-HOSP", "Hospital Cruz Roja Mexicali", CRUZ_ROJA, "Blvd. Lázaro Cárdenas 1498, C.P. 21360, Mexicali, B.C.", "686 563 6901",
    "Urgencias 24 h, hospital, ambulancias", DIR_CR),
  H("Mexicali", "CR-MXL-PN", "Cruz Roja Mexicali — Base Pueblo Nuevo", CRUZ_ROJA, "Calle Quinta y Durango S/N, Col. Pueblo Nuevo, C.P. 21120, Mexicali, B.C.", "686 563 6903", BASE_CR, DIR_CR),
  H("Playas de Rosarito", "CR-ROS", "Cruz Roja Rosarito", CRUZ_ROJA, "René Ortiz Campoy 100, Zona Centro, C.P. 22710, Playas de Rosarito, B.C.", "661 612 0414", BASE_CR, DIR_CR),
  H("Tecate", "CR-TEC", "Cruz Roja Tecate", CRUZ_ROJA, "Prolongación Juárez 411, Zona Centro, C.P. 21400, Tecate, B.C.", "665 521 2447", BASE_CR, DIR_CR),
  H("Ensenada", "CR-ENS", "Cruz Roja Ensenada — Valle Dorado", CRUZ_ROJA, "Topacio y Río Blanco 268, Fracc. Valle Dorado, Ensenada, B.C.", "646 176 7584", BASE_CR, DIR_CR),
  H("San Quintín", "CR-SQ", "Cruz Roja San Quintín", CRUZ_ROJA, "Carr. Transpeninsular km 185, Col. Estado, C.P. 22930, San Quintín, B.C.", "616 165 3637", BASE_CR, DIR_CR),
  H("San Felipe", "CR-SF", "Cruz Roja San Felipe", CRUZ_ROJA, "Calle Puerto Peñasco y Mar Bermejo, Zona Centro, C.P. 21850, San Felipe, B.C.", "686 577 1544", BASE_CR, DIR_CR),

  // ---------------------------------------------------------------- Tijuana
  H("Tijuana", "TIJ-HGT", "Hospital General de Tijuana", "IMSS-Bienestar", "Av. Centenario 10851, Zona Urbana Río Tijuana, C.P. 22000, Tijuana, B.C.", "664 684 0078",
    "Urgencias adultos y pediátricas 24 h, trauma, cirugía, hospitalización, terapia intensiva", BIENESTAR + ". Desde el 24 nov. 2025 (por remodelación) la atención gineco-obstétrica se deriva al Hospital Materno Infantil; confirmar si ya se restableció"),
  H("Tijuana", "TIJ-HMI", "Hospital Materno Infantil de Tijuana", "IMSS-Bienestar", "Río Tijuana 3a. Etapa, Tijuana, B.C. (confirmar dirección exacta)", "",
    "Obstetricia 24 h, urgencias obstétricas, terapia intensiva obstétrica, neonatología", BIENESTAR),
  H("Tijuana", "TIJ-HGR20", "Hospital General Regional No. 20 IMSS", "IMSS", "Blvd. Gustavo Díaz Ordaz 4001, Col. Gas y Anexas, C.P. 22115, Tijuana, B.C.", "664 629 6350",
    "Urgencias 24 h, hospitalización, cirugía, especialidades, terapia intensiva", IMSS),
  H("Tijuana", "TIJ-HGR1", "Hospital General Regional No. 1 IMSS", "IMSS", "Calle Canadá 16801, Col. Río Tijuana 3a. Etapa, C.P. 22226, Tijuana, B.C.", "664 660 9323",
    "Urgencias 24 h, hospitalización, cirugía, especialidades, terapia intensiva", IMSS),
  H("Tijuana", "TIJ-ISSSTE", "Clínica Hospital ISSSTE Tijuana", "ISSSTE", "Av. Las Palmas 4141, C.P. 22100, Tijuana, B.C.", "",
    "Urgencias, hospitalización, cirugía, consulta de especialidad", ISSSTE),
  H("Tijuana", "TIJ-ANGELES", "Hospital Ángeles Tijuana", "Privado", "Av. Paseo de los Héroes 10999, Zona Urbana Río Tijuana, C.P. 22010, Tijuana, B.C.", "664 635 1800",
    "Urgencias 24 h, hospitalización, cirugía, terapia intensiva, especialidades", PRIVADO),
  H("Tijuana", "TIJ-EXCEL", "Hospital Excel", "Privado", "Paseo de los Héroes 2507, Zona Urbana Río Tijuana, C.P. 22010, Tijuana, B.C.", "664 634 3434",
    "Urgencias, hospitalización, cirugía", PRIVADO),
  H("Tijuana", "TIJ-PRADO", "Hospital del Prado", "Privado", "Calle Bugambilias 50, Fracc. El Prado, C.P. 22105, Tijuana, B.C.", "664 621 0919 (urgencias)",
    "Urgencias, hospitalización, cirugía", PRIVADO),

  // ---------------------------------------------------------------- Playas de Rosarito
  H("Playas de Rosarito", "ROS-HG", "Hospital General de Playas de Rosarito", "IMSS-Bienestar", "Playas de Rosarito, B.C. (confirmar dirección exacta)", "",
    GENERAL, BIENESTAR + ". Casos graves se derivan a hospitales de Tijuana"),

  // ---------------------------------------------------------------- Tecate
  H("Tecate", "TEC-HG", "Hospital General de Tecate", "IMSS-Bienestar", "Calle Quinta 69, Col. Benito Juárez, C.P. 21430, Tecate, B.C.", "665 654 3769",
    GENERAL, BIENESTAR),

  // ---------------------------------------------------------------- Ensenada
  H("Ensenada", "ENS-HG", "Hospital General de Ensenada", "IMSS-Bienestar", "Carr. Transpeninsular km 111 (Av. Carlos Pacheco), Col. Loma Dorada, C.P. 22847, Ensenada, B.C.", "646 176 7600",
    "Urgencias 24 h, hospitalización, cirugía, banco de sangre, centro toxicológico", BIENESTAR),
  H("Ensenada", "ENS-HGZ8", "Hospital General de Zona No. 8 IMSS", "IMSS", "Av. Reforma S/N, Col. Bahía, C.P. 22880, Ensenada, B.C.", "646 172 4500",
    "Urgencias 24 h, hospitalización, cirugía, medicina familiar", IMSS),
  H("Ensenada", "ENS-HGR23", "Hospital General Regional No. 23 IMSS", "IMSS", "Ensenada, B.C. (confirmar dirección exacta)", "",
    "Hospitalización, consulta de especialidades, hemodiálisis, cirugía ambulatoria (primera etapa, 2025)", IMSS + ". Confirmar si ya recibe urgencias"),
  H("Ensenada", "ENS-VELMAR", "Hospital Velmar", "Privado", "Calle De las Arenas 151, C.P. 22880, Ensenada, B.C.", "",
    "Urgencias, hospitalización, cirugía", PRIVADO),

  // ---------------------------------------------------------------- San Quintín
  H("San Quintín", "SQ-HR69", "Hospital Rural IMSS-Bienestar No. 69 San Quintín", "IMSS-Bienestar", "San Quintín, B.C. (confirmar dirección exacta)", "",
    "Urgencias 24 h, hospitalización, cirugía, gineco-obstetricia, pediatría", "Público. En transformación a Hospital General de Subzona (2025). Casos graves se derivan a Ensenada"),

  // ---------------------------------------------------------------- San Felipe
  H("San Felipe", "SF-HC", "Hospital Comunitario San Felipe", "IMSS-Bienestar", "Calle Mar Bermejo S/N, C.P. 21850, San Felipe, B.C.", "686 577 1521",
    "Urgencias 24 h, hospitalización básica, estabilización y referencia", BIENESTAR + ". Casos graves se derivan a Mexicali"),

  // ---------------------------------------------------------------- Mexicali
  H("Mexicali", "MXL-HG", "Hospital General de Mexicali", "IMSS-Bienestar", "Calle del Hospital S/N, Col. Centro Cívico, C.P. 21000, Mexicali, B.C.", "686 556 1123",
    "Urgencias adultos y pediátricas 24 h, trauma, cirugía, hospitalización, terapia intensiva", BIENESTAR),
  H("Mexicali", "MXL-HMI", "Hospital Materno Infantil de Mexicali", "IMSS-Bienestar", "Av. Claridad S/N, Col. Plutarco Elías Calles, C.P. 21376, Mexicali, B.C.", "686 564 1640",
    "Obstetricia y pediatría 24 h, neonatología", BIENESTAR),
  H("Mexicali", "MXL-HRE30", "Hospital Regional de Especialidades No. 30 IMSS", "IMSS", "Av. Lerdo de Tejada S/N, Col. Nueva, C.P. 21100, Mexicali, B.C.", "686 555 5170",
    "Urgencias 24 h, hospitalización, cirugía, especialidades, terapia intensiva", IMSS),
  H("Mexicali", "MXL-ISSSTE", "Hospital ISSSTE Mexicali", "ISSSTE", "Mexicali, B.C. (confirmar dirección exacta)", "",
    "Urgencias, hospitalización, cirugía", ISSSTE),
  H("Mexicali", "MXL-ALMATER", "Almater Hospital", "Privado", "Av. Francisco I. Madero 1060, C.P. 21100, Mexicali, B.C.", "",
    "Urgencias, hospitalización, cirugía, especialidades", PRIVADO),
];

// Municipios vecinos a donde normalmente se deriva (se muestran después)
const VECINOS = {
  "Tijuana": ["Playas de Rosarito", "Tecate"],
  "Playas de Rosarito": ["Tijuana"],
  "Tecate": ["Tijuana", "Mexicali"],
  "Ensenada": ["San Quintín", "Tijuana"],
  "San Quintín": ["Ensenada"],
  "San Felipe": ["Mexicali", "Ensenada"],
  "Mexicali": ["San Felipe", "Tecate"],
};

// Observaciones para elegir rápido
const OBS_HOSPITAL = [
  "Con capacidad disponible",
  "Capacidad limitada",
  "Sin capacidad (saturado)",
  "Confirmado por Centro Regulador",
  "Pendiente de confirmar recepción",
  "Solo derechohabientes IMSS",
  "Solo derechohabientes ISSSTE",
  "Privado: requiere pago o seguro",
];

module.exports = { HOSPITALES, VECINOS, OBS_HOSPITAL };
