const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

/**
 * Controlador para manejar el inicio de sesión de usuarios (Maestros y Alumnos)
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validar que vengan ambos campos en la petición
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Datos incompletos', 
        mensaje: 'Por favor, proporciona el email y la contraseña.' 
      });
    }

    // 2. Buscar al usuario en la base de datos por su correo electrónico
    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({ 
        error: 'Credenciales inválidas', 
        mensaje: 'El correo electrónico o la contraseña son incorrectos.' 
      });
    }

    // 3. Verificar si la contraseña ingresada coincide con el hash guardado en la DB
    const passwordValido = await bcrypt.compare(password, usuario.password_hash);

    if (!passwordValido) {
      return res.status(401).json({ 
        error: 'Credenciales inválidas', 
        mensaje: 'El correo electrónico o la contraseña son incorrectos.' 
      });
    }

    // 4. Estructurar el "Payload" (la información pública que viajará dentro del token)
    const payload = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol // 'maestro' o 'alumno'
    };

    // 5. Firmar el token JWT usando la clave secreta y la expiración configurada
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '4h'
    });

    // 6. Responder al cliente enviando el token y los datos básicos del perfil
    return res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en el controlador de login:', error);
    return res.status(500).json({ 
      error: 'Error del servidor', 
      mensaje: 'Ocurrió un error inesperado al intentar iniciar sesión.' 
    });
  }
};

/**
 * Controlador para manejar el cierre de sesión (Logout)
 */
const logout = async (req, res) => {
  try {
    // Al manejar JWT sin estado (stateless), el backend no necesita destruir una sesión en memoria.
    // Sin embargo, respondemos con éxito para indicarle al frontend que limpie su almacenamiento local.
    return res.status(200).json({ 
      mensaje: 'Cierre de sesión exitoso. Remueva el token del almacenamiento local.' 
    });
  } catch (error) {
    console.error('Error en el controlador de logout:', error);
    return res.status(500).json({ 
      error: 'Error del servidor', 
      mensaje: 'Ocurrió un error al intentar cerrar la sesión.' 
    });
  }
};

module.exports = {
  login,
  logout
};