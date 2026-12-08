// Vercel Serverless Function — keeps the API key on the server, never in the browser.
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

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Coach IA no configurado. Se usará el coach local.' });
  }

  const body = req.body || {};
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 4000) : '';
  if (!question) return res.status(400).json({ error: 'La pregunta está vacía.' });

  const context = body.context && typeof body.context === 'object' ? body.context : {};
  // Limit context size and remove accidental oversized payloads.
  const safeContext = JSON.stringify(context).slice(0, 18000);
  const instructions = `Eres Coach EMERITO, un entrenador digital en español especializado en entrenamiento de fuerza, hipertrofia, pérdida de grasa conservando músculo, resistencia, técnica, recuperación y planificación. Responde con claridad, de forma práctica y personalizada usando SOLO los registros incluidos en el contexto; distingue hechos, estimaciones y datos que faltan. Para progresión usa sobrecarga gradual y RIR: no recomiendes subir peso solo por completar una serie; valora el rango de repeticiones, RIR, historial, calentamiento y recuperación. Si faltan datos, pregunta por ellos o aconseja mantener. Para dolor agudo, lesión, síntomas o sospecha de enfermedad, no diagnostiques; indica detener el movimiento y solicitar valoración sanitaria cuando proceda. No prometas resultados, no inventes calorías ni datos, no propongas dietas extremas ni entrenamiento peligroso. Prioriza pasos concretos y breves. El usuario suele entrenar 3-4 días, entre semana de 21:00 a 22:30 y fines de semana por la tarde. Contexto actualizado de su app: ${safeContext}`;

  try {
    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        instructions,
        input: question,
        store: false,
        max_output_tokens: 700
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('OpenAI API error', upstream.status, data?.error?.message || 'Unknown error');
      return res.status(502).json({ error: 'El servicio de IA no está disponible ahora.' });
    }

    let reply = typeof data.output_text === 'string' ? data.output_text : '';
    if (!reply && Array.isArray(data.output)) {
      reply = data.output
        .flatMap(item => Array.isArray(item.content) ? item.content : [])
        .filter(item => item.type === 'output_text' && typeof item.text === 'string')
        .map(item => item.text)
        .join('\n');
    }
    if (!reply.trim()) return res.status(502).json({ error: 'La IA no devolvió texto.' });
    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error('Coach server error', error);
    return res.status(500).json({ error: 'No se pudo completar la consulta.' });
  }
}
