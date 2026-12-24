# Project addresses

Every project has a page at `www.tanishsen.com/work/<slug>`. That page is the one search engines should know. The slugs
are in `lib/work/agent-projects.ts` and `lib/work/other-projects.ts`.

The site also accepts `<slug>.tanishsen.com`. A project without its own web app redirects to its page, so
`backpac.tanishsen.com` opens `www.tanishsen.com/work/backpac`. The rule is in `next.config.mjs` and works for
every slug. A name that is not a project ends on the "This Track Is Missing" page.

`tanish-sen-portfolio.vercel.app` redirects to the same page on `www.tanishsen.com`. Preview addresses from Vercel do not
redirect, so a branch can still be tested.

## Turn an address on

The redirect only starts working when the domain points at the site. The DNS for `tanishsen.com` is at GoDaddy
and the site is on Vercel.

1. In Vercel, open the portfolio project, then Settings, then Domains. Add `backpac.tanishsen.com`.
2. Vercel shows a CNAME record. Add it at GoDaddy under DNS for `tanishsen.com`, with the name `backpac`.
3. Wait for Vercel to show the domain as valid, then open it.

Repeat this for each project. A single `*.tanishsen.com` entry also works, but only after the domain uses
Vercel's nameservers. Move the mail records (MX and TXT) first, or `contact@tanishsen.com` stops receiving mail.

## A project with its own web app

You can do this at any time. The redirect is temporary, so browsers do not remember it.

Add the subdomain where that app is hosted instead, for example `pathfinding.tanishsen.com` in its own Vercel project, or
`learnscope.tanishsen.com` in Render. Requests then go to the app and never reach this site. After that:

- change `live` and the matching entry in `links` for the project in `lib/work/other-projects.ts`
- give the app its own title and a canonical link to its new address
- link back from the app to `https://www.tanishsen.com`

Do not serve the same page on both addresses. Search engines then have to guess which one is the real one.

## Check it

```bash
curl -sI https://backpac.tanishsen.com | grep -i location
```

It should print `location: https://www.tanishsen.com/work/backpac`. On your own machine, send the name as a header:

```bash
curl -sI -H "Host: backpac.tanishsen.com" http://localhost:3000 | grep -i location
```
