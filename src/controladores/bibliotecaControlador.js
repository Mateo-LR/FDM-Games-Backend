
const bibliotecaServicio = require("../servicios/bibliotecaServicio");

async function listarBiblioteca(req, res) {
    try {
        const idUsuario = req.usuario.idUsuario;

        const resultado = await bibliotecaServicio.listarBiblioteca(idUsuario);

        res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al obtener biblioteca:", error);
        res.status(500).json({
            ok: false,
            mensaje: "Error al obtener la biblioteca"
        });
    }
}

async function agregarJuegos(req, res) {
    try {
        const idUsuario = req.usuario.idUsuario;
        const { idJuegos } = req.body;

        if (
            !Array.isArray(idJuegos) ||
            idJuegos.length === 0 ||
            !idJuegos.every(id => Number.isInteger(Number(id)) && Number(id) > 0)
        ) {
            return res.status(400).json({
                ok: false,
                mensaje: "Debés enviar una lista válida de juegos"
            });
        }

        const idsUnicos = [...new Set(idJuegos.map(Number))];

        const resultado = await bibliotecaServicio.agregarJuegos(
            idUsuario,
            idsUnicos
        );

        res.status(201).json(resultado);

    } catch (error) {
        console.error("Error al agregar juegos:", error);
        res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al agregar juegos"
        });
    }
}

async function modificarFavorito(req, res) {
    try {
        const idUsuario = req.usuario.idUsuario;
        const idJuego = Number(req.params.idJuego);
        const { favorito } = req.body;

        if (
            !Number.isInteger(idJuego) ||
            idJuego <= 0 ||
            ![0, 1].includes(Number(favorito))
        ) {
            return res.status(400).json({
                ok: false,
                mensaje: "Datos inválidos"
            });
        }

        const resultado = await bibliotecaServicio.modificarFavorito(
            idUsuario,
            idJuego,
            Number(favorito)
        );

        res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al modificar favorito:", error);
        res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al modificar favorito"
        });
    }
}

async function eliminarJuego(req, res) {
    try {
        const idUsuario = req.usuario.idUsuario;
        const idJuego = Number(req.params.idJuego);

        if (!Number.isInteger(idJuego) || idJuego <= 0) {
            return res.status(400).json({
                ok: false,
                mensaje: "ID de juego inválido"
            });
        }

        const resultado = await bibliotecaServicio.eliminarJuego(
            idUsuario,
            idJuego
        );

        res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al eliminar juego de biblioteca:", error);

        res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al eliminar el juego"
        });
    }
}

module.exports = {
    listarBiblioteca,
    agregarJuegos,
    modificarFavorito,
    eliminarJuego
};
