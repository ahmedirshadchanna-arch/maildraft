'use strict';

const $ = (id) => document.getElementById(id);

let version = 0; // changes when the inputs change, so late model answers are ignored

const options = () => ({ tone: $('tone').value, to: $('to').value, from: $('from').value });

function show(draft, warnings) {
  $('draft').value = draft;
  $('warnings').replaceChildren(...warnings.map((text) => {
    const li = document.createElement('li');
    li.textContent = text; // never innerHTML: pasted and model text stays text
    return li;
  }));
  $('result').hidden = false;
}

function readPoints() {
  const points = MailDraft.parsePoints($('points').value);
  if (!points.length) $('status').textContent = 'Add at least one point.';
  else if ($('points').value.length > MailDraft.MAX_POINTS) $('status').textContent = `Please shorten your points to under ${MailDraft.MAX_POINTS} characters.`;
  else return points;
  return null;
}

function write() {
  version += 1;
  const points = readPoints();
  if (!points) return;
  show(MailDraft.templateDraft(points, options()), []);
  $('status').textContent = 'Draft made from a template. Your points are used as you wrote them.';
}

$('write').addEventListener('click', write);
$('example').addEventListener('click', () => {
  $('received').value = 'Dear Sam,\nCould you send the Year 9 field trip forms? The bus company also needs final numbers.\nThanks, Priya (made-up example)';
  $('points').value = '- I will send the forms on Friday\n- 28 students are going\n- I still need 2 adult helpers, can you suggest anyone?';
  $('to').value = 'Priya';
  $('from').value = 'Sam';
  write();
});

for (const id of ['points', 'received', 'to', 'from', 'tone']) {
  $(id).addEventListener('input', () => {
    version += 1;
    if (!$('result').hidden) $('status').textContent = 'You changed the input. Make the draft again to include it (your edits below will be replaced).';
  });
}

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('draft').value);
    $('status').textContent = 'Copied. Nothing has been sent.';
  } catch {
    $('draft').select();
    $('status').textContent = 'Could not copy automatically. The text is selected: press Ctrl+C or Command+C.';
  }
});

$('connect').addEventListener('click', async () => {
  $('ai-status').textContent = 'Looking for Ollama…';
  try {
    const models = await LocalAI.listModels();
    $('model').replaceChildren(...models.map((name) => new Option(name, name)));
    $('model').disabled = $('ask').disabled = !models.length;
    $('ai-status').textContent = models.length ? `Found ${models.length} local model(s). Choose a text model.` : 'Ollama is running but has no local model.';
  } catch {
    $('ai-status').textContent = 'Could not reach Ollama. Check that it is running and that this page is allowed to connect (see the README).';
  }
});

$('ask').addEventListener('click', async () => {
  const points = readPoints();
  if (!points) {
    $('ai-status').textContent = $('status').textContent;
    return;
  }
  const asked = ++version;
  const received = $('received').value;
  const chosen = options();
  $('ask').disabled = true;
  $('ai-status').textContent = 'Writing… this can take a while.';
  try {
    const answer = await LocalAI.generate($('model').value, MailDraft.buildPrompt(points, received, chosen.tone), MailDraft.SCHEMA);
    const body = MailDraft.readBody(answer);
    if (asked === version) {
      const warnings = MailDraft.check(body, points, received.slice(0, MailDraft.MAX_RECEIVED));
      if (received.length > MailDraft.MAX_RECEIVED) warnings.push(`The message is long: the model saw only the first ${MailDraft.MAX_RECEIVED} characters.`);
      show(MailDraft.wrap(body, chosen), warnings);
      $('ai-status').textContent = 'Draft ready above. Check that it says what you mean, including every "not".';
    } else {
      $('ai-status').textContent = 'The input changed while the model was writing, so its draft was dropped.';
    }
  } catch (error) {
    $('ai-status').textContent = `The request failed. ${error.message}`;
  }
  $('ask').disabled = false;
});
