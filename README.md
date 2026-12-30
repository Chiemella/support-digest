# Support Digest

An n8n workflow that collects customer questions and sends one Telegram summary every 6 hours, with repeated questions grouped together.

![The workflow in n8n](images/workflow.png)

**[Watch the 50-second demo](support-digest-demo.mp4)** (captions, no sound, test data)

## Example
Sent to Telegram from made-up test questions, with the topics chosen by the AI:

> **Support digest: 6 questions**
>
> **Order Delivery** (2)
> - Where is my order? It was due on Monday. *Ada, website*
> - My parcel still has not arrived *Chidi, website*
>
> **Password Issues** (2)
> - How do I change my password? *Ben, telegram*
> - I forgot my login password, please help *Efe, website*
>
> and two more topics

## What it does
- Takes questions from any website, bot or app that can send a web request.
- Never saves the same question twice.
- Shows customers' own words. The AI only picks the topics.
- Still lists a question the AI forgot, and still sends the digest if the AI is down.
- Marks questions as done only after Telegram accepts the message.
- Sends the AI the questions only. Names stay in n8n.

## How it works
1. **Question received** takes the question, if the sender has the right key.
2. **Save once** puts it in an n8n table.
3. **Every 6 hours**, up to 50 new questions are numbered and sent to a model on Groq's free plan.
4. **Build digest** checks the AI's groups and writes the message.
5. **Send to Telegram** sends it, then **Mark as done** updates the table.

## Set up
You need n8n (built on 2.50.21), a Telegram bot and a free Groq key.

1. In n8n, import `workflow.json`.
2. In **Question received**, add a Header Auth credential: a header name such as `X-Key`, and a long random value.
3. In **Ask AI**, add your Groq key. In **Send to Telegram**, add your bot token.
4. In **Settings**, fill in `chatId`.
5. Switch the workflow on, then send a test question:

```bash
curl -X POST http://localhost:5678/webhook/support-question -H 'X-Key: YOUR-VALUE' -H 'Content-Type: application/json' -d '{"from":"Ada","source":"website","id":"1","text":"Where is my order?"}'
```

Only `text` is required. Send an `id` if you have one, so the same person can ask the same thing again later.

## Tests
`node test.mjs` checks the rules. It needs no internet and no accounts. To change a rule, edit the `.js` file, run the tests, then run `node build.mjs`.

It was also run in n8n with stand-in services to check duplicates, a wrong key, and Telegram and the AI being down.

## Known limits
- The AI can put a question under the wrong topic.
- Questions are sent to Groq, so remove private details first if you handle them.
