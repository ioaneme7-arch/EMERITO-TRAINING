// Vercel Serverless Function — Gemini API key stays on the server.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const accessToken = process.env.COACH_ACCESS_TOKEN;
  const providedToken = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!accessToken) {
    return res.status(503).json({ error: 'Configura COACH_ACCESS_TOKEN para proteger el endpoint del coach.' });
  }
  if (providedToken !== accessToken) {
    return res.status(401).json({ error: 'Acceso al coach no autorizado.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Falta GEMINI_API_KEY en las variables de Vercel. El coach local sigue disponible.' });
  }

  const body = req.body || {};
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 4000) : '';
  if (!question) return res.status(400).json({ error: 'La pregunta está vacía.' });

  const context = body.context && typeof body.context === 'object' ? body.context : {};
  const safeContext = JSON.stringify(context).slice(0, 18000);
  const instructions = 'Eres Coach EMERITO, un entrenador digital en español especializado en entrenamiento de fuerza, hipertrofia, pérdida de grasa conservando músculo, resistencia, técnica, recuperación y planificación. Responde con claridad, de forma práctica y personalizada usando SOLO los registros incluidos en el contexto; distingue hechos, estimaciones y datos que faltan. Para progresión usa sobrecarga gradual y RIR: no recomiendes subir peso solo por completar una serie; valora el rango de repeticiones, RIR, historial, calentamiento y recuperación. Si faltan datos, pregunta por ellos o aconseja mantener. Para dolor agudo, lesión, síntomas o sospecha de enfermedad, no diagnostiques; indica detener el movimiento y solicitar valoración sanitaria cuando proceda. No prometas resultados, no inventes calorías ni datos, no propongas dietas extremas ni entrenamiento peligroso. Prioriza pasos concretos y breves. El usuario suele entrenar 3-4 días, entre semana de 21:00 a 22:30 y fines de semana por la tarde. Contexto actualizado de su app: ' + safeContext;

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: [{ role: 'user', parts: [{ text: question }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: 700 }
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const providerMessage = data && data.error && data.error.message ? data.error.message : 'Unknown Gemini API error';
      console.error('Gemini API error', upstream.status, providerMessage);
      if (upstream.status === 429) {
        return res.status(429).json({ error: 'Se ha alcanzado temporalmente el límite gratuito de Gemini. Prueba de nuevo más tarde.' });
      }
      if (upstream.status === 401 || upstream.status === 403) {
        return res.status(502).json({ error: 'Gemini no ha aceptado la clave. Comprueba GEMINI_API_KEY y que la clave tenga acceso a Gemini API.' });
      }
      return res.status(502).json({ error: 'Gemini no está disponible ahora. Código ' + upstream.status + '.' });
    }

    const parts = data && data.candidates && data.candidates[0] &&
      data.candidates[0].content && Array.isArray(data.candidates[0].content.parts)
      ? data.candidates[0].content.parts : [];
    const reply = parts
      .filter(part => typeof part.text === 'string')
      .map(part => part.text)
      .join('\n')
      .trim();

    if (!reply) {
      const reason = data && data.candidates && data.candidates[0] && data.candidates[0].finishReason;
      console.error('Gemini returned no text', reason || 'No candidate');
      return res.status(502).json({ error: 'Gemini no ha devuelto una respuesta de texto. Prueba a reformular la pregunta.' });
    }
    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Coach server error', error);
    return res.status(500).json({ error: 'No se pudo completar la consulta.' });
  }
};
