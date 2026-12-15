const db = require("../../db");

const listarCarrito = async () => {
    const [carrito] = await db.promise().query(
        "SELECT * FROM Carrito"
    );
    return carrito;
};

module.exports = {
    listarCarrito
};
