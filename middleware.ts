import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/api/rates" && !process.env.EXCHANGE_API_KEY) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/fallback/rates";
    return NextResponse.rewrite(url);
  }

  if (pathname === "/api/news" && !process.env.FINNHUB_API_KEY) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/fallback/news";
    return NextResponse.rewrite(url);
  }

  if (pathname === "/api/tickers" && !process.env.FINNHUB_API_KEY) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/fallback/tickers";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/rates", "/api/news", "/api/tickers"],
};
