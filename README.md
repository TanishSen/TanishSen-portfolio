# tanishsen.com

My portfolio: who I am, where I've worked and the projects I'm proud of.

**Live:** https://www.tanishsen.com

![The projects section](docs/projects.jpg)

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and Motion. Hosted on Vercel.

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
| `npm run build` | Production build |

CI runs all three on every pull request.

## Update the content

Jobs, projects, skills and achievements all live in [`lib/content.ts`](lib/content.ts), newest or
strongest first. Links and the email address are in [`lib/constants.ts`](lib/constants.ts). Project
pictures go in `public/projects` at 1200x750.

## Orrery and its top players

[Orrery](https://github.com/TanishSen/orrery) is a small game served at `/orrery`. The version is pinned in
`package.json` and copied into `public/orrery` before each build.

Its scoreboard is `app/api/orrery/scores`. The game sends the moments the player let go, and the server flies
the same game again to work out the score. Best scores are kept in an [Upstash Redis](https://upstash.com)
database: connect one to the project in Vercel, under Storage, and redeploy. Until then the game keeps scores
on each player's device.

`npm test` checks all this against a Redis on port 6379, or on `REDIS_PORT`.

To take a name off the board for good, run these in the database's console, with the name in small letters:

```
HSET orrery:owners "the name" removed
ZREM orrery:scores "the name"
HDEL orrery:players "the name"
```

## Spotify card (optional)

The "Currently Playing" card reads from Spotify through `app/api/now-playing`. Copy `.env.example` to
`.env.local` and fill in a client id, a client secret and a refresh token with the
`user-read-currently-playing` scope. Without them the card simply shows that nothing is playing.

## Credits

The layout started from [adityahimaone](https://github.com/adityahimaone)'s music-themed portfolio.
