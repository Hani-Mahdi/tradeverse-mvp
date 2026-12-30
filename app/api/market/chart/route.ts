import { NextRequest, NextResponse } from "next/server";
import { fetchChart } from "@/lib/market";

const RANGE_INTERVAL: Record<string, string> = {
  "1d": "5m",
  "5d": "15m",
  "1mo": "1d",
  "3mo": "1d",
  "6mo": "1d",
  "1y": "1wk",
  "5y": "1mo",
};

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol");
  const range = request.nextUrl.searchParams.get("range") || "1mo";
  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  const interval = request.nextUrl.searchParams.get("interval") || RANGE_INTERVAL[range] || "1d";
  const chart = await fetchChart(symbol, range, interval);
  if (!chart.points.length) {
    return NextResponse.json({ error: `No chart data for ${symbol}` }, { status: 404 });
  }
  return NextResponse.json(chart);
}
