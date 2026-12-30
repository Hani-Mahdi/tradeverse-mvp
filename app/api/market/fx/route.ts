import { NextRequest, NextResponse } from "next/server";
import { fetchFxRates } from "@/lib/market";

export async function GET(request: NextRequest) {
  const from = (request.nextUrl.searchParams.get("from") || "USD").toUpperCase();
  const to = (request.nextUrl.searchParams.get("to") || "EUR").toUpperCase();
  const amount = Number(request.nextUrl.searchParams.get("amount") || 1);
  const rates = await fetchFxRates();

  if (!rates[from] || !rates[to]) {
    return NextResponse.json({ error: "Unsupported currency" }, { status: 400 });
  }

  const usdAmount = amount / rates[from];
  const converted = usdAmount * rates[to];
  return NextResponse.json({
    from,
    to,
    amount,
    rate: rates[to] / rates[from],
    result: converted,
    asOf: new Date().toISOString(),
  });
}
