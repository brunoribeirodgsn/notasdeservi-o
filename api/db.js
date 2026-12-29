const { isAuthed, getDb, setDb } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAuthed(req)) return res.status(401).end();
  try {
    if (req.method === 'GET') {
      return res.status(200).json(await getDb());
    }
    if (req.method === 'PUT') {
      if (!req.body || !Array.isArray(req.body.notas)) return res.status(400).end();
      await setDb(req.body);
      return res.status(200).json({ ok: true });
    }
    res.status(405).end();
  } catch (e) {
    console.error('db error:', e);
    res.status(500).json({ erro: 'banco indisponível' });
  }
};
