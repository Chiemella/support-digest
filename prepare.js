// Numbers the new questions for the AI. Names are left out: the AI only needs the words.
const rows = $input.all().map(i => i.json).filter(r => r.id && r.text);
if (!rows.length) return []; // nothing new, so no message
return [{ json: { rows: rows.map(({ id, person, source, text }) => ({ id, person, source, text })), list: rows.map((r, i) => `${i + 1}. ${r.text}`).join('\n') } }];
