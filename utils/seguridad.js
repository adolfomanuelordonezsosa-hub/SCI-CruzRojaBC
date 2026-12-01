const crypto = require("crypto");

// Solo letras y números (sin "-" ni "_"), para que los enlaces de los QR
// abran igual en iPhone y en Android.
const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function tokenAleatorio(bytes = 24) {
  const largo = Math.ceil((bytes * 4) / 3);
  let t = "";
  while (t.length < largo) {
    for (const b of crypto.randomBytes(largo * 2)) {
      if (b < 248) t += ALFABETO[b % 62]; // 248 = 62*4: sin sesgo
      if (t.length >= largo) break;
    }
  }
  return t;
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
