const express = require('express');
const router = express.Router();
const controlador = require('../controladores/authControlador');
const { verificarToken } = require("../middleware/verificarRol");

router.post('/registrar', controlador.registrar)
router.post('/login', controlador.login)
router.put('/perfil', verificarToken, controlador.modificarPerfil);

module.exports = router;