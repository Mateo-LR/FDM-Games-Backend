
const db = require("../db");

async function listarCategorias() {
    try {
        const [categorias] = await db.execute(
            `SELECT idCategoria, Nombre
             FROM Categoria
             ORDER BY Nombre`
        );

        return {
            ok: true,
            categorias
        };

    } catch (error) {
        console.error("Error al listar categorías:", error);
        throw error;
    }
}

module.exports = {
    listarCategorias
};
