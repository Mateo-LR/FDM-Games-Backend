const express = require("express");
const router = express.Router();

const carritoControlador = require("../controladores/carritoControlador");

router.get("/", carritoControlador.listarCarrito);

module.exports = router;
