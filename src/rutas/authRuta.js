const express = require('express');
const router = express.Router();
const controlador = require('../controladores/authControlador');

router.post('/registrar', controlador.registrar)
router.post('/login', controlador.login)

module.exports = router;