const db = require("../db");

const listarJuegos = async () => {
    const [juegos] = await db.promise().query(
        "SELECT * FROM Juegos"
    );
    return juegos;
};

module.exports = {
    listarJuegos
};
