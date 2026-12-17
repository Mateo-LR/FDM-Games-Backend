const express = require("express");
const router = express.Router();

const categoriaControlador = require("../controladores/categoriaControlador");

router.get("/", categoriaControlador.listarCategorias);

module.exports = router;