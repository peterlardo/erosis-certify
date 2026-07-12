import fs from 'fs'
import path from 'path'
import pool from './db.js'

async function migrate() {
  const migrationsDir = path.join(import.meta.dirname, '..', 'migrations')
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort()

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8')
    try {
      await pool.query(sql)
      console.log(`✓ Migration: ${file}`)
    } catch (err) {
      console.error(`✗ Migration failed: ${file}`, err)
      process.exit(1)
    }
  }

  console.log('All migrations completed.')
  await pool.end()
}

migrate()
