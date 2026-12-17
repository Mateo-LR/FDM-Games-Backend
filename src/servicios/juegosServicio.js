
require('dotenv').config();
const db = require("../db");

// ======================================
// LISTAR JUEGOS
// ======================================

async function listarJuegos() {
    try {
        const [juegos] = await db.execute(
            `SELECT
                J.idJuego,
                J.Titulo,
                J.Precio,
                J.DescJuego,
                J.Portada,
                J.Banner,
                (
                    SELECT GROUP_CONCAT(
                        C.Nombre
                        ORDER BY C.Nombre
                        SEPARATOR ','
                    )
                    FROM JuegosCategoria JC
                    INNER JOIN Categoria C
                        ON JC.idCategoria = C.idCategoria
                    WHERE JC.idJuego = J.idJuego
                ) AS Categoria
            FROM Juegos J`
        );

        // Convertir la cadena de categorías en un array.
        const juegosProcesados = juegos.map(juego => ({
            ...juego,
            Categoria: juego.Categoria
                ? juego.Categoria.split(",")
                : []
        }));

        return {
            ok: true,
            mensaje: 'Juegos obtenidos correctamente',
            juegos: juegosProcesados
        };

    } catch (error) {
        console.error('Error al listar juegos:', error);
        throw error;
    }
}

// ======================================
// CREAR JUEGO
// ======================================

async function crearJuego(datos) {
    const conexion = await db.getConnection();

    try {
        const {
            Titulo,
            DescJuego,
            Precio,
            Portada,
            Banner,
            Categoria = []
        } = datos;

        await conexion.beginTransaction();

        const [resultado] = await conexion.execute(
            `INSERT INTO Juegos
            (Titulo, DescJuego, Precio, Portada, Banner)
            VALUES (?, ?, ?, ?, ?)`,
            [Titulo, DescJuego, Precio, Portada, Banner]
        );

        const idJuego = resultado.insertId;

        // Guardar las categorías del videojuego.
        if (Array.isArray(Categoria) && Categoria.length > 0) {
            const valores = Categoria.map(idCategoria => [
                idJuego,
                Number(idCategoria)
            ]);

            await conexion.query(
                `INSERT INTO JuegosCategoria
                (idJuego, idCategoria)
                VALUES ?`,
                [valores]
            );
        }

        await conexion.commit();

        return {
            ok: true,
            mensaje: "Juego creado correctamente",
            idJuego
        };

    } catch (error) {
        await conexion.rollback();
        console.error("Error al crear juego:", error);
        throw error;

    } finally {
        conexion.release();
    }
}

// ======================================
// ELIMINAR JUEGO
// ======================================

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

// ======================================
// MODIFICAR JUEGO
// ======================================

async function modificarJuego(id, datos) {
    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        const [juegos] = await conexion.execute(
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

        await conexion.execute(
            `UPDATE Juegos
             SET Titulo = ?,
                 DescJuego = ?,
                 Precio = ?,
                 Portada = ?,
                 Banner = ?
             WHERE idJuego = ?`,
            [Titulo, DescJuego, Precio, Portada, Banner, id]
        );

        // Modificar categorías solamente si se enviaron.
        if (datos.Categoria !== undefined) {

            if (!Array.isArray(datos.Categoria)) {
                throw new Error("Las categorías deben enviarse como un array");
            }

            await conexion.execute(
                `DELETE FROM JuegosCategoria
                 WHERE idJuego = ?`,
                [id]
            );

            if (datos.Categoria.length > 0) {
                const valores = datos.Categoria.map(idCategoria => [
                    Number(id),
                    Number(idCategoria)
                ]);

                await conexion.query(
                    `INSERT INTO JuegosCategoria
                    (idJuego, idCategoria)
                    VALUES ?`,
                    [valores]
                );
            }
        }

        await conexion.commit();

        return {
            ok: true,
            mensaje: "Juego actualizado correctamente"
        };

    } catch (error) {
        await conexion.rollback();
        console.error("Error al modificar juego:", error);
        throw error;

    } finally {
        conexion.release();
    }
}

module.exports = {
    listarJuegos,
    crearJuego,
    eliminarJuego,
    modificarJuego
};
