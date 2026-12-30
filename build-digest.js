// Turns the AI's groups into one message. The AI only picks topics: every question shown is the customer's own words,
// and a question the AI forgot is still listed.
const { rows } = $('Number the questions').first().json;
let groups = [];
try { groups = JSON.parse($input.first().json.choices[0].message.content).groups; } catch {}
if (!Array.isArray(groups)) groups = [];
const used = new Set(), topics = [];
for (const g of groups) {
  const members = (Array.isArray(g?.questions) ? g.questions : []).filter(n => Number.isInteger(n) && n >= 1 && n <= rows.length && !used.has(n) && used.add(n)).map(n => rows[n - 1]);
  if (!members.length) continue;
  const title = typeof g.title === 'string' ? g.title.replace(/\s+/g, ' ').trim() : '';
  // A title with a link, a handle or too many words is replaced, so a question cannot smuggle an advert into it.
  const good = title.length >= 3 && title.length <= 60 && !/https?:|www\.|@|\.\w{2,}\//i.test(title);
  topics.push({ title: good ? title : 'Other questions', members });
}
const aiUsed = topics.length > 0;
const left = rows.filter((_, i) => !used.has(i + 1));
if (left.length) topics.push({ title: aiUsed ? 'Other questions' : 'Not grouped (AI unavailable)', members: left });
topics.sort((a, b) => b.members.length - a.members.length);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const short = s => s.length > 140 ? s.slice(0, 139) + '…' : s;
const count = n => `${n} question${n === 1 ? '' : 's'}`;
let message = `<b>Support digest: ${count(rows.length)}</b>`, shown = 0;
for (const t of topics) {
  let part = `\n\n<b>${esc(t.title)}</b> (${t.members.length})`;
  for (const m of t.members.slice(0, 3)) part += `\n• ${esc(short(m.text))} <i>${esc(m.person)}, ${esc(m.source)}</i>`;
  if (t.members.length > 3) part += `\n• and ${t.members.length - 3} more like this`;
  if (message.length + part.length > 3800) break; // Telegram's limit is 4,096
  message += part; shown += t.members.length;
}
if (shown < rows.length) message += `\n\n${count(rows.length - shown)} more in the table.`;
return [{ json: { message, aiUsed, ids: rows.map(r => r.id) } }];
