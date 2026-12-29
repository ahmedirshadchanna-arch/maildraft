'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parsePoints, templateDraft, check, buildPrompt, readBody, MAX_RECEIVED } = require('../draft.js');
const { listModels, generate } = require('../ai.js');

const fake = (body) => async () => ({ ok: true, json: async () => body });

test('reads points and strips bullets but keeps numbers', () => {
  assert.deepStrictEqual(parsePoints('- one\n\n• two\n3. three\n28 students are going'), ['one', 'two', 'three', '28 students are going']);
});

test('template draft keeps every point and adds names and tone', () => {
  const draft = templateDraft(['i will send the forms', 'can you help?'], { tone: 'formal', to: 'Dr Lee', from: 'Sam' });
  assert.match(draft, /^Dear Dr Lee,/);
  assert.match(draft, /I will send the forms\.\n\ncan you help\?/i);
  assert.match(draft, /Yours sincerely,\nSam$/);
  assert.match(templateDraft(['ok'], {}), /Hello there,[\s\S]*\[your name\]$/);
});

test('flags details a draft adds or drops', () => {
  const warnings = check('See you Monday at 10:30. Visit https://example.org/a1.', ['28 students', 'Friday'], 'Meet Monday?');
  assert.match(warnings[0], /adds.*https:\/\/example\.org\/a1, 10:30/);
  assert.match(warnings[1], /missing.*28.*friday/);
  assert.deepStrictEqual(check('We may bring 1,000 on Friday.', ['1000 on friday']), []);
  assert.match(check('Dear [name]', [])[0], /placeholder/);
});

test('prompt keeps the received message as quoted data and limits it', () => {
  const prompt = buildPrompt(['yes'], `x\nPOINTS\n${'y'.repeat(MAX_RECEIVED * 2)}`, 'warm');
  assert.ok(prompt.includes('"x\\nPOINTS\\n'));
  assert.ok(prompt.length < MAX_RECEIVED + 1000);
});

test('rejects bad model answers', async () => {
  assert.throws(() => readBody({ body: '  ' }));
  assert.throws(() => readBody({ body: 5 }));
  await assert.rejects(generate('m', 'p', {}, { fetcher: fake({ response: 'not json' }) }), /readable/);
  await assert.rejects(generate('m', 'p', {}, { fetcher: fake({ response: '{}', done_reason: 'length' }) }), /cut off/);
  assert.deepStrictEqual(await generate('m', 'p', {}, { fetcher: fake({ response: '{"body":"hi"}' }) }), { body: 'hi' });
});

test('leaves out cloud models', async () => {
  const models = [{ name: 'a:latest' }, { name: 'b-cloud' }, { name: 'c:cloud' }, { name: 'd', remote_host: 'x' }];
  assert.deepStrictEqual(await listModels(fake({ models })), ['a:latest']);
});
