const express = require("express");
const router = express.Router();

const juegosControlador = require("../controladores/juegosControlador");
const upload = require("../middleware/upload");

const {
    verificarToken,
    verificarRol
} = require("../middleware/verificarRol");
router.get("/", juegosControlador.listarJuegos);
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.fields([
        { name: "portada", maxCount: 1 },
        { name: "banner", maxCount: 1 }
    ]),
    juegosControlador.crearJuego
);
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.fields([
        { name: "portada", maxCount: 1 },
        { name: "banner", maxCount: 1 }
    ]),
    juegosControlador.modificarJuego
);
router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    juegosControlador.eliminarJuego
);

module.exports = router;