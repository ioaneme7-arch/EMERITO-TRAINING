// Search real, embeddable exercise demonstrations. Keep the YouTube API key server-side.
const cache = new Map();
const rateBuckets = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 30;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE_ITEMS = 250;

function allowed(ip) {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [bucketIp, bucket] of rateBuckets) if (bucket.resetAt <= now) rateBuckets.delete(bucketIp);
  }
  const current = rateBuckets.get(ip);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  current.count += 1;
  return current.count <= RATE_LIMIT;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (!allowed(ip)) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({ error: 'Demasiadas búsquedas seguidas. Espera un minuto.' });
  }

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    return res.status(503).json({ error: 'Vídeos online no configurados. Añade YOUTUBE_API_KEY en Vercel.' });
  }

  const raw = typeof req.query?.q === 'string' ? req.query.q : '';
  const query = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  if (query.length < 2) return res.status(400).json({ error: 'Introduce un ejercicio válido.' });

  const cacheKey = query.toLocaleLowerCase('es');
  const cached = cache.get(cacheKey);
  if (cached && cached.until > Date.now()) return res.status(200).json({ videos: cached.videos, cached: true });

  try {
    const params = new URLSearchParams({
      part: 'snippet', type: 'video', videoEmbeddable: 'true', videoSyndicated: 'true',
      safeSearch: 'strict', relevanceLanguage: 'es', regionCode: 'ES', maxResults: '5',
      q: query + ' técnica correcta ejercicio gimnasio', key
    });
    const upstream = await fetch('https://www.googleapis.com/youtube/v3/search?' + params, {
      signal: AbortSignal.timeout(12000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('YouTube API error', upstream.status);
      return res.status(502).json({ error: 'No se pudieron consultar vídeos ahora.' });
    }

    const videos = (Array.isArray(data.items) ? data.items : [])
      .filter(item => /^[a-zA-Z0-9_-]{11}$/.test(item?.id?.videoId || ''))
      .map(item => ({
        id: item.id.videoId,
        title: String(item.snippet?.title || 'Demostración').slice(0, 180),
        channel: String(item.snippet?.channelTitle || 'Canal de YouTube').slice(0, 100),
        thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '',
        publishedAt: item.snippet?.publishedAt || ''
      }));

    if (cache.size >= MAX_CACHE_ITEMS) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) cache.delete(oldestKey);
    }
    cache.set(cacheKey, { videos, until: Date.now() + CACHE_TTL_MS });
    return res.status(200).json({ videos, cached: false });
  } catch (error) {
    console.error('Video search error', error?.name || 'UnknownError');
    return res.status(502).json({ error: 'No se pudo completar la búsqueda de vídeos.' });
  }
};
