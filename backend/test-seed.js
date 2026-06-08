// test-seed.js (Ejecútalo una sola vez en tu backend)
const sequelize = require('./config/db');
const Usuario = require('./models/Usuario');
const Materia = require('./models/Materia');
const Calificacion = require('./models/Calificacion');
const bcrypt = require('bcryptjs');

async function correrSemilla() {
  try {
    await sequelize.sync({ force: true }); // CUIDADO: Esto limpia las tablas para sincronizar bien los IDs
    console.log('🔄 Tablas limpiadas y sincronizadas.');

    const hashPassword = await bcrypt.hash('password123', 10);

    // 1. Crear Maestro
    const maestro = await Usuario.create({
      nombre: 'Profe Ramiro',
      email: 'ramiro@escuela.com',
      password: hashPassword, // Asegúrate de si tu modelo usa 'password' o 'password_hash'
      rol: 'maestro'
    });

    // 2. Crear Alumno
    const alumno = await Usuario.create({
      nombre: 'Luis Pablo García',
      email: 'luis@alumno.com',
      password: hashPassword,
      rol: 'alumno'
    });

    // 3. Crear Materia asignada al Maestro
    const materia = await Materia.create({
      id: 101,
      nombre: 'Programación Web',
      descripcion: 'Node.js y React',
      maestro_id: maestro.id
    });

    // 4. Crear Calificación Inicial
    await Calificacion.create({
      alumno_id: alumno.id,
      materia_id: materia.id,
      calificacion: 9.5,
      periodo: 'Parcial 1',
      observaciones: 'Excelente desempeño'
    });

    console.log('✅ Base de datos inicializada con Sequelize con éxito.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exit(1);
  }
}

correrSemilla();