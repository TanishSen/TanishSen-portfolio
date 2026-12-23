// Puts the Orrery game (github.com/TanishSen/orrery) in public/orrery, so it is
// served at /orrery. The version is the one pinned in package.json.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const from = new URL("../node_modules/orrery/", import.meta.url);
const to = new URL("../public/orrery/", import.meta.url);

rmSync(to, { recursive: true, force: true });
for (const name of ["index.html", "src", "css", "fonts", "assets"]) {
  cpSync(new URL(name, from), new URL(name, to), { recursive: true });
}

// The page is at /orrery with no slash after it, so its links need a base.
const page = new URL("index.html", to);
const html = readFileSync(page, "utf8");
const based = html.replace('<meta charset="utf-8" />', '$&\n    <base href="/orrery/" />');
if (based === html) throw new Error("Could not set the base address in Orrery's page");
writeFileSync(page, based);
