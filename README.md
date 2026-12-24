# tanishsen.com

My portfolio: who I am, where I've worked, and the AI agents and apps I build.

**Live:** https://www.tanishsen.com

![The projects section](docs/projects.jpg)

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion and GSAP. The studio uses React Flow and the
voice orb can use the AI SDK. Hosted on Vercel.

## What is on it

- **Home**: the landing page.
- **`/work`**: a page for every project, with a graph you can play. It shows one request moving through the system,
  then the problem, how it works and what was hard.
- **`/studio`**: an editor for agent graphs. Start from one of my projects or from an empty canvas, change it, run a
  pretend request and copy the LangGraph code. Nothing you make is sent to a server.
- **The orb** in the bottom right corner: ask it about my work by typing or by voice, and it answers out loud.
- **`/orrery`**: my one-tap browser game.

## Run it

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm test` | Vitest, then the live play tests, which need a Redis |
| `npm run build` | Production build |

CI runs lint, typecheck, tests and build on every pull request and on every push to `main` and `dev`.

## Update the content

| What | Where |
|---|---|
| Jobs, skills, achievements, how I work and which projects are the sleeves on the home page | [`lib/content.ts`](lib/content.ts) |
| Project pages and their graphs | [`lib/work/agent-projects.ts`](lib/work/agent-projects.ts) and [`lib/work/other-projects.ts`](lib/work/other-projects.ts) |
| What the orb knows | [`lib/orb/notes`](lib/orb/notes) |
| Links and the email address | [`lib/constants.ts`](lib/constants.ts) |
| Project pictures, 1200x750 | `public/projects` |

A new entry in `lib/work` gets its page, its share image and its line in the sitemap by itself. Change its `updated`
date when you change its words.

[`DESIGN.md`](DESIGN.md) has the colours, type and motion the site uses.

## Search and addresses

[`docs/search.md`](docs/search.md) is what to do so that people who search for my name find this site.
[`docs/domains.md`](docs/domains.md) is how `backpac.tanishsen.com` and the other project addresses work.

## The orb (optional model)

Without any keys the orb answers from my notes. To let a model try the questions my notes do not answer, set `ORB_MODEL`
to a `provider/model` name and `AI_GATEWAY_API_KEY` to a Vercel AI Gateway key. The model searches the same notes, and a
reply that names none of them is dropped. Set a spending limit on the key.

## Orrery and live play

[Orrery](https://github.com/TanishSen/orrery) is a small game served at `/orrery`. The version is pinned in
`package.json` and copied into `public/orrery` before each build.

Players see each other and today's best scores as they happen. Browsers connect by WebSocket to
`app/api/orrery/live`, which runs the game's own server in a Vercel function. Players and scores are kept in an
[Upstash Redis](https://upstash.com) database: connect one to the project in Vercel, under Storage, in the same region
as the functions, and redeploy. That sets `REDIS_URL` or `KV_URL`. Until then the game says it is offline and keeps
scores on each player's device.

- WebSockets need Fluid compute, which `vercel.json` turns on. A function runs for five minutes at most, so browsers
  move to a new connection just before that, in the middle of a game if need be.
- A connection counts towards the plan's memory hours for as long as it is open, even a quiet one. Browsers hang up
  when the tab is hidden for 30 seconds or nobody touches it for ten minutes.
- `next dev` can't open WebSockets. To work on live play, run `npm start` in the game's own repository.

`npm run test:orrery` plays through the real function against a Redis on port 6379, or on `REDIS_PORT`.

To take a name off the boards for good, so that nobody can use it again:

```
REDIS_URL=... node node_modules/orrery/server/remove.js "the name"
```

## Spotify card (optional)

The "Currently Playing" card reads from Spotify through `app/api/now-playing`. Copy `.env.example` to
`.env.local` and fill in a client id, a client secret and a refresh token with the
`user-read-currently-playing` scope. Without them the card simply shows that nothing is playing.

## Credits

The layout started from [adityahimaone](https://github.com/adityahimaone)'s music-themed portfolio.
