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

        if (usuarios.length > 0) {

            const nombreExiste = usuarios.some(
                usuario => usuario.NombreUsuario === nombre
            );

            const emailExiste = usuarios.some(
                usuario => usuario.CorreoUsuario === email
            );

            if (nombreExiste) {
                const error = new Error('El nombre de usuario ya está registrado');
                error.status = 409;
                throw error;
            }

            if (emailExiste) {
                const error = new Error('El correo electrónico ya está registrado');
                error.status = 409;
                throw error;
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
        `SELECT idUsuario, NombreUsuario, CorreoUsuario, ContraseñaUsuario
         FROM Usuarios
         WHERE NombreUsuario = ? OR CorreoUsuario = ?
         LIMIT 1`,
        [identificador, identificador]
    );

    // Comprobar si existe el usuario
    if (usuarios.length === 0) {
        const error = new Error('Usuario o contraseña incorrectos');
        error.status = 401;
        throw error;
    }

    const usuario = usuarios[0];

    // Comparar la contraseña
    const contraseñaValida = await bcrypt.compare(
        pass,
        usuario.ContraseñaUsuario
    );

    if (!contraseñaValida) {
        const error = new Error('Usuario o contraseña incorrectos');
        error.status = 401;
        throw error;
    }

    // Generar token
    const token = jwt.sign(
        { idUsuario: usuario.idUsuario },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );

    return {
        ok: true,
        mensaje: 'Inicio de sesión exitoso',
        token,
        usuario: {
            idUsuario: usuario.idUsuario,
            nombre: usuario.NombreUsuario,
            email: usuario.CorreoUsuario
        }
    };
}

module.exports = {
    registro, login
};