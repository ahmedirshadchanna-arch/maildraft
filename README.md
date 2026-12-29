# MailDraft

**Polite reply drafts from your bullet points. Never sends anything.**

Writing a courteous reply takes longer than deciding what to say. MailDraft helps office staff, teachers, students and anyone else turn a few points into a draft they can edit and copy.

## Features

- Makes a draft from a template with no AI model: greeting, your points, closing and signature, in a warm, neutral or formal tone
- Optional smoother wording from a language model on your own computer
- Warns when a model's draft adds or drops numbers, days, months, links or email addresses
- You edit the draft and copy it. The page has no way to send it.

## Offline and private

Everything runs in your browser. Nothing is uploaded or saved. The page's Content Security Policy allows it to contact only `127.0.0.1:11434` (Ollama on your computer).

## Use it

Open `index.html`, write one point per line and press **Make draft**. **Try an example** shows fictional data.

## Optional local AI model

1. Install [Ollama](https://ollama.com) and pull a small text model, for example `ollama pull llama3.2` (needs internet once; check the model's licence in the Ollama library).
2. To keep everything on your computer, set the environment variable `OLLAMA_NO_CLOUD=1` and restart Ollama.
3. Serve this folder, then open <http://127.0.0.1:8000>:

```
python -m http.server 8000 --bind 127.0.0.1
```

4. Open the local AI section, press **Find my models**, then **Write with model**.

If you open the page another way, you may need to set `OLLAMA_ORIGINS`; see the [Ollama FAQ](https://docs.ollama.com/faq).

## How it works

`draft.js` holds the templates and checks, `ai.js` talks to Ollama, `app.js` connects them to the page. The model writes only the body; the greeting and signature are added by the page. The message you are replying to is given to the model as quoted data, but a model can still be influenced by it, so read every draft.

## Limits

- The template draft does not rewrite your points. Write them as sentences.
- The template always thanks the reader for their message. Delete that line if you are writing first.
- The warnings check only exact details. They cannot detect a changed meaning, such as a lost "not", a new promise, a name or a number written in words.
- A model is shown only the first 6000 characters of a long message.
- The quality of model drafts has not been measured. English templates only.

## Run the tests

Needs [Node.js](https://nodejs.org) 20 or newer.

```
node --test
```

## Ideas for contributions

- Templates in other languages
- Save your own greetings and sign-offs
- A shorter or longer setting

## License

[MIT](LICENSE)
