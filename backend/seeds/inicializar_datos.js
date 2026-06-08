/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
  // Limpieza en orden inverso a las llaves foráneas para evitar conflictos
  await knex('calificaciones').del();
  await knex('inscripciones').del();
  await knex('materias').del();
  await knex('usuarios').del();

  const hashed_password = await bcrypt.hash('password123', 10);

  // 1. Insertar Maestros uno a uno para capturar su ID de forma infalible
  const [maestro1] = await knex('usuarios').insert({ 
    nombre: 'Profe Ramiro', email: 'ramiro@escuela.com', password_hash: hashed_password, rol: 'maestro' 
  }).returning('id');

  const [maestro2] = await knex('usuarios').insert({ 
    nombre: 'Profe Elena', email: 'elena@escuela.com', password_hash: hashed_password, rol: 'maestro' 
  }).returning('id');

  // Insertar Alumnos uno a uno
  const [alumno1] = await knex('usuarios').insert({ 
    nombre: 'Luis Garcia', email: 'luis@alumno.com', password_hash: hashed_password, rol: 'alumno' 
  }).returning('id');

  const [alumno2] = await knex('usuarios').insert({ 
    nombre: 'Ana Lopez', email: 'ana@alumno.com', password_hash: hashed_password, rol: 'alumno' 
  }).returning('id');

  const [alumno3] = await knex('usuarios').insert({ 
    nombre: 'Carlos Perez', email: 'carlos@alumno.com', password_hash: hashed_password, rol: 'alumno' 
  }).returning('id');

  const [alumno4] = await knex('usuarios').insert({ 
    nombre: 'Sofia Rubí', email: 'sofia@alumno.com', password_hash: hashed_password, rol: 'alumno' 
  }).returning('id');

  // Extraemos los IDs de forma limpia (soporta si Knex regresa un objeto { id } o un entero)
  const m1 = maestro1.id || maestro1;
  const m2 = maestro2.id || maestro2;
  const a1 = alumno1.id || alumno1;
  const a2 = alumno2.id || alumno2;
  const a3 = alumno3.id || alumno3;
  const a4 = alumno4.id || alumno4;

  // 2. Insertar Materias asociando las FK correspondientes
  const [materiaWeb] = await knex('materias').insert({ 
    nombre: 'Programación Web', descripcion: 'Node.js y React', maestro_id: m1 
  }).returning('id');

  const [materiaDB] = await knex('materias').insert({ 
    nombre: 'Bases de Datos', descripcion: 'SQL Avanzado', maestro_id: m1 
  }).returning('id');

  const [materiaMat] = await knex('materias').insert({ 
    nombre: 'Matemáticas', descripcion: 'Cálculo Integral', maestro_id: m2 
  }).returning('id');

  const matWeb = materiaWeb.id || materiaWeb;
  const matDB = materiaDB.id || materiaDB;
  const matMat = materiaMat.id || materiaMat;

  // 3. Inscripciones
  await knex('inscripciones').insert([
    { alumno_id: a1, materia_id: matWeb },
    { alumno_id: a1, materia_id: matDB },
    { alumno_id: a2, materia_id: matWeb },
    { alumno_id: a3, materia_id: matDB },
    { alumno_id: a4, materia_id: matMat }
  ]);

  // 4. Calificaciones iniciales (campos mínimos requeridos)
  await knex('calificaciones').insert([
    { alumno_id: a1, materia_id: matWeb, calificacion: 9.5, periodo: 'Parcial 1', observaciones: 'Excelente desempeño' },
    { alumno_id: a1, materia_id: matDB, calificacion: 8.0, periodo: 'Parcial 1', observaciones: 'Buen trabajo' },
    { alumno_id: a2, materia_id: matWeb, calificacion: 6.5, periodo: 'Parcial 1', observaciones: 'Requiere mejorar' },
    { alumno_id: a3, materia_id: matDB, calificacion: 10.0, periodo: 'Parcial 1', observaciones: 'Perfecto' }
  ]);
};