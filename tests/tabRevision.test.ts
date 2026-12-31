import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { crearCargadorComponentes } from './helpers/componentInterface.ts';

test('la revisión cambia por sesión, escritura o conexión y falla de forma conservadora', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  let cuenta: string | null = 'uno';
  const getFirstAsync = async (sql: string) => db.prepare(sql).get();
  let conexion = {getFirstAsync};
  const { cargar } = crearCargadorComponentes(process.cwd(), {
    '../authentication/sessionService': {obtenerSesionActual: async () => ({usuario: cuenta ? {id: cuenta} : null})},
    './connectionQueue': {ejecutarLecturaConConexion: async (accion: (c: typeof conexion) => Promise<unknown>) => accion(conexion)},
  });
  const { leerRevisionPestana } = cargar<typeof import('../src/database/tabRevision.ts')>('src/database/tabRevision.ts');
  db.exec('CREATE TABLE datos (n INTEGER)');
  const antes = await leerRevisionPestana();
  assert.ok(antes);
  db.prepare('SELECT * FROM datos').all();
  assert.equal(await leerRevisionPestana(), antes);
  db.exec('INSERT INTO datos VALUES(1)');
  const escrita = await leerRevisionPestana();
  assert.notEqual(escrita, antes);
  cuenta = 'dos';
  const otra = await leerRevisionPestana();
  assert.notEqual(otra, escrita);
  conexion = {getFirstAsync};
  assert.notEqual(await leerRevisionPestana(), otra);
  conexion = {getFirstAsync: async () => { throw new Error('SQLite no disponible'); }};
  assert.equal(await leerRevisionPestana(), null);
  cuenta = null;
  await assert.rejects(leerRevisionPestana(), /sesión/);
});
