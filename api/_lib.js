const crypto = require('crypto');
const token = () => crypto.createHmac('sha256', process.env.SESSION_SECRET || '').update(process.env.APP_PASSWORD || '').digest('hex');
const isAuthed = (req) => {
  const m = (req.headers.cookie || '').match(/(?:^|; )s=([a-f0-9]{64})/);
  if (!m || !process.env.APP_PASSWORD || !process.env.SESSION_SECRET) return false;
  return crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(token()));
};
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = async (cmd) => {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOK }, body: JSON.stringify(cmd) });
  return (await r.json()).result;
};
module.exports = { crypto, token, isAuthed, redis };
