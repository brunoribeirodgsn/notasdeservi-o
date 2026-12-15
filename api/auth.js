const { crypto, token, isAuthed } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(isAuthed(req) ? 200 : 401).end();
  if (req.method === 'POST') {
    const a = Buffer.from(String((req.body || {}).senha || ''));
    const b = Buffer.from(process.env.APP_PASSWORD || '');
    if (!b.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      await new Promise((r) => setTimeout(r, 1000));
      return res.status(401).end();
    }
    res.setHeader('Set-Cookie', `s=${token()}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=2592000`);
    return res.status(200).end();
  }
  res.status(405).end();
};
