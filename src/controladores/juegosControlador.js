const juegosServicio = require("../servicios/juegosServicio");

const listarJuegos = async (req, res) => {
    try {
        const juegos = await juegosServicio.listarJuegos();
        res.status(200).json({
            ok: true,
            juegos: juegos
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            ok: false,
            mensaje: "Error al obtener los juegos"
        });
    }
};

const crearJuego = async (req, res) => {
    try {
        const respuesta = await juegosServicio.crearJuego(req.body);

        res.status(201).json(respuesta);

    } catch (error) {
        console.error("Error al crear juego:", error);

        res.status(500).json({
            ok: false,
            mensaje: "Error al crear el juego",
            error: error.message
        });
    }
};

const eliminarJuego = async (req, res) => {
    try {
        const { id } = req.params;

        const respuesta = await juegosServicio.eliminarJuego(id);

        res.status(200).json(respuesta);

    } catch (error) {
        console.error("Error al eliminar juego:", error);

        res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al eliminar el juego"
        });
    }
};

const modificarJuego = async (req, res) => {
    try {
        const { id } = req.params;
        const datos = req.body;

        const respuesta = await juegosServicio.modificarJuego(id, datos);

        return res.status(200).json(respuesta);

    } catch (error) {
        console.error("Error al modificar juego:", error);

        return res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al modificar el videojuego"
        });
    }
};

module.exports = {
    listarJuegos, crearJuego, eliminarJuego, modificarJuego
};
