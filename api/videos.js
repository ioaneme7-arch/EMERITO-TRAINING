// Search real, embeddable exercise demonstrations. Keep the YouTube API key server-side.
const cache = new Map();

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    return res.status(503).json({
      error: 'Vídeos online no configurados. Añade YOUTUBE_API_KEY en las variables de entorno de Vercel.'
    });
  }

  const raw = typeof req.query?.q === 'string' ? req.query.q : '';
  const query = raw.trim().slice(0, 120);

  if (!query) {
    return res.status(400).json({ error: 'Falta el nombre del ejercicio.' });
  }

  const cacheKey = query.toLowerCase();
  const cached = cache.get(cacheKey);

  if (cached && cached.until > Date.now()) {
    return res.status(200).json({ videos: cached.videos, cached: true });
  }

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      videoEmbeddable: 'true',
      videoSyndicated: 'true',
      safeSearch: 'strict',
      relevanceLanguage: 'es',
      regionCode: 'ES',
      maxResults: '5',
      q: `${query} técnica correcta ejercicio gimnasio`,
      key
    });

    const upstream = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params}`
    );

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error('YouTube API error', upstream.status);
      return res.status(502).json({
        error: 'No se pudieron consultar vídeos ahora.'
      });
    }

    const videos = (data.items || [])
      .filter(x => x.id?.videoId)
      .map(x => ({
        id: x.id.videoId,
        title: x.snippet?.title || 'Demostración',
        channel: x.snippet?.channelTitle || 'Canal de YouTube',
        thumbnail:
          x.snippet?.thumbnails?.medium?.url ||
          x.snippet?.thumbnails?.default?.url ||
          '',
        publishedAt: x.snippet?.publishedAt || ''
      }));

    cache.set(cacheKey, {
      videos,
      until: Date.now() + 6 * 60 * 60 * 1000
    });

    return res.status(200).json({ videos, cached: false });

  } catch (error) {
    console.error('Video search error', error);
    return res.status(500).json({
      error: 'No se pudo completar la búsqueda de vídeos.'
    });
  }
};
