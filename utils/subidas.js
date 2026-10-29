const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { tokenAleatorio } = require("./seguridad");

const CARPETA = path.join(__dirname, "..", "uploads", "sci");
fs.mkdirSync(CARPETA, { recursive: true });

const subirImagen = multer({
  storage: multer.diskStorage({
    destination: CARPETA,
    filename: (req, file, cb) => {
      const ext = (path.extname(file.originalname || "") || ".jpg").toLowerCase().replace(/[^.a-z0-9]/g, "");
      cb(null, `${Date.now()}-${tokenAleatorio(6)}${ext}`);
    },
  }),
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error("Solo se permiten imágenes."), { status: 400, publico: "Solo se permiten imágenes (JPG, PNG)." }));
  },
});

module.exports = { subirImagen, CARPETA };
