import { NextRequest, NextResponse } from "next/server";
import { fetchNews } from "@/lib/market";

const CATEGORY_SYMBOL: Record<string, string> = {
  general: "^GSPC",
  markets: "^GSPC",
  crypto: "BTC-USD",
  forex: "EURUSD=X",
  tech: "QQQ",
};

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") || "general";
  const symbol = request.nextUrl.searchParams.get("symbol") || CATEGORY_SYMBOL[category] || "^GSPC";
  const news = await fetchNews(symbol, category);
  return NextResponse.json({ news });
}
