// Shared portal data, stored in Upstash Redis (Vercel Marketplace integration).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'radius-portal:state';

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  if (!r.ok) throw new Error('Storage error ' + r.status);
  return (await r.json()).result;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(501).json({ error: 'Storage not configured' });
  try {
    const raw = await redis(['GET', KEY]);
    const cur = raw ? JSON.parse(raw) : { rev: 0, data: null };
    if (req.method === 'GET') return res.status(200).json(cur);
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || typeof body.data !== 'object') return res.status(400).json({ error: 'Bad request' });
      if (!body.force && cur.data && body.rev !== cur.rev) return res.status(409).json(cur);
      const next = { rev: (cur.rev || 0) + 1, data: body.data, at: new Date().toISOString() };
      await redis(['SET', KEY, JSON.stringify(next)]);
      return res.status(200).json({ rev: next.rev });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
};
