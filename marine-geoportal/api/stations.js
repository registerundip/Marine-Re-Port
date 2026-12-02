export default async function handler(req, res) {
  const url =
    process.env.MARPOT_KV_REST_API_URL ||
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL;

  const token =
    process.env.MARPOT_KV_REST_API_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN;

  const KEY = 'marine_stations';

  if (!url || !token) {
    return res.status(500).json({ error: 'Environment variables Upstash belum terbaca.' });
  }

  const redisCommand = async (commandArray) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commandArray),
    });
    return response.json();
  };

  try {
    if (req.method === 'GET') {
      const data = await redisCommand(['GET', KEY]);
      const stations = data.result ? JSON.parse(data.result) : [];
      return res.status(200).json(stations);
    }

    if (req.method === 'POST') {
      const data = await redisCommand(['GET', KEY]);
      const stations = data.result ? JSON.parse(data.result) : [];
      stations.push(req.body);
      await redisCommand(['SET', KEY, JSON.stringify(stations)]);
      return res.status(201).json({ success: true, data: req.body });
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      const data = await redisCommand(['GET', KEY]);
      const stations = data.result ? JSON.parse(data.result) : [];
      const filtered = stations.filter((s) => String(s._id || s.id) !== String(id));
      await redisCommand(['SET', KEY, JSON.stringify(filtered)]);
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
