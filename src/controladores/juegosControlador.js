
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

module.exports = {
    listarJuegos
};
