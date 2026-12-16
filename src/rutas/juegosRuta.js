const express = require("express");
const router = express.Router();

const juegosControlador = require("../controladores/juegosControlador");
const upload = require("../middleware/upload");

router.get("/", juegosControlador.listarJuegos);
router.post("/", upload.fields([
    { name: "portada", maxCount: 1 },
    { name: "banner", maxCount: 1 }
]), juegosControlador.crearJuego);
router.put("/:id", upload.fields([
    { name: "portada", maxCount: 1 },
    { name: "banner", maxCount: 1 }
]), juegosControlador.modificarJuego);
router.delete("/:id", juegosControlador.eliminarJuego);

module.exports = router;