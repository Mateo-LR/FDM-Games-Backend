
const express = require("express");
const router = express.Router();

const bibliotecaControlador = require("../controladores/bibliotecaControlador");
const { verificarToken } = require("../middleware/verificarRol");

router.get("/", verificarToken, bibliotecaControlador.listarBiblioteca);
router.post("/", verificarToken, bibliotecaControlador.agregarJuegos);
router.patch("/:idJuego/favorito", verificarToken, bibliotecaControlador.modificarFavorito);
router.delete("/:idJuego", verificarToken, bibliotecaControlador.eliminarJuego);

module.exports = router;
