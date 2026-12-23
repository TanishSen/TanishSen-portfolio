// The parts of the Orrery game (github.com/TanishSen/orrery) the scoreboard uses.
declare module "orrery/src/replay.js" {
  export function replay(run: unknown): { score: number; planets: number } | null;
}

declare module "orrery/src/names.js" {
  export function tidyName(name: unknown): string;
  export function nameId(name: unknown): string;
  export function nameProblem(name: unknown): string;
}
