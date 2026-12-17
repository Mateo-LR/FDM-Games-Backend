const carritoServicio = require("../servicios/carritoServicio");

const obtenerCarrito = async (req, res) => {
    try {
        const juegos = await carritoServicio.listarCarrito(
            req.usuario.idUsuario
        );

        res.json({ ok: true, juegos });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok: false,
            mensaje: "Error al obtener el carrito"
        });
    }
};

const agregarAlCarrito = async (req, res) => {
    try {
        const { idJuego } = req.body;

        if (!idJuego || !Number.isInteger(Number(idJuego))) {
            return res.status(400).json({
                ok: false,
                mensaje: "El id del juego no es válido"
            });
        }

        const resultado = await carritoServicio.agregarJuego(
            req.usuario.idUsuario,
            Number(idJuego)
        );

        res.json({ ok: true, ...resultado });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok: false,
            mensaje: "Error al agregar el juego"
        });
    }
};

const actualizarCantidad = async (req, res) => {
    try {
        const { cantidad } = req.body;
        const idJuego = Number(req.params.idJuego);

        if (
            !Number.isInteger(idJuego) ||
            !Number.isInteger(cantidad) ||
            cantidad < 1
        ) {
            return res.status(400).json({
                ok: false,
                mensaje: "La cantidad o el juego no son válidos"
            });
        }

        const resultado = await carritoServicio.modificarCantidad(
            req.usuario.idUsuario,
            idJuego,
            cantidad
        );

        res.json({ ok: true, ...resultado });
    } catch (error) {
        const noEncontrado = error.message === "El juego no está en el carrito";

        res.status(noEncontrado ? 404 : 500).json({
            ok: false,
            mensaje: noEncontrado
                ? error.message
                : "Error al actualizar la cantidad"
        });
    }
};

const eliminarDelCarrito = async (req, res) => {
    try {
        const idJuego = Number(req.params.idJuego);

        if (!Number.isInteger(idJuego) || idJuego <= 0) {
            return res.status(400).json({
                ok: false,
                mensaje: "El id del juego no es válido"
            });
        }

        const resultado = await carritoServicio.eliminarJuego(
            req.usuario.idUsuario,
            idJuego
        );

        res.json({ ok: true, ...resultado });
    } catch (error) {
        const noEncontrado = error.message === "El juego no está en el carrito";

        res.status(noEncontrado ? 404 : 500).json({
            ok: false,
            mensaje: noEncontrado
                ? error.message
                : "Error al eliminar el juego"
        });
    }
};

const finalizarCompra = async (req, res) => {
    try {
        const resultado = await carritoServicio.comprarCarrito(
            req.usuario.idUsuario
        );

        res.json({ ok: true, ...resultado });
    } catch (error) {
        const carritoVacio = error.message === "El carrito está vacío";

        res.status(carritoVacio ? 400 : 500).json({
            ok: false,
            mensaje: carritoVacio
                ? error.message
                : "Error al finalizar la compra"
        });
    }
};

module.exports = {
    obtenerCarrito,
    agregarAlCarrito,
    actualizarCantidad,
    eliminarDelCarrito,
    finalizarCompra
};
