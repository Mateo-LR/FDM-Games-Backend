const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

const authRoutes = require('./rutas/authRuta');
const juegosRoutes = require('./rutas/juegosRuta');

app.use(express.json());
app.use(
    "/uploads",
    express.static(path.join(__dirname, "../uploads"))
);

app.use("/api/auth", authRoutes);
app.use('/api/juegos', juegosRoutes)

module.exports = app;