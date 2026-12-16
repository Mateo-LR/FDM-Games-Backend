const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const app = express();

const cors = require("cors");
app.use(cors({
    origin: "http://localhost:5173",
    allowedHeaders: ['Content-Type']
}));

const authRoutes = require('./rutas/authRuta');
const juegosRoutes = require('./rutas/juegosRuta');

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use('/api/juegos', juegosRoutes)

module.exports = app;