const crypto = require("crypto");

function tokenAleatorio(bytes = 24) {
  return crypto.randomBytes(bytes).toString("base64url");
}

// Folio legible: TIJ-20261029-003
const PREFIJOS = {
  Estatal: "EST",
  Tijuana: "TIJ", Mexicali: "MXL", Ensenada: "ENS", Tecate: "TKT",
  "Playas de Rosarito": "ROS", "San Quintín": "SQN", "San Felipe": "SFE",
};
function prefijoDelegacion(delegacion) {
  return PREFIJOS[delegacion] || String(delegacion || "BC").normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
}

module.exports = { tokenAleatorio, prefijoDelegacion };
