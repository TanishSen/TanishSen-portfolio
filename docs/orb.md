# The orb

The orb in the corner answers questions about me, out loud or as text. By default it runs in the browser
with no model and no key: it picks the best of its written notes, or says that the answer isn't in them.

| Part | File |
|---|---|
| What it knows | `lib/orb/notes/*.ts` |
| How a question finds its note | `lib/orb/notes/words.ts` and `match.ts` |
| Greetings, refusals, follow-up questions | `lib/orb/answer.ts` |
| Notes first, then the server | `lib/orb/ask.ts` |
| The conversation, by voice or typed | `lib/orb/session.ts` |
| The recorded voice | `app/api/voice` and `lib/orb/line-speaker.ts` |
| The optional agent | `app/api/ask` |

## Change what it says

Edit a note. Each one has a question, other ways to ask it, an answer to be read out loud (three sentences and
60 words at most, no links or symbols), the page it comes from and two notes that lead on. When a real question
finds the wrong note, add it to the table in `lib/orb/answer.test.ts` and then to that note's `asks`.
`npm test` checks that every note, follow-up and link works.

A question asked by voice starts a talk: after each spoken answer the orb listens again. The talk ends when the
visitor says nothing, says goodbye, types, or presses the orb, and after two questions in a row it has no answer to.

## Turn on the recorded voice

Set `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`, then deploy again. `ELEVENLABS_MODEL` is optional and is
`eleven_v3` when it is not set. `ELEVENLABS_SPEED`, `_STABILITY`, `_SIMILARITY_BOOST` and `_STYLE` tune the voice,
and it keeps its own setting for each one that is empty. Without the first two, `GET /api/voice` answers `{"line": null}` and the orb speaks
with the browser's own voice, as it also does for a line that fails or takes longer than eight seconds.

- Keep both values out of git. In Vercel, add them as sensitive variables. Only the server reads them, and the
  route never sends or logs them.
- Use a key of its own for this site, allowed to do text to speech and nothing else, with a credit limit.
- The route reads out the written lines in `lib/orb/lines.ts` and answers of the agent that carry a pass. It refuses
  any other text, so nobody can use it to make speech on your bill.
- Each line is recorded the first time somebody hears it and then kept in Next's data cache, also after a new
  deployment. A new text, voice, model or tuning makes a new recording. All lines together are about 12,000 characters.

The recording comes with the time of every word, which is what the mouth and the caption follow.

## Turn on the agent

Set `ORB_MODEL` (a `provider/model` name) and `AI_GATEWAY_API_KEY`, then deploy again. A small, fast model that
can call tools is enough. Without both, `POST /api/ask` answers `{"answer": null}` and the browser stops asking.

The agent only gets questions the notes could not answer. It searches the notes with one tool, takes three steps
at most and has to name the notes it used. A reply that names none of the notes it was shown, is too long or
holds a link is dropped, and the visitor hears that it isn't in the notes. This ties each reply to a real note.
It does not prove that every word is right, so try a new model with real questions before you keep it.

Questions go to the gateway and the model's provider. This site does not store or log them. The route checks the origin
and the size of each request and limits how often one visitor can ask. Always set a spending limit on the gateway key.
Before you turn the agent on, add a line to the small print in `components/orb/panel.tsx` that says where questions go.
