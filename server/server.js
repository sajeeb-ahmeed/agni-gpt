const express = require('express');
const app = express();
app.use(express.json({ limit: '1mb' }));

// CORS: allow the AGNI GPT site (and localhost for testing).
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://sajib.bro.al,https://sajeeb-ahmeed.github.io').split(',');
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'agni-proxy' }));

// POST /api/chat { model, messages: [{role, content}], system? }
// Forwards to the Hermes gateway. The Hermes API key lives ONLY in this
// server's environment (HERMES_API_KEY) — never in the browser or repo.
app.post('/api/chat', async (req, res) => {
  const { model, messages, system } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required' });
  }
  const gateway = process.env.HERMES_API_URL || 'https://hermesagent.harrington.com.co';
  const key = process.env.HERMES_API_KEY;
  if (!key) return res.status(500).json({ error: 'Server API key is not configured' });

  const payload = {
    model: model || 'gemini-3.5-flash-lite',
    messages: system ? [{ role: 'system', content: system }, ...messages] : messages,
  };
  try {
    const r = await fetch(`${gateway}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(payload),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(r.status).json({ error: data.error?.message || `Hermes returned ${r.status}` });
    const reply = data.choices?.[0]?.message?.content || '';
    res.json({ reply });
  } catch (e) {
    res.status(502).json({ error: 'Could not reach Hermes gateway' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`agni-proxy listening on ${PORT}`));
