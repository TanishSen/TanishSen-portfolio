import type { Line } from "@/lib/orb/line";

/** Asks the site for a recorded line. Null means that it has no recorded voice. */
export async function loadLine(text: string, pass?: string): Promise<Line | null> {
  const response = await fetch(`/api/voice?${new URLSearchParams({ text, ...(pass && { pass }) })}`);
  if (!response.ok) throw new Error(`The voice answered ${response.status}`);
  const { line } = (await response.json()) as { line?: Line | null };
  if (line === null) return null;
  if (typeof line?.audio !== "string" || !Array.isArray(line.times)) throw new Error("The voice sent something else");
  return line;
}

export function lineUrl({ audio }: Line) {
  const bytes = Uint8Array.from(atob(audio), (letter) => letter.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
}
