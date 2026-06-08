const express = require('express');
const router = express.Router();
const alumnoController = require('../controllers/alumnoController');
const { verificarToken, permitirRoles } = require('../middlewares/authMiddleware');

// Proteger todas las rutas de este archivo para el rol estricto de alumno
router.use(verificarToken);
router.use(permitirRoles('alumno'));

// Ruta para que el alumno vea sus notas y promedio general
// URL: GET /api/alumno/calificaciones
router.get('/calificaciones', alumnoController.obtenerMisCalificaciones);

module.exports = router;