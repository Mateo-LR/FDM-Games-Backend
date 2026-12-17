const express = require("express");
const router = express.Router();

const categoriaControlador = require("../controladores/categoriaControlador.js");

router.get("/", categoriaControlador.listarCategorias);

module.exports = router;