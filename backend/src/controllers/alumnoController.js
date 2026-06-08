const Calificacion = require('../models/Calificacion');
const Materia = require('../models/Materia');
const Usuario = require('../models/Usuario');

/**
 * Obtener las materias del alumno con calificaciones de los 3 parciales
 * agrupadas correctamente para mostrar en la boleta.
 */
const obtenerMisCalificaciones = async (req, res) => {
  try {
    const alumnoId = req.usuario.id;

    // Obtener todas las calificaciones del alumno con datos de materia y maestro
    const misNotas = await Calificacion.findAll({
      where: { alumno_id: alumnoId },
      include: [
        {
          model: Materia,
          as: 'Materia',
          attributes: ['id', 'nombre', 'descripcion'],
          include: [
            {
              model: Usuario,
              as: 'Maestro',
              attributes: ['nombre', 'email']
            }
          ]
        }
      ],
      order: [['materia_id', 'ASC'], ['fecha_registro', 'ASC']]
    });

    // Agrupar por materia para obtener los 3 parciales por asignatura
    const materiasMap = {};
    misNotas.forEach((nota) => {
      const materiaId = nota.materia_id;
      if (!materiasMap[materiaId]) {
        materiasMap[materiaId] = {
          materia_id: materiaId,
          nombre: nota.Materia.nombre,
          descripcion: nota.Materia.descripcion,
          maestro: nota.Materia.Maestro ? nota.Materia.Maestro.nombre : 'Sin asignar',
          parcial1: null,
          parcial2: null,
          final: null
        };
      }

      const periodo = nota.periodo ? nota.periodo.toLowerCase() : '';
      if (periodo.includes('1') || periodo.includes('parcial 1')) {
        materiasMap[materiaId].parcial1 = parseFloat(nota.calificacion);
      } else if (periodo.includes('2') || periodo.includes('parcial 2')) {
        materiasMap[materiaId].parcial2 = parseFloat(nota.calificacion);
      } else if (periodo.includes('final')) {
        materiasMap[materiaId].final = parseFloat(nota.calificacion);
      }
    });

    const boleta = Object.values(materiasMap).map((materia) => {
      // Calcular promedio de la materia con los parciales disponibles
      const notas = [materia.parcial1, materia.parcial2, materia.final].filter(n => n !== null);
      const promedio = notas.length > 0
        ? parseFloat((notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(2))
        : null;

      // Determinar estado
      let estado = 'Cursando';
      if (materia.final !== null) {
        estado = materia.final >= 6 ? 'Aprobado' : 'Reprobado';
      } else if (promedio !== null) {
        estado = promedio >= 6 ? 'Aprobado' : 'Reprobado';
      }

      return {
        ...materia,
        promedio,
        estado
      };
    });

    // Calcular promedio general del alumno
    const promediosValidos = boleta.map(b => b.promedio).filter(p => p !== null);
    const promedioGeneral = promediosValidos.length > 0
      ? parseFloat((promediosValidos.reduce((a, b) => a + b, 0) / promediosValidos.length).toFixed(2))
      : 0;

    return res.status(200).json({
      alumno: req.usuario.nombre,
      promedioGeneralActual: promedioGeneral,
      totalMateriasEvaluadas: boleta.length,
      boleta
    });
  } catch (error) {
    console.error('Error al obtener calificaciones del alumno:', error);
    return res.status(500).json({
      error: 'Error del servidor',
      mensaje: 'No se pudo recuperar tu historial de calificaciones.'
    });
  }
};

module.exports = {
  obtenerMisCalificaciones
};
