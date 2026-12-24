/** One sentence or answer as recorded speech. */
export interface Line {
  /** An mp3, in base64. */
  audio: string;
  /** When each word starts and ends, in milliseconds. Empty when the voice did not say. */
  times: [start: number, end: number][];
}
