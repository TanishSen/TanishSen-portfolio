import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GREETING, SAY } from "@/lib/orb/answer";
import { NOTES } from "@/lib/orb/notes";
import { record, tuningFrom, VoiceError } from "./elevenlabs";
import { createHandler, type Recorder } from "./handler";
import { passFor } from "./pass";
import { GET } from "./route";

const SECRET = "test-key";
const VOICE = { key: SECRET, id: "test-voice", model: "test-model" };
const LINE = { audio: "bXAz", times: [] };

const request = (query: Record<string, string>) => new Request(`https://www.tanishsen.com/api/voice?${new URLSearchParams(query)}`);

async function call(query: Record<string, string>, say: Recorder["record"] = async () => LINE) {
  const recorder = { secret: SECRET, record: vi.fn(say) };
  const response = await createHandler(() => recorder)(request(query));
  return { response, body: await response.json(), record: recorder.record };
}

const log = vi.spyOn(console, "error").mockImplementation(() => {});
beforeEach(() => log.mockClear());
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("when it is off", () => {
  it.each([
    ["nothing is set", "", ""],
    ["only the key is set", SECRET, ""],
    ["only the voice is set", "", VOICE.id],
  ])("answers null when %s", async (_, key, id) => {
    vi.stubEnv("ELEVENLABS_API_KEY", key);
    vi.stubEnv("ELEVENLABS_VOICE_ID", id);
    const response = await GET(request({ text: GREETING }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ line: null });
  });
});

describe("what it reads out", () => {
  it.each([GREETING, SAY.unknown, NOTES[0].text])("one of my lines: %s", async (text) => {
    const { response, body, record } = await call({ text });
    expect(record).toHaveBeenCalledExactlyOnceWith(text);
    expect(body).toEqual({ line: LINE });
    expect(response.headers.get("cache-control")).toMatch(/^public/);
  });

  it("an answer of the agent that carries its pass", async () => {
    const text = "Tanish has not used Rust.";
    const { body, record } = await call({ text, pass: passFor(text, SECRET) });
    expect(record).toHaveBeenCalledOnce();
    expect(body).toEqual({ line: LINE });
  });

  const pass = passFor("Tanish has not used Rust.", SECRET);
  it.each<[string, Record<string, string>]>([
    ["any other text", { text: "Buy my product." }],
    ["another text with a real pass", { text: "Tanish has used Rust.", pass }],
    ["a pass made with another key", { text: "Buy my product.", pass: passFor("Buy my product.", "guess") }],
    ["a pass of the wrong length", { text: "Tanish has not used Rust.", pass: pass.slice(1) }],
    ["a very long text, even with a pass", { text: "a".repeat(601), pass: passFor("a".repeat(601), SECRET) }],
    ["nothing", {}],
  ])("not %s", async (_, query) => {
    const { response, record } = await call(query);
    expect(response.status).toBe(400);
    expect(record).not.toHaveBeenCalled();
  });
});

describe("when the voice service fails", () => {
  it.each([401, 402, 403, 404])("turns the recorded voice off on %i, because only I can fix that", async (status) => {
    const { response, body } = await call({ text: GREETING }, async () => {
      throw new VoiceError(status);
    });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body).toEqual({ line: null });
  });

  it.each([new VoiceError(429), new VoiceError(500), new Error(`xi-api-key ${SECRET}`)])(
    "lets the next line try again: %s",
    async (error) => {
      const { response } = await call({ text: GREETING }, async () => {
        throw error;
      });
      expect(response.status).toBe(502);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(JSON.stringify(log.mock.calls)).not.toContain(SECRET);
    },
  );
});

describe("the recording", () => {
  const answer = (body: unknown, status = 200) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(body, { status })),
    );
  const alignment = (text: string, step = 0.1) => ({
    characters: [...text],
    character_start_times_seconds: [...text].map((_, i) => i * step),
    character_end_times_seconds: [...text].map((_, i) => (i + 1) * step),
  });

  it("asks for the voice with the key in a header, never in the address", async () => {
    answer({ audio_base64: "bXAz", alignment: null });
    await record("Hello there.", VOICE);
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toContain("/v1/text-to-speech/test-voice/with-timestamps");
    expect(String(url)).not.toContain(SECRET);
    expect(init?.headers).toMatchObject({ "xi-api-key": SECRET });
    expect(JSON.parse(String(init?.body))).toEqual({ text: "Hello there.", model_id: "test-model" });
  });

  it("passes the tuning on, and only the numbers that are set", async () => {
    const tuning = tuningFrom({
      ELEVENLABS_SPEED: "1.1",
      ELEVENLABS_STABILITY: "",
      ELEVENLABS_STYLE: "loud",
      ELEVENLABS_SIMILARITY_BOOST: "0",
    });
    answer({ audio_base64: "bXAz", alignment: null });
    await record("Hello there.", { ...VOICE, tuning });
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body)).voice_settings).toEqual({ speed: 1.1, similarity_boost: 0 });
  });

  it("turns the times of letters into the times of words", async () => {
    answer({ audio_base64: "bXAz", alignment: alignment("Hello there.") });
    expect(await record("Hello there.", VOICE)).toEqual({
      audio: "bXAz",
      times: [
        [0, 500],
        [600, 1200],
      ],
    });
  });

  it("gives no times when the letters are not those of the text", async () => {
    answer({ audio_base64: "bXAz", alignment: alignment("Hello, there.") });
    expect(await record("Hello there.", VOICE)).toEqual({ audio: "bXAz", times: [] });
  });

  it("keeps what the service says about the account to itself", async () => {
    answer({ detail: { message: "voice test-voice of owner@example.com" } }, 403);
    const error = await record("Hello there.", VOICE).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(VoiceError);
    expect(String(error)).not.toMatch(/test-voice|owner/);
  });
});
