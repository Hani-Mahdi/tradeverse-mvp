import { NextRequest, NextResponse } from "next/server";
import { fetchQuote, toFinnhubQuote } from "@/lib/market";

export async function GET(request: NextRequest) {
  const tickers = request.nextUrl.searchParams.getAll("ticker");
  const data = await Promise.all(
    tickers.map(async (item) => {
      const quote = await fetchQuote(item);
      if (!quote) {
        return { name: `error: fetch failed`, c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0, t: 0 };
      }
      return toFinnhubQuote(quote);
    })
  );
  return NextResponse.json(data);
}
