require('dotenv').config();
const db = require("../db");

async function listarJuegos() {
    try {
        const [juegos] = await db.execute(
            `SELECT idJuego, Titulo, Precio, DescJuego, Portada, Banner
             FROM Juegos`
        );

        return {
            ok: true,
            mensaje: 'Juegos obtenidos correctamente',
            juegos
        };

    } catch (error) {
        console.error('Error al listar juegos:', error);
        throw error;
    }
}

async function crearJuego(datos) {
    try {
        const {
            Titulo,
            DescJuego,
            Precio,
            Portada,
            Banner
        } = datos;

        const [resultado] = await db.execute(
            `INSERT INTO Juegos
            (Titulo, DescJuego, Precio, Portada, Banner)
            VALUES (?, ?, ?, ?, ?)`,
            [Titulo, DescJuego, Precio, Portada, Banner]
        );

        return {
            ok: true,
            mensaje: "Juego creado correctamente",
            idJuego: resultado.insertId
        };

    } catch (error) {
        console.error("Error al crear juego:", error);
        throw error;
    }
}

async function eliminarJuego(id) {
    try {
        const [resultado] = await db.execute(
            `DELETE FROM Juegos WHERE idJuego = ?`,
            [id]
        );

        if (resultado.affectedRows === 0) {
            const error = new Error("No se encontró el videojuego");
            error.status = 404;
            throw error;
        }

        return {
            ok: true,
            mensaje: "Juego eliminado correctamente"
        };

    } catch (error) {
        console.error("Error al eliminar juego:", error);
        throw error;
    }
}


async function modificarJuego(id, datos) {
    try {
        const [juegos] = await db.execute(
            `SELECT * FROM Juegos WHERE idJuego = ?`,
            [id]
        );

        if (juegos.length === 0) {
            const error = new Error("No se encontró el videojuego");
            error.status = 404;
            throw error;
        }

        const juegoActual = juegos[0];
        const Titulo = datos.Titulo ?? juegoActual.Titulo;
        const DescJuego = datos.DescJuego ?? juegoActual.DescJuego;
        const Precio = datos.Precio ?? juegoActual.Precio;
        const Portada = datos.Portada ?? juegoActual.Portada;
        const Banner = datos.Banner ?? juegoActual.Banner;

        const [resultado] = await db.execute(
            `UPDATE Juegos
             SET Titulo = ?,
                 DescJuego = ?,
                 Precio = ?,
                 Portada = ?,
                 Banner = ?
             WHERE idJuego = ?`,
            [Titulo, DescJuego, Precio, Portada, Banner, id]
        );

        return {
            ok: true,
            mensaje: "Juego actualizado correctamente"
        };

    } catch (error) {
        console.error("Error al modificar juego:", error);
        throw error;
    }
}


module.exports = {
    listarJuegos, crearJuego, eliminarJuego, modificarJuego
};