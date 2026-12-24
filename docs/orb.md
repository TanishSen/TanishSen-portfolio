# The orb

The orb in the corner answers questions about me, out loud or as text, and opens the pages it talks about. With a key,
Claude thinks about each question and answers from my facts. Without one, or when Claude fails, it runs in the browser: it
picks the best of its written notes, or says that the answer isn't in them.

| Part | File |
|---|---|
| What it knows | `lib/orb/notes/*.ts`, and `lib/profile.ts` for what the pages do not say |
| How a question finds its note | `lib/orb/notes/words.ts` and `match.ts` |
| Greetings, refusals, follow-up questions | `lib/orb/answer.ts` |
| Greetings at once, then Claude, then the notes | `lib/orb/ask.ts` |
| Which page an answer opens | `lib/orb/show.ts` and `components/orb/use-guide.ts` |
| The conversation, by voice or typed | `lib/orb/session.ts` |
| The recorded voice | `app/api/voice` and `lib/orb/line-speaker.ts` |
| Claude | `app/api/ask` |

## Change what it says

Edit a note. Each one has a question, other ways to ask it, an answer to be read out loud (three sentences and
60 words at most, no links or symbols), the page it comes from and two notes that lead on. When a real question
finds the wrong note, add it to the table in `lib/orb/answer.test.ts` and then to that note's `asks`.
`npm test` checks that every note, follow-up and link works.

A question asked by voice starts a talk: after each spoken answer the orb listens again. The talk ends when the
visitor says nothing, says goodbye, types, or presses the orb, and after two questions in a row it has no answer to.

## What it opens

"Show me BackPAC", "how does Groundwork work" or "take me to the skills" opens that page. A question about how a project
works also plays its flow, and the page scrolls along with the step at work until the visitor scrolls. The panel gets
small meanwhile, and the page under it can be used. "Go back" goes back. The orb only opens pages of this site, and it leaves the studio only when asked to,
so nobody loses a graph. Each project note has a `part` that says where on the page its answer is.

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

## Turn on Claude

Set `ANTHROPIC_API_KEY`, then deploy again. `ORB_MODEL` is optional and is `claude-haiku-5-5` when it is not set. Without
the key, `POST /api/ask` answers `{"answer": null}` and the browser stops asking.

- Use a key of its own for this site and set a spending limit on it. Keep it out of git, and in Vercel add it as a
  sensitive variable. Only the server reads it.
- Claude gets every note, `lib/profile.ts` and what the pages say (`app/api/ask/facts.ts`), the page the visitor is on and
  the last questions. The facts are cached, so a question costs a small part of a cent.
- An answer has to name the facts it used. One that names none, has a number that is not in them (in digits or in
  words), or takes longer than eight seconds is dropped, and the notes answer. Small talk may not claim anything about
  me. This ties each reply to a real fact. It does not prove that every word is right, so try a new model with real
  questions before you keep it.
- The route checks the origin and the size of each request and lets one visitor ask 10 times a minute and 60 times an
  hour. This site does not store questions. The small print in the panel says that they may go to Claude.
