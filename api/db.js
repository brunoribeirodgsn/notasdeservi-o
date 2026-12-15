const { isAuthed, redis } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAuthed(req)) return res.status(401).end();
  try {
    if (req.method === 'GET') {
      const v = await redis(['GET', 'notas-db']);
      return res.status(200).json(v ? JSON.parse(v) : null);
    }
    if (req.method === 'PUT') {
      if (!req.body || !Array.isArray(req.body.notas)) return res.status(400).end();
      await redis(['SET', 'notas-db', JSON.stringify(req.body)]);
      return res.status(200).json({ ok: true });
    }
    res.status(405).end();
  } catch (e) { res.status(500).json({ erro: 'banco indisponível' }); }
};
