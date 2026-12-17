
const express = require("express");
const router = express.Router();

const {
    verificarToken
} = require("../middleware/verificarRol");

const carritoControlador = require("../controladores/carritoControlador");

router.use(verificarToken);

router.get("/", carritoControlador.obtenerCarrito);
router.post("/", carritoControlador.agregarAlCarrito);
router.post("/comprar", carritoControlador.finalizarCompra);
router.put("/:idJuego", carritoControlador.actualizarCantidad);
router.delete("/:idJuego", carritoControlador.eliminarDelCarrito);

module.exports = router;
