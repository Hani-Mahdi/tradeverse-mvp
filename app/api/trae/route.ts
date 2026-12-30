import { NextRequest, NextResponse } from "next/server";
import { answerTrae } from "@/lib/trae";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message : "";
    const result = await answerTrae(message);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "TRAE could not answer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
