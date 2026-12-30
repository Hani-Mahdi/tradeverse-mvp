import { NextResponse } from "next/server";
import { fetchQuotes, fetchTrendingSymbols } from "@/lib/market";

const BENCHMARKS = ["SPY", "QQQ", "DIA", "IWM", "GC=F", "CL=F", "BTC-USD", "EURUSD=X"];

export async function GET() {
  const trending = await fetchTrendingSymbols();
  const [benchmarks, movers] = await Promise.all([
    fetchQuotes(BENCHMARKS),
    fetchQuotes(trending.slice(0, 8)),
  ]);

  const ranked = [...movers].sort((a, b) => b.changePercent - a.changePercent);
  const gainers = ranked.filter((item) => item.changePercent > 0).slice(0, 5);
  const losers = [...ranked].filter((item) => item.changePercent < 0).reverse().slice(0, 5);
  const weakest = [...ranked].reverse().slice(0, 5);
  return NextResponse.json({
    benchmarks,
    trending: movers,
    gainers: gainers.length ? gainers : ranked.slice(0, 5),
    losers: losers.length ? losers : weakest,
  });
}
