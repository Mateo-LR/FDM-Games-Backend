const express = require("express");
const router = express.Router();
const juegosControlador = require("../controladores/juegosControlador");

router.get("/", juegosControlador.listarJuegos);
router.post("/", juegosControlador.crearJuego);
router.delete("/:id", juegosControlador.eliminarJuego);
router.put("/:id", juegosControlador.modificarJuego);

module.exports = router;
