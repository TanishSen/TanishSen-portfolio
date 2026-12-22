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

## Spotify card (optional)

The "Currently Playing" card reads from Spotify through `app/api/now-playing`. Copy `.env.example` to
`.env.local` and fill in a client id, a client secret and a refresh token with the
`user-read-currently-playing` scope. Without them the card simply shows that nothing is playing.

## Credits

The layout started from [adityahimaone](https://github.com/adityahimaone)'s music-themed portfolio.
