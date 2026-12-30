import { NextRequest, NextResponse } from "next/server";
import { fetchCryptoMarkets } from "@/lib/market";

export async function GET(request: NextRequest) {
  const limit = Number(request.nextUrl.searchParams.get("limit") || 12);
  const coins = await fetchCryptoMarkets(Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 25) : 12);
  return NextResponse.json({ coins });
}
