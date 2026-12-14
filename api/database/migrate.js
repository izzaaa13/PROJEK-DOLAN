import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const database = process.env.DB_NAME || 'dolan_app';
const identitasDatabase = /^[A-Za-z0-9_]+$/;
const opsiKoneksi = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
};
const namaMigrasi = '001_initial_schema';

async function migrasikan() {
  if (!identitasDatabase.test(database)) {
    throw new Error('DB_NAME hanya boleh berisi huruf, angka, dan garis bawah.');
  }

  const server = await mysql.createConnection(opsiKoneksi);
  let db;

  try {
    await server.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    db = await mysql.createConnection({ ...opsiKoneksi, database, multipleStatements: true });

    const [tabelMigrasi] = await db.query(
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = ? AND table_name = 'schema_migrations'`,
      [database]
    );
    if (tabelMigrasi.length === 0) {
      const [tabelAda] = await db.query(
        'SELECT table_name FROM information_schema.tables WHERE table_schema = ?',
        [database]
      );
      if (tabelAda.length > 0) {
        const daftar = tabelAda.map(({ table_name }) => table_name).join(', ');
        throw new Error(
          `Database ${database} sudah berisi tabel (${daftar}) tetapi belum tercatat dimigrasikan. ` +
          'Pilih DB_NAME baru atau tinjau skema secara manual; tidak ada tabel yang diubah.'
        );
      }

      await db.query(`
        CREATE TABLE schema_migrations (
          version VARCHAR(100) PRIMARY KEY,
          applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);
    }

    const [sudahDijalankan] = await db.query(
      'SELECT version FROM schema_migrations WHERE version = ?',
      [namaMigrasi]
    );
    if (sudahDijalankan.length > 0) {
      console.log(`Migrasi ${namaMigrasi} sudah diterapkan pada database ${database}.`);
      return;
    }

    const skema = await readFile(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8');
    await db.query(skema);

    const [tabelSkema] = await db.query(
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = ? AND table_name <> 'schema_migrations'`,
      [database]
    );
    if (tabelSkema.length !== 12) {
      throw new Error(`Skema tidak lengkap: ditemukan ${tabelSkema.length} dari 12 tabel.`);
    }

    await db.query('INSERT INTO schema_migrations (version) VALUES (?)', [namaMigrasi]);
    console.log(`Migrasi ${namaMigrasi} berhasil diterapkan pada database ${database}.`);
  } finally {
    if (db) await db.end();
    await server.end();
  }
}

migrasikan().catch((err) => {
  console.error('Migrasi gagal:', err.message);
  process.exitCode = 1;
});
