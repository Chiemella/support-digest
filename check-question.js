// Accepts one question. Anything without text is refused, and the key stops the same question being saved twice.
const b = $input.first().json.body || {};
const clean = (v, max) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, max);
const text = clean(b.text, 1000), source = clean(b.source, 30) || 'website', person = clean(b.from, 60) || 'Someone', id = clean(b.id, 100);
if (!text) return [{ json: { ok: false, error: 'Send a "text" field with the question.' } }];
return [{ json: { ok: true, key: `${source}:${id || person + ':' + text.toLowerCase()}`, source, person, text } }];
