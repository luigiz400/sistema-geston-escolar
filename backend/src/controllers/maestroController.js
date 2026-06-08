const { Op } = require('sequelize');
const Materia = require('../models/Materia');
const Usuario = require('../models/Usuario');
const Calificacion = require('../models/Calificacion');
const sequelize = require('../config/db');

/**
 * 1. Obtener las materias asignadas al maestro autenticado
 */
const obtenerMisMaterias = async (req, res) => {
  try {
    const maestroId = req.usuario.id;

    const materias = await Materia.findAll({
      where: { maestro_id: maestroId }
    });

    return res.status(200).json(materias);
  } catch (error) {
    console.error('Error al obtener materias:', error);
    return res.status(500).json({ error: 'Error del servidor', mensaje: 'No se pudieron recuperar las materias.' });
  }
};

/**
 * 2. Listar alumnos de una materia con sus calificaciones (los 3 parciales)
 *    y calcular el promedio general de la materia.
 *    Respuesta normalizada con propiedades planas para el frontend.
 */
const obtenerAlumnosPorMateria = async (req, res) => {
  try {
    const { materiaId } = req.params;
    const maestroId = req.usuario.id;

    // Validación de seguridad: la materia debe pertenecer al maestro
    const materia = await Materia.findOne({ where: { id: materiaId, maestro_id: maestroId } });
    if (!materia) {
      return res.status(403).json({ error: 'Acceso denegado', mensaje: 'No tienes permisos sobre esta materia.' });
    }

    // Obtener todos los alumnos con rol 'alumno'
    const todosAlumnos = await Usuario.findAll({
      where: { rol: 'alumno' },
      attributes: ['id', 'nombre', 'email']
    });

    // Obtener todas las calificaciones de esta materia (todos los parciales)
    const calificaciones = await Calificacion.findAll({
      where: { materia_id: materiaId },
      include: [{
        model: Usuario,
        as: 'Alumno',
        attributes: ['id', 'nombre', 'email']
      }]
    });

    // Agrupar calificaciones por alumno y parcial
    const calPorAlumno = {};
    calificaciones.forEach((c) => {
      const aid = c.alumno_id;
      if (!calPorAlumno[aid]) {
        calPorAlumno[aid] = {
          alumno_id: aid,
          alumno_nombre: c.Alumno.nombre,
          alumno_email: c.Alumno.email,
          parcial1: null,
          parcial2: null,
          final: null,
          calificacion: null,     // La más reciente / activa
          periodo: null,
          observaciones: null,
          fecha_registro: null
        };
      }
      const periodo = c.periodo ? c.periodo.toLowerCase() : '';
      if (periodo.includes('1') || periodo.includes('parcial 1')) {
        calPorAlumno[aid].parcial1 = parseFloat(c.calificacion);
      } else if (periodo.includes('2') || periodo.includes('parcial 2')) {
        calPorAlumno[aid].parcial2 = parseFloat(c.calificacion);
      } else if (periodo.includes('final')) {
        calPorAlumno[aid].final = parseFloat(c.calificacion);
      }
      // Guardamos la calificación más reciente como la "activa"
      if (!calPorAlumno[aid].fecha_registro || new Date(c.fecha_registro) > new Date(calPorAlumno[aid].fecha_registro)) {
        calPorAlumno[aid].calificacion = parseFloat(c.calificacion);
        calPorAlumno[aid].periodo = c.periodo;
        calPorAlumno[aid].observaciones = c.observaciones;
        calPorAlumno[aid].fecha_registro = c.fecha_registro;
      }
    });

    // Construir lista final: todos los alumnos, con o sin calificación
    const alumnosConNotas = todosAlumnos.map((alumno) => {
      if (calPorAlumno[alumno.id]) {
        return calPorAlumno[alumno.id];
      }
      return {
        alumno_id: alumno.id,
        alumno_nombre: alumno.nombre,
        alumno_email: alumno.email,
        parcial1: null,
        parcial2: null,
        final: null,
        calificacion: null,
        periodo: null,
        observaciones: null,
        fecha_registro: null
      };
    });

    // Calcular el promedio general de la materia
    let promedioMateria = 0;
    const notasValidas = alumnosConNotas.filter(a => a.calificacion !== null);
    if (notasValidas.length > 0) {
      const suma = notasValidas.reduce((acc, curr) => acc + curr.calificacion, 0);
      promedioMateria = parseFloat((suma / notasValidas.length).toFixed(2));
    }

    return res.status(200).json({
      materia: materia.nombre,
      promedioGeneral: promedioMateria,
      totalAlumnos: alumnosConNotas.length,
      alumnos: alumnosConNotas
    });
  } catch (error) {
    console.error('Error al obtener alumnos de la materia:', error);
    return res.status(500).json({ error: 'Error del servidor', mensaje: 'Error al procesar la lista de alumnos.' });
  }
};

