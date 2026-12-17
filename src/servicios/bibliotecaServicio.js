
const db = require("../db");

async function listarBiblioteca(idUsuario) {
    const [juegos] = await db.execute(
        `SELECT
            J.idJuego,
            J.Titulo,
            J.DescJuego,
            J.Precio,
            J.Portada,
            J.Banner,
            B.Favorito
         FROM Biblioteca B
         INNER JOIN Juegos J ON B.idJuego = J.idJuego
         WHERE B.idUsuario = ?`,
        [idUsuario]
    );

    return {
        ok: true,
        mensaje: "Biblioteca obtenida correctamente",
        juegos
    };
}

async function agregarJuegos(idUsuario, idJuegos) {
    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        let agregados = 0;

        for (const idJuego of idJuegos) {
            const [resultado] = await conexion.execute(
                `INSERT IGNORE INTO Biblioteca
                    (idUsuario, idJuego, Favorito)
                 VALUES (?, ?, 0)`,
                [idUsuario, idJuego]
            );

            agregados += resultado.affectedRows;
        }

        await conexion.commit();

        return {
            ok: true,
            mensaje: "Juegos agregados a la biblioteca",
            agregados
        };

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
}

async function modificarFavorito(idUsuario, idJuego, favorito) {
    const [resultado] = await db.execute(
        `UPDATE Biblioteca
         SET Favorito = ?
         WHERE idUsuario = ? AND idJuego = ?`,
        [favorito, idUsuario, idJuego]
    );

    if (resultado.affectedRows === 0) {
        const [existe] = await db.execute(
            `SELECT idJuego FROM Biblioteca
             WHERE idUsuario = ? AND idJuego = ?`,
            [idUsuario, idJuego]
        );

        if (existe.length === 0) {
            const error = new Error("El juego no está en tu biblioteca");
            error.status = 404;
            throw error;
        }
    }

    return {
        ok: true,
        mensaje: "Favorito actualizado correctamente"
    };
}

async function eliminarJuego(idUsuario, idJuego) {
    const [resultado] = await db.execute(
        `DELETE FROM Biblioteca
         WHERE idUsuario = ? AND idJuego = ?`,
        [idUsuario, idJuego]
    );

    if (resultado.affectedRows === 0) {
        const error = new Error("El juego no está en tu biblioteca");
        error.status = 404;
        throw error;
    }

    return {
        ok: true,
        mensaje: "Juego eliminado de tu biblioteca"
    };
}

module.exports = {
    listarBiblioteca,
    agregarJuegos,
    modificarFavorito,
    eliminarJuego
};
