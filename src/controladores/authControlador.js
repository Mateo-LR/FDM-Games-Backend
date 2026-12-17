const servicio = require('../servicios/authServicio')

async function registrar(req, res) {
    const {nombre, email,pass} = (req.body);
    if(!nombre || !email || !pass){
        return res.status(400).json({
            ok: false,
            mensaje: 'Todos los datos son obligatorios'
        })
    }
    try{
        const respuesta = await servicio.registro(nombre, email, pass)
        return res.status(201).json(respuesta);
    }catch(error){
        console.error('Error al registrar usuario:', error);
        return res.status(500).json({
            ok: false,
            mensaje: 'Error interno del servidor'
        });
    };
}

async function login(req, res) {
    try {
        const { identificador, pass } = req.body;
        if (!identificador || !pass) {
            return res.status(400).json({
                ok: false,
                mensaje: 'Completá todos los campos'
            });
        }
        const respuesta = await servicio.login(identificador, pass);
        return res.status(200).json(respuesta);

    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        return res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || 'Error interno del servidor'
        });
    }
}

async function modificarPerfil(req, res) {
    try {
        let { nombre, email } = req.body;

        nombre = nombre?.trim();
        email = email?.trim();

        if (!nombre || !email) {
            return res.status(400).json({
                ok: false,
                mensaje: "El nombre y el correo son obligatorios"
            });
        }

        const idUsuario = req.usuario.idUsuario;

        const respuesta = await servicio.modificarPerfil(
            idUsuario,
            nombre,
            email
        );

        return res.status(200).json(respuesta);

    } catch (error) {
        console.error("Error al modificar perfil:", error);

        return res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error interno del servidor"
        });
    }
}




module.exports = {
    registrar, login, modificarPerfil
};