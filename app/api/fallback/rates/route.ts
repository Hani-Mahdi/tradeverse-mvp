import { NextResponse } from "next/server";
import { fetchFxRates } from "@/lib/market";

export async function GET() {
  try {
    const rates = await fetchFxRates();
    return NextResponse.json({
      base: "USD",
      date: new Date().toISOString().slice(0, 10),
      rates,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch rates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
