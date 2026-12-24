import { NextResponse, type NextRequest } from "next/server";
import { readBoard, saveScore } from "@/lib/orrery/scores";

export const dynamic = "force-dynamic";

const LARGEST = 40_000; // characters. A long game is a few thousand

export async function GET(request: NextRequest) {
  return answer(() => readBoard(request.nextUrl.searchParams.get("name")));
}

export async function POST(request: NextRequest) {
  const text = await request.text();
  if (text.length > LARGEST) return NextResponse.json({ error: "That is too long." }, { status: 413 });
  let sent: unknown;
  try {
    sent = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "That is not JSON." }, { status: 400 });
  }
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  return answer(() => saveScore(sent, address));
}

async function answer(work: () => ReturnType<typeof readBoard>) {
  try {
    const { status, body } = await work();
    return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("Orrery scoreboard:", error);
    return NextResponse.json({ error: "The board can't be reached." }, { status: 502 });
  }
}
