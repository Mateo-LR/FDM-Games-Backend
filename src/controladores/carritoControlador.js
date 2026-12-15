const carritoServicio = require("../servicios/carritoServicio");

const listarCarrito = async (req, res) => {
    try {
        const carrito = await carritoServicio.listarCarrito();
        res.status(200).json({
            ok: true,
            carrito: carrito
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            ok: false,
            mensaje: "Error al obtener el carrito"
        });
    }
};

module.exports = {
    listarCarrito
};
