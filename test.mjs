// Checks the rules without n8n or the internet. Run: node test.mjs
import { readFileSync } from 'node:fs'; import assert from 'node:assert/strict'; import test from 'node:test';
const run = (file, input, nodes = {}) => new Function('$', '$input', 'URL', readFileSync(new URL(file, import.meta.url), 'utf8'))(n => ({ first: () => ({ json: nodes[n] }) }), { first: () => ({ json: input[0] }), all: () => input.map(json => ({ json })) });
const check = body => run('check-question.js', [{ body }])[0].json;
const rows = ['Where is my order?', 'My parcel is late', 'How do I reset my password?'].map((text, i) => ({ id: i + 1, person: 'P' + i, source: 'website', text }));
const digest = (content, r = rows) => run('build-digest.js', [{ choices: [{ message: { content } }] }], { 'Number the questions': { rows: r } })[0].json;
const groups = g => digest(JSON.stringify({ groups: g }));

test('a question is cleaned and gets a key', () => { const q = check({ text: '  Where\n is it? ', from: 'Ada', source: 'telegram', id: 7 }); assert.deepEqual(q, { ok: true, key: 'telegram:7', source: 'telegram', person: 'Ada', text: 'Where is it?' }); });
test('the same question gets the same key', () => assert.equal(check({ text: 'Hello there', from: 'Ada' }).key, check({ text: 'hello  there', from: 'Ada' }).key));
test('empty or odd input is refused', () => { for (const b of [undefined, {}, { text: ' ' }, { text: { a: 1 } }, 'hi']) assert.equal(check(b).ok, false); });
test('no new questions means no message', () => assert.deepEqual(run('prepare.js', [{}]), []));
test('names are not sent to the AI', () => assert.equal(run('prepare.js', rows)[0].json.list, '1. Where is my order?\n2. My parcel is late\n3. How do I reset my password?'));
test('groups show the biggest topic first, in the customers\' words', () => { const d = groups([{ title: 'Password reset', questions: [3] }, { title: 'Late delivery', questions: [1, 2] }]); assert.match(d.message, /3 questions<\/b>\n\n<b>Late delivery<\/b> \(2\)\n• Where is my order\?.*\n• My parcel is late.*\n\n<b>Password reset<\/b> \(1\)/); assert.deepEqual(d.ids, [1, 2, 3]); });
test('a question the AI forgot is still listed', () => assert.match(groups([{ title: 'Late delivery', questions: [1] }]).message, /Other questions<\/b> \(2\)/));
test('repeated and made-up numbers are ignored', () => { const d = groups([{ title: 'Late delivery', questions: [1, 1, 2, 9, '3', -1] }, { title: 'Again', questions: [2] }]); assert.match(d.message, /Late delivery<\/b> \(2\)/); assert.doesNotMatch(d.message, /Again/); assert.match(d.message, /Other questions<\/b> \(1\)/); });
test('broken AI answers still give a full digest', () => { for (const c of ['sorry', '{}', '{"groups":5}', null, '{"groups":[null]}']) { const d = digest(c); assert.equal(d.aiUsed, false); assert.match(d.message, /Not grouped \(AI unavailable\)<\/b> \(3\)/); } });
test('a link in a topic title is dropped', () => assert.doesNotMatch(groups([{ title: 'Win at https://bad.example', questions: [1, 2, 3] }]).message, /bad\.example/));
test('symbols cannot break the message', () => assert.match(digest('{}', [{ id: 1, person: '<b>', source: 'x', text: 'a < b & c' }]).message, /a &lt; b &amp; c <i>&lt;b&gt;/));
test('a very long digest fits in one Telegram message', () => { const many = Array.from({ length: 50 }, (_, i) => ({ id: i + 1, person: 'Someone', source: 'website', text: '&'.repeat(900) })); const d = digest(JSON.stringify({ groups: many.map((_, i) => ({ title: 'Topic ' + i, questions: [i + 1] })) }), many); assert.ok(d.message.length <= 4096); assert.match(d.message, /more in the table/); });
