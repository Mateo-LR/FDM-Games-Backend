
const multer = require("multer");
const path = require("path");

const almacenamiento = multer.diskStorage({
    destination: (req, archivo, cb) => {
        cb(null, path.join(__dirname, "../../uploads/juegos"));
    },

    filename: (req, archivo, cb) => {
        const nombre = Date.now() + "-" +
            archivo.originalname.replace(/\s+/g, "-");

        cb(null, nombre);
    }
});

const upload = multer({
    storage: almacenamiento,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, archivo, cb) => {
        if (archivo.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("El archivo debe ser una imagen"));
        }
    }
});

module.exports = upload;
