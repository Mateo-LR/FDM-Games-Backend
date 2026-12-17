const db = require("../db");

const obtenerOCrearCarrito = async (conexion, idUsuario) => {
    const [carritos] = await conexion.execute(
        "SELECT idCarrito FROM Carrito WHERE idUsuario = ? LIMIT 1",
        [idUsuario]
    );

    if (carritos.length > 0) {
        return carritos[0].idCarrito;
    }

    const [resultado] = await conexion.execute(
        "INSERT INTO Carrito (idUsuario) VALUES (?)",
        [idUsuario]
    );

    return resultado.insertId;
};

const listarCarrito = async (idUsuario) => {
    const [resultado] = await db.execute(
        `SELECT
            J.idJuego,
            J.Titulo,
            J.Precio,
            J.DescJuego,
            J.Portada,
            J.Banner,
            (
                SELECT GROUP_CONCAT(
                    DISTINCT C.Nombre
                    ORDER BY C.Nombre
                    SEPARATOR ', '
                )
                FROM JuegosCategoria JC
                INNER JOIN Categoria C
                    ON JC.idCategoria = C.idCategoria
                WHERE JC.idJuego = J.idJuego
            ) AS Categoria,
            DC.Cantidad AS cantidad
        FROM Carrito C
        INNER JOIN DetalleCarrito DC
            ON C.idCarrito = DC.idCarrito
        INNER JOIN Juegos J
            ON DC.idJuego = J.idJuego
        WHERE C.idUsuario = ?`,
        [idUsuario]
    );

    return resultado;
};

const agregarJuego = async (idUsuario, idJuego) => {
    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        const idCarrito = await obtenerOCrearCarrito(
            conexion,
            idUsuario
        );
        
        await conexion.execute(
            `INSERT IGNORE INTO DetalleCarrito
            (idCarrito, idJuego, Cantidad)
            VALUES (?, ?, 1)`,
            [idCarrito, idJuego]
        );

        await conexion.commit();

        return { mensaje: "Juego agregado al carrito" };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
};

const modificarCantidad = async (idUsuario, idJuego, cantidad) => {
    const [resultado] = await db.execute(
        `UPDATE DetalleCarrito DC
         INNER JOIN Carrito C
            ON DC.idCarrito = C.idCarrito
         SET DC.Cantidad = ?
         WHERE C.idUsuario = ?
         AND DC.idJuego = ?`,
        [cantidad, idUsuario, idJuego]
    );

    if (resultado.affectedRows === 0) {
        const [existe] = await db.execute(
            `SELECT DC.idDetalle
             FROM DetalleCarrito DC
             INNER JOIN Carrito C
                ON DC.idCarrito = C.idCarrito
             WHERE C.idUsuario = ? AND DC.idJuego = ?`,
            [idUsuario, idJuego]
        );

        if (existe.length === 0) {
            throw new Error("El juego no está en el carrito");
        }
    }

    return { mensaje: "Cantidad actualizada" };
};

const eliminarJuego = async (idUsuario, idJuego) => {
    const [resultado] = await db.execute(
        `DELETE DC
         FROM DetalleCarrito DC
         INNER JOIN Carrito C
            ON DC.idCarrito = C.idCarrito
         WHERE C.idUsuario = ?
         AND DC.idJuego = ?`,
        [idUsuario, idJuego]
    );

    if (resultado.affectedRows === 0) {
        throw new Error("El juego no está en el carrito");
    }

    return { mensaje: "Juego eliminado del carrito" };
};


const comprarCarrito = async (idUsuario) => {
    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        // 1. Buscar el carrito del usuario y bloquearlo
        const [carritos] = await conexion.execute(
            `SELECT idCarrito
             FROM Carrito
             WHERE idUsuario = ?
             LIMIT 1
             FOR UPDATE`,
            [idUsuario]
        );

        if (carritos.length === 0) {
            throw new Error("El carrito está vacío");
        }

        const idCarrito = carritos[0].idCarrito;

        // 2. Obtener los juegos, cantidades y precios actuales
        const [juegos] = await conexion.execute(
            `SELECT
                DC.idJuego,
                DC.Cantidad,
                J.Precio
             FROM DetalleCarrito DC
             INNER JOIN Juegos J
                ON DC.idJuego = J.idJuego
             WHERE DC.idCarrito = ?
             FOR UPDATE`,
            [idCarrito]
        );

        if (juegos.length === 0) {
            throw new Error("El carrito está vacío");
        }

        // 3. Calcular el total en el backend
        const total = juegos.reduce((acumulado, juego) => {
            return acumulado +
                Number(juego.Precio) * Number(juego.Cantidad);
        }, 0);

        // 4. Registrar la venta
        const fechaVenta = Math.floor(Date.now() / 1000);

        const [venta] = await conexion.execute(
            `INSERT INTO Ventas
             (idUsuario, TotalVenta, FechaVenta)
             VALUES (?, ?, ?)`,
            [idUsuario, total, fechaVenta]
        );

        const idVenta = venta.insertId;

        // 5. Registrar cada juego comprado
        for (const juego of juegos) {
            await conexion.execute(
                `INSERT INTO DetalleVentas
                 (idVenta, idJuego, Cantidad, PrecioUnitario)
                 VALUES (?, ?, ?, ?)`,
                [
                    idVenta,
                    juego.idJuego,
                    juego.Cantidad,
                    juego.Precio
                ]
            );
        }

        // 6. Agregar los juegos a la biblioteca
        await conexion.execute(
            `INSERT IGNORE INTO Biblioteca
             (idUsuario, idJuego, Favorito)
             SELECT ?, DC.idJuego, 0
             FROM DetalleCarrito DC
             WHERE DC.idCarrito = ?`,
            [idUsuario, idCarrito]
        );

        // 7. Vaciar el carrito
        await conexion.execute(
            `DELETE FROM DetalleCarrito
             WHERE idCarrito = ?`,
            [idCarrito]
        );

        // 8. Confirmar todas las operaciones
        await conexion.commit();

        return {
            mensaje: "Compra realizada correctamente",
            idVenta,
            total,
            cantidadJuegos: juegos.length
        };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
};


module.exports = {
    listarCarrito,
    agregarJuego,
    modificarCantidad,
    eliminarJuego,
    comprarCarrito
};
