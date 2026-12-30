import { NextRequest, NextResponse } from "next/server";
import { fetchQuote, fetchQuotes } from "@/lib/market";

export async function GET(request: NextRequest) {
  const symbols = request.nextUrl.searchParams.getAll("symbol");
  const single = request.nextUrl.searchParams.get("q");

  if (symbols.length > 1 || (symbols.length === 1 && request.nextUrl.searchParams.getAll("symbol").length > 1)) {
    const quotes = await fetchQuotes(symbols);
    return NextResponse.json({ quotes });
  }

  if (symbols.length > 1) {
    const quotes = await fetchQuotes(symbols);
    return NextResponse.json({ quotes });
  }

  const listParam = request.nextUrl.searchParams.get("symbols");
  if (listParam) {
    const quotes = await fetchQuotes(listParam.split(",").map((s) => s.trim()).filter(Boolean));
    return NextResponse.json({ quotes });
  }

  const symbol = symbols[0] || single;
  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  const quote = await fetchQuote(symbol);
  if (!quote) {
    return NextResponse.json({ error: `No quote found for ${symbol}` }, { status: 404 });
  }
  return NextResponse.json({ quote });
}
