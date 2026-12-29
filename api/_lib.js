const crypto = require('crypto');
const { neon } = require('@neondatabase/serverless');

const token = () =>
  crypto
    .createHmac('sha256', process.env.SESSION_SECRET || '')
    .update(process.env.APP_PASSWORD || '')
    .digest('hex');

const isAuthed = (req) => {
  const m = (req.headers.cookie || '').match(/(?:^|; )s=([a-f0-9]{64})/);
  if (!m || !process.env.APP_PASSWORD || !process.env.SESSION_SECRET) return false;
  return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(token()));
};

let _sql = null;
let _ready = false;

function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL não configurada');
    _sql = neon(url);
  }
  return _sql;
}

async function ensureTable() {
  if (_ready) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS notas_db (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  _ready = true;
}

async function getDb() {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`SELECT data FROM notas_db WHERE id = 'main' LIMIT 1`;
  return rows[0] ? rows[0].data : null;
}

async function setDb(data) {
  await ensureTable();
  const sql = getSql();
  const payload = JSON.stringify(data);
  await sql`
    INSERT INTO notas_db (id, data, updated_at)
    VALUES ('main', ${payload}::jsonb, NOW())
    ON CONFLICT (id)
    DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
  `;
}

module.exports = { crypto, token, isAuthed, getDb, setDb };
