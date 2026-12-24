/** A wrong key, no credits left, or something the account may not use. Trying again changes nothing until the owner fixes it. */
export const NEEDS_THE_OWNER: ReadonlySet<number | undefined> = new Set([401, 402, 403, 404]);
