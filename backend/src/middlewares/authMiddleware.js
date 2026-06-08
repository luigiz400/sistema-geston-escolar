const jwt = require('jsonwebtoken');

/**
 * Middleware para verificar que el usuario está autenticado mediante un token JWT válido.
 */
const verificarToken = (req, res, next) => {
  // 1. Obtener el token de la cabecera 'Authorization'
  const authHeader = req.headers['authorization'];
  
  // El formato estándar suele ser: "Bearer <TOKEN>". Cortamos el texto por el espacio.
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(403).json({ 
      error: 'Acceso denegado', 
      mensaje: 'No se proporcionó un token de autenticación.' 
    });
  }

  try {
    // 2. Verificar el token usando la clave secreta de tus variables de entorno
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 3. Inyectar los datos del usuario decodificados (id, rol, etc.) en la petición (req)
    req.usuario = decoded;
    
    // 4. Permitir que la petición continúe al siguiente paso (el controlador)
    next();
  } catch (error) {
    return res.status(401).json({ 
      error: 'Token inválido', 
      mensaje: 'El token ha expirado o es incorrecto.' 
    });
  }
};

/**
 * Middleware para restringir el acceso a rutas según el rol del usuario (maestro o alumno).
 * Se debe usar SIEMPRE después de 'verificarToken'.
 */
const permitirRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    // Verificamos si el rol guardado en el token está dentro de los permitidos para la ruta
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ 
        error: 'Acceso prohibido', 
        mensaje: 'No tienes los permisos necesarios para realizar esta acción.' 
      });
    }
    next();
  };
};

module.exports = {
  verificarToken,
  permitirRoles
};