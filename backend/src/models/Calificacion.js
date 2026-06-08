const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Usuario = require('./Usuario');
const Materia = require('./Materia');

const Calificacion = sequelize.define('Calificacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  alumno_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario,
      key: 'id'
    }
  },
  materia_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Materia,
      key: 'id'
    }
  },
  calificacion: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: false,
    validate: {
      min: 0,
      max: 10 // Validación de rango de notas escolar estándar
    }
  },
  periodo: {
    type: DataTypes.STRING,
    defaultValue: 'Final'
  },
  observaciones: {
    type: DataTypes.STRING
  },
  fecha_registro: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'calificaciones',
  timestamps: false
});

// Definición de Relaciones (Asociaciones)
Calificacion.belongsTo(Usuario, { as: 'Alumno', foreignKey: 'alumno_id' });
Calificacion.belongsTo(Materia, { as: 'Materia', foreignKey: 'materia_id' });

module.exports = Calificacion;