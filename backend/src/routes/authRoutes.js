const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');

// Ruta para iniciar sesión (Pública)
// URL: POST /api/auth/login
router.post('/login', authController.login);

// Ruta para cerrar sesión (Protegida)
// URL: POST /api/auth/logout
// Nota: Usamos 'verificarToken' aquí para asegurar que solo un usuario con sesión activa intente hacer logout.
router.post('/logout', verificarToken, authController.logout);

module.exports = router;