const assert = (cond, msg) => { if (!cond) throw new Error(`FAIL: ${msg}`); };
assert(process.env.DATABASE_URL, 'DATABASE_URL must be set');
const { Pool } = require('pg');
async function run() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query('SELECT 1');
  const { rows } = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
  assert(rows.some(r => r.table_name === 'products'), 'products table exists');
  console.log('Integration tests passed (DB + schema verified)');
  await pool.end();
}
run().catch(err => { console.error(err.message); process.exit(1); });
