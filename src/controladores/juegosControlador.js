const juegosServicio = require("../servicios/juegosServicio");


const armarDatosJuego = (req, juegoActual = {}) => {

    const { Titulo, DescJuego, Precio, Saga } = req.body;

    const parsear = (valor, anterior) => {
        if (valor === undefined) return anterior || [];

        try {
            return JSON.parse(valor);
        } catch {
            return [];
        }
    };

    const datos = {
        Titulo: Titulo ?? juegoActual.Titulo,
        DescJuego: DescJuego ?? juegoActual.DescJuego,
        Precio: Precio !== undefined
            ? Number(Precio)
            : juegoActual.Precio,
        Saga: Saga ?? juegoActual.Saga,

        Categoria: parsear(req.body.Categoria, juegoActual.Categoria),
        Tipo: parsear(req.body.Tipo, juegoActual.Tipo),

        Portada: juegoActual.Portada || null,
        Banner: juegoActual.Banner || null
    };

    if (req.files?.portada?.[0]) {
        datos.Portada =
            `/uploads/juegos/${req.files.portada[0].filename}`;
    } else if (req.body.Portada) {
        datos.Portada = req.body.Portada;
    }

    if (req.files?.banner?.[0]) {
        datos.Banner =
            `/uploads/juegos/${req.files.banner[0].filename}`;
    } else if (req.body.Banner) {
        datos.Banner = req.body.Banner;
    }

    return datos;
};


async function listarJuegos(req, res) {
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

async function crearJuego(req, res){
    try {
        console.log("Archivos recibidos:", req.files);
        console.log("Datos recibidos:", req.body);

        const datos = armarDatosJuego(req);

        if (!datos.Portada || !datos.Banner) {
            return res.status(400).json({
                ok: false,
                mensaje: "La portada y el banner son obligatorios"
            });
        }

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



async function eliminarJuego(req, res){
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


async function modificarJuego(req, res) {
    try {
        const { id } = req.params;

        const [juegos] = await require("../db").execute(
            "SELECT * FROM Juegos WHERE idJuego = ?",
            [id]
        );

        if (juegos.length === 0) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se encontró el videojuego"
            });
        }
        
        const datos = armarDatosJuego(req, juegos[0]);
        console.log("DATOS PROCESADOS:", datos);
        const respuesta = await juegosServicio.modificarJuego(id, datos);
        res.status(200).json(respuesta);

        console.log("PORTADA:", req.files?.portada);
        console.log("BANNER:", req.files?.banner);

    } catch (error) {
        console.error("Error al modificar:", error);

        res.status(error.status || 500).json({
            ok: false,
            mensaje: error.message
        });
    }
}


module.exports = {
    listarJuegos, crearJuego, eliminarJuego, modificarJuego
};
