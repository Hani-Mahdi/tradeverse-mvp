import { NextRequest, NextResponse } from "next/server";
import { fetchNews, toFinnhubNews } from "@/lib/market";

function categoryToSymbol(category: string) {
  switch (category.toLowerCase()) {
    case "crypto":
      return "BTC-USD";
    case "forex":
      return "EURUSD=X";
    default:
      return "^GSPC";
  }
}

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") || "general";
  const news = await fetchNews(categoryToSymbol(category), category);
  return NextResponse.json(toFinnhubNews(news, category));
}
