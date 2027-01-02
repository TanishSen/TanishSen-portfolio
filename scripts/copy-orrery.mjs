// Puts the Orrery game (github.com/TanishSen/orrery) in public/orrery, so it is
// served at /orrery. The version is the one pinned in package.json.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const from = new URL("../node_modules/orrery/", import.meta.url);
const to = new URL("../public/orrery/", import.meta.url);

rmSync(to, { recursive: true, force: true });
for (const name of ["index.html", "privacy.html", "support.html", "delete.html", "src", "css", "fonts", "assets"]) {
  cpSync(new URL(name, from), new URL(name, to), { recursive: true });
}

// The page is at /orrery with no slash after it, so its links need a base. With a
// database it is also told where live play is: app/api/orrery/live. Without one it
// says it is offline, and keeps scores on the player's device. data-scores-only takes
// away the panel that shows who is playing, and data-board-at is where the best players
// are to be had without a connection: app/api/orrery/board.
const { REDIS_URL, KV_URL } = process.env;
const live = REDIS_URL || KV_URL ? '\n    <meta name="live" content="/api/orrery/live" data-board-at="/api/orrery/board" data-scores-only />' : "";
const page = new URL("index.html", to);
const html = readFileSync(page, "utf8");
const ready = html.replace('<meta charset="utf-8" />', `$&\n    <base href="/orrery/" />${live}`);
if (ready === html) throw new Error("Could not set up Orrery's page");
writeFileSync(page, ready);
