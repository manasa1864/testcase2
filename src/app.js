const express = require('express');
const { Pool } = require('pg');
const app = express();
app.use(express.json());

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null;

app.get('/health', async (_req, res) => {
  const db = pool
    ? await pool.query('SELECT 1').then(() => 'ok').catch(() => 'error')
    : 'no-db';
  res.json({ ok: true, db, version: process.env.APP_VERSION || '2.0.0' });
});

app.get('/products', async (_req, res) => {
  if (!pool) return res.json({ products: [] });
  const { rows } = await pool.query('SELECT id, name, price, stock FROM products ORDER BY id');
  res.json({ products: rows });
});

app.post('/products', async (req, res) => {
  const { name, price, stock = 0 } = req.body;
  if (!name || price == null) return res.status(400).json({ error: 'name and price required' });
  if (!pool) return res.status(503).json({ error: 'db unavailable' });
  const { rows } = await pool.query(
    'INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *',
    [name, price, stock]
  );
  res.status(201).json(rows[0]);
});

app.get('/products/:id', async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'db unavailable' });
  const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'not found' });
  res.json(rows[0]);
});

if (require.main === module) app.listen(3000, () => console.log('running on :3000'));
module.exports = app;
