const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Usuario = require('./Usuario');

const Materia = sequelize.define('Materia', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.STRING
  },
  maestro_id: {
    type: DataTypes.INTEGER,
    references: {
      model: Usuario,
      key: 'id'
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'materias',
  timestamps: false
});

// Definición de Relación (Asociación)
// Una Materia PERTENECE A un Maestro (Usuario)
Materia.belongsTo(Usuario, { as: 'Maestro', foreignKey: 'maestro_id' });
Usuario.hasMany(Materia, { foreignKey: 'maestro_id' });

module.exports = Materia;