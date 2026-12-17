const categoriaServicio = require("../servicios/categoriaServicio");

async function listarCategorias(req, res) {
    try {
        const resultado = await categoriaServicio.listarCategorias();

        res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en controlador de categorías:", error);

        res.status(500).json({
            ok: false,
            mensaje: "Error al obtener las categorías"
        });
    }
}

module.exports = {
    listarCategorias
};