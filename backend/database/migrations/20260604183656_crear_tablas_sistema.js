/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    .createTable('usuarios', (table) => {
      table.increments('id').primary();
      table.string('nombre').notNullable();
      table.string('email').unique().notNullable();
      table.string('password_hash').notNullable();
      table.enum('rol', ['maestro', 'alumno']).notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('materias', (table) => {
      table.increments('id').primary();
      table.string('nombre').notNullable();
      table.string('descripcion');
      table.integer('maestro_id').unsigned().references('id').inTable('usuarios').onDelete('CASCADE');
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('inscripciones', (table) => {
      table.increments('id').primary();
      table.integer('alumno_id').unsigned().references('id').inTable('usuarios').onDelete('CASCADE');
      table.integer('materia_id').unsigned().references('id').inTable('materias').onDelete('CASCADE');
    })
    .createTable('calificaciones', (table) => {
      table.increments('id').primary();
      table.integer('alumno_id').unsigned().references('id').inTable('usuarios').onDelete('CASCADE');
      table.integer('materia_id').unsigned().references('id').inTable('materias').onDelete('CASCADE');
      table.decimal('calificacion', 4, 2).notNullable();
      table.string('periodo').defaultTo('Final');
      table.string('observaciones');
      table.timestamp('fecha_registro').defaultTo(knex.fn.now());
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('calificaciones')
    .dropTableIfExists('inscripciones')
    .dropTableIfExists('materias')
    .dropTableIfExists('usuarios');
};
