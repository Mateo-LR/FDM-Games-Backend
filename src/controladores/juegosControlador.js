const juegosServicio = require("../servicios/juegosServicio");

const armarDatosJuego = (req) => {
    const { Titulo, DescJuego, Precio, Saga } = req.body;

    const parsear = (valor) => {
        try {
            return JSON.parse(valor || "[]");
        } catch {
            return [];
        }
    };

    const datos = {
        Titulo,
        DescJuego,
        Precio: Number(Precio),
        Saga,
        Categoria: parsear(req.body.Categoria),
        Tipo: parsear(req.body.Tipo),
        Portada: req.body.Portada || null,
        Banner: req.body.Banner || null,
    };

    if (req.files?.portada) {
        datos.Portada = `/uploads/juegos/${req.files.portada[0].filename}`;
    }

    if (req.files?.banner) {
        datos.Banner = `/uploads/juegos/${req.files.banner[0].filename}`;
    }

    return datos;
};

const listarJuegos = async (req, res) => {
    try {
        const juegos = await juegosServicio.listarJuegos();
        res.status(200).json({
            ok: true,
            juegos: juegos
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            ok: false,
            mensaje: "Error al obtener los juegos"
        });
    }
};

const crearJuego = async (req, res) => {
    try {
        console.log("Archivos recibidos:", req.files);
        console.log("Datos recibidos:", req.body);

        const datos = armarDatosJuego(req);

        console.log("Datos procesados:", datos);

        const respuesta = await juegosServicio.crearJuego(datos);

        res.status(201).json(respuesta);

    } catch (error) {
        console.error("Error al crear juego:", error);

        res.status(500).json({
            ok: false,
            mensaje: "Error al crear el juego",
            error: error.message
        });
    }
};

const eliminarJuego = async (req, res) => {
    try {
        const { id } = req.params;

        const respuesta = await juegosServicio.eliminarJuego(id);

        res.status(200).json(respuesta);

    } catch (error) {
        console.error("Error al eliminar juego:", error);

        res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al eliminar el juego"
        });
    }
};

const modificarJuego = async (req, res) => {
    try {
        const { id } = req.params;
        const datos = armarDatosJuego(req);

        const respuesta = await juegosServicio.modificarJuego(id, datos);

        return res.status(200).json(respuesta);

    } catch (error) {
        console.error("Error al modificar juego:", error);

        return res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message || "Error al modificar el videojuego"
        });
    }
};

module.exports = {
    listarJuegos, crearJuego, eliminarJuego, modificarJuego
};
