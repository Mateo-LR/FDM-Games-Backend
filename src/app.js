const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

const authRoutes = require('./rutas/authRuta');
const juegosRoutes = require('./rutas/juegosRuta');
const bibliotecaRuta = require("./rutas/bibliotecaRuta");
const carritoRuta = require("./rutas/carritoRuta");
const categoriaRuta = require("./rutas/categoriaRuta");

app.use(express.json());
app.use(
    "/uploads",
    express.static(path.join(__dirname, "../uploads"))
);

app.use("/api/auth", authRoutes);
app.use('/api/juegos', juegosRoutes)
app.use("/api/biblioteca", bibliotecaRuta);
app.use("/api/carrito", carritoRuta);
app.use("/api/categorias", categoriaRuta);

module.exports = app;