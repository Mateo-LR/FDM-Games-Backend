const jwt = require("jsonwebtoken");

const verificarToken = (req, res, next) => {
    const autorizacion = req.headers.authorization;
    if (!autorizacion || !autorizacion.startsWith("Bearer")) {
        return res.status(401).json({
            ok: false,
            mensaje: "Debés iniciar sesión"
        });
    }
    const token = autorizacion.split(" ")[1];
    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            ok: false,
            mensaje: "Token inválido o vencido"
        });
    }
};
const verificarRol = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                ok: false,
                mensaje: "No tenés permisos para realizar esta acción"
            });
        }

        next();
    };
};

module.exports = {
    verificarToken,
    verificarRol
};