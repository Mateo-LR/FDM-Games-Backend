require('dotenv').config();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const ROUNDS = Number(process.env.SALT_ROUNDS) || 10;

async function registro(nombre, email, pass) {
    const conexion = await db.getConnection();
    try {
        await conexion.beginTransaction();
        const passwordHash = await bcrypt.hash(pass, ROUNDS);
        const [result] = await conexion.execute(
            `INSERT INTO Usuarios
             (NombreUsuario, CorreoUsuario, ContraseñaUsuario)
             VALUES (?, ?, ?)`,
            [nombre, email, passwordHash]
        );

        await conexion.commit();

        return {
            ok: true,
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                idUsuario: result.insertId,
                nombreUsuario: nombre,
                email: email
            }
        };
    } catch (error) {
        await conexion.rollback();
        if (error.code === 'ER_DUP_ENTRY') {
            const duplicado = new Error(
                'El nombre de usuario o correo ya están registrados'
            );
            duplicado.status = 409;
            throw duplicado;
        }

        throw error;
    } finally {
        conexion.release();
    }
}

async function login(identificador, pass) {

    const [usuarios] = await db.execute(
        `SELECT idUsuario, NombreUsuario, CorreoUsuario, ContraseñaUsuario, Rol
         FROM Usuarios
         WHERE NombreUsuario = ? OR CorreoUsuario = ?
         LIMIT 1`,
        [identificador, identificador]
    );

    if (usuarios.length === 0) {
        const error = new Error('Usuario o contraseña incorrectos');
        error.status = 401;
        throw error;
    }
    const usuario = usuarios[0];
    const contraseñaValida = await bcrypt.compare(
        pass,
        usuario.ContraseñaUsuario
    );
    if (!contraseñaValida) {
        const error = new Error('Usuario o contraseña incorrectos');
        error.status = 401;
        throw error;
    }
    const token = jwt.sign(
    {
        idUsuario: usuario.idUsuario,
        rol: usuario.Rol
    },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    return {
        ok: true,
        mensaje: 'Inicio de sesión exitoso',
        token,
        usuario: {
            idUsuario: usuario.idUsuario,
            nombre: usuario.NombreUsuario,
            email: usuario.CorreoUsuario,
            rol: usuario.Rol
        }
    };
}


async function modificarPerfil(idUsuario, nombre, email) {
    try {
        const [resultado] = await db.execute(
            `UPDATE Usuarios
             SET NombreUsuario = ?, CorreoUsuario = ?
             WHERE idUsuario = ?`,
            [nombre, email, idUsuario]
        );

        if (resultado.affectedRows === 0) {
            const error = new Error("No se encontró el usuario");
            error.status = 404;
            throw error;
        }

        return {
            ok: true,
            mensaje: "Perfil actualizado correctamente",
            usuario: {
                idUsuario,
                nombre,
                email
            }
        };

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            const duplicado = new Error(
                "Ese nombre de usuario o correo ya está registrado"
            );
            duplicado.status = 409;
            throw duplicado;
        }

        throw error;
    }
}


module.exports = {
    registro, login, modificarPerfil
};