/**
 * 3. Registrar o actualizar la calificación de un alumno (upsert por parcial)
 */
const guardarCalificacion = async (req, res) => {
  try {
    const maestroId = req.usuario.id;
    const { alumno_id, materia_id, calificacion, periodo, observaciones } = req.body;

    if (!alumno_id || !materia_id || calificacion === undefined) {
      return res.status(400).json({ error: 'Datos incompletos', mensaje: 'Alumno, materia y nota son campos obligatorios.' });
    }

    const notaNum = parseFloat(calificacion);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) {
      return res.status(400).json({ error: 'Validación fallida', mensaje: 'La calificación debe ser un número entre 0.00 y 10.00.' });
    }

    // Validar propiedad de la materia
    const materia = await Materia.findOne({ where: { id: materia_id, maestro_id: maestroId } });
    if (!materia) {
      return res.status(403).json({ error: 'Acceso denegado', mensaje: 'No tienes permitido asignar notas en esta materia.' });
    }

    // Buscar si ya existe calificación para este alumno + materia + parcial específico
    let registroCalificacion = await Calificacion.findOne({
      where: { alumno_id, materia_id, periodo: periodo || 'Final' }
    });

    if (registroCalificacion) {
      registroCalificacion.calificacion = notaNum;
      registroCalificacion.observaciones = observaciones || registroCalificacion.observaciones;
      registroCalificacion.fecha_registro = new Date();
      await registroCalificacion.save();
    } else {
      registroCalificacion = await Calificacion.create({
        alumno_id,
        materia_id,
        calificacion: notaNum,
        periodo: periodo || 'Final',
        observaciones: observaciones || ''
      });
    }

    return res.status(200).json({
      mensaje: 'Calificación procesada correctamente.',
      calificacion: registroCalificacion
    });
  } catch (error) {
    console.error('Error al guardar calificación:', error);
    return res.status(500).json({ error: 'Error del servidor', mensaje: 'No se pudo registrar la calificación.' });
  }
};

/**
 * 4. Exportar calificaciones a formato CSV
 */
const exportarCalificacionesCSV = async (req, res) => {
  try {
    const { materiaId } = req.params;
    const maestroId = req.usuario.id;

    const materia = await Materia.findOne({ where: { id: materiaId, maestro_id: maestroId } });
    if (!materia) {
      return res.status(403).json({ error: 'Acceso denegado', mensaje: 'No tienes acceso a los reportes de esta materia.' });
    }

    const calificaciones = await Calificacion.findAll({
      where: { materia_id: materiaId },
      include: [{ model: Usuario, as: 'Alumno', attributes: ['nombre', 'email'] }]
    });

    let contenidoCSV = 'Materia,Alumno,Email,Periodo,Calificacion,Observaciones\n';
    calificaciones.forEach((c) => {
      contenidoCSV += `"${materia.nombre}","${c.Alumno.nombre}","${c.Alumno.email}","${c.periodo}",${c.calificacion},"${c.observaciones || ''}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=calificaciones_${materia.nombre.replace(/\s+/g, '_')}.csv`);
    return res.status(200).send(contenidoCSV);
  } catch (error) {
    console.error('Error al exportar CSV:', error);
    return res.status(500).json({ error: 'Error del servidor', mensaje: 'No se pudo generar el reporte CSV.' });
  }
};

module.exports = {
  obtenerMisMaterias,
  obtenerAlumnosPorMateria,
  guardarCalificacion,
  exportarCalificacionesCSV
};
