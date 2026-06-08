const express = require('express');
const router = express.Router();
const maestroController = require('../controllers/maestroController');
const { verificarToken, permitirRoles } = require('../middlewares/authMiddleware');

// Aplicar filtros de seguridad globales para todas las rutas de este archivo
// Solo usuarios autenticados con JWT y con el rol de 'maestro' pueden pasar
router.use(verificarToken);
router.use(permitirRoles('maestro'));

// Ruta para obtener las materias del maestro logueado
// URL: GET /api/maestro/materias
router.get('/materias', maestroController.obtenerMisMaterias);

// Ruta para listar los alumnos y notas de una materia específica
// URL: GET /api/maestro/materias/:materiaId/alumnos
router.get('/materias/:materiaId/alumnos', maestroController.obtenerAlumnosPorMateria);

// Ruta para registrar o actualizar (upsert) la calificación de un alumno
// URL: POST /api/maestro/calificaciones
router.post('/calificaciones', maestroController.guardarCalificacion);

// Ruta para exportar las calificaciones a un archivo plano CSV
// URL: GET /api/maestro/materias/:materiaId/exportar-csv
router.get('/materias/:materiaId/exportar-csv', maestroController.exportarCalificacionesCSV);

module.exports = router;