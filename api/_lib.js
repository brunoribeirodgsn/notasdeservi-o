const crypto = require('crypto');
const token = () => crypto.createHmac('sha256', process.env.SESSION_SECRET || '').update(process.env.APP_PASSWORD || '').digest('hex');
const isAuthed = (req) => {
  const m = (req.headers.cookie || '').match(/(?:^|; )s=([a-f0-9]{64})/);
  if (!m || !process.env.APP_PASSWORD || !process.env.SESSION_SECRET) return false;
  return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(token()));
};
// Supabase (acesso só pelo servidor, com a chave service_role das variáveis da Vercel)
const SB = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const H = () => ({ apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' });
const getDb = async () => {
  const r = await fetch(`${SB}/rest/v1/notas_db?id=eq.main&select=data`, { headers: H() });
  if (!r.ok) throw new Error('get');
  const rows = await r.json();
  return rows[0] ? rows[0].data : null;
};
const setDb = async (data) => {
  const r = await fetch(`${SB}/rest/v1/notas_db?on_conflict=id`, {
    method: 'POST',
    headers: { ...H(), Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: 'main', data, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error('set');
};
module.exports = { crypto, token, isAuthed, getDb, setDb };
