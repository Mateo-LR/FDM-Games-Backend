const express = require("express");
const router = express.Router();

const juegosControlador = require("../controladores/juegosControlador");

router.get("/", juegosControlador.listarJuegos);

module.exports = router;
