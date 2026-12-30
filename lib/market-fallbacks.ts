import {
  fetchFxRates,
  fetchNews,
  fetchQuote,
  fetchQuotes,
  toFinnhubNews,
  toFinnhubQuote,
} from "./market";

const FINNHUB_HOST = "finnhub.io";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function categoryToSymbol(category: string | null): { symbol: string; category: string } {
  switch ((category || "general").toLowerCase()) {
    case "crypto":
      return { symbol: "BTC-USD", category: "crypto" };
    case "forex":
      return { symbol: "EURUSD=X", category: "forex" };
    case "merger":
      return { symbol: "^GSPC", category: "merger" };
    default:
      return { symbol: "^GSPC", category: "general" };
  }
}

function parseRequestUrl(urlString: string): URL | null {
  try {
    if (urlString.startsWith("undefined/") || urlString.startsWith("undefined?")) {
      return new URL(urlString.replace(/^undefined/, "http://tradeverse.local"));
    }
    return new URL(urlString, process.env.NEXT_PUBLIC_BASE_URL || "http://tradeverse.local");
  } catch {
    return null;
  }
}

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function isOwnApiPath(pathname: string): boolean {
  return pathname === "/api/tickers" || pathname === "/api/news" || pathname === "/api/rates";
}

async function handleFinnhub(url: URL): Promise<Response | null> {
  if (!url.pathname.includes("/api/v1/")) return null;

  if (url.pathname.endsWith("/quote")) {
    const symbol = url.searchParams.get("symbol") || "AAPL";
    const quote = await fetchQuote(symbol);
    if (!quote) {
      return jsonResponse({ c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0, t: 0 });
    }
    const mapped = toFinnhubQuote(quote);
    return jsonResponse({
      c: mapped.c,
      d: mapped.d,
      dp: mapped.dp,
      h: mapped.h,
      l: mapped.l,
      o: mapped.o,
      pc: mapped.pc,
      t: mapped.t,
    });
  }

  if (url.pathname.endsWith("/news")) {
    const { symbol, category } = categoryToSymbol(url.searchParams.get("category"));
    const news = await fetchNews(symbol, category);
    return jsonResponse(toFinnhubNews(news, category));
  }

  if (url.pathname.endsWith("/company-news")) {
    const symbol = url.searchParams.get("symbol") || "AAPL";
    const news = await fetchNews(symbol, "company");
    return jsonResponse(toFinnhubNews(news, "company"));
  }

  return null;
}

async function handleOwnApi(url: URL): Promise<Response | null> {
  if (url.pathname === "/api/tickers") {
    const tickers = url.searchParams.getAll("ticker");
    const quotes = await fetchQuotes(tickers);
    const bySymbol = new Map(quotes.map((quote) => [quote.symbol, quote]));
    const data = tickers.map((ticker) => {
      const quote = bySymbol.get(ticker) || quotes.find((item) => item.symbol.replace("-USD", "") === ticker);
      if (!quote) {
        return { name: "error: fetch failed", c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0, t: 0 };
      }
      return toFinnhubQuote(quote);
    });
    return jsonResponse(data);
  }

  if (url.pathname === "/api/news") {
    const category = url.searchParams.get("category") || "general";
    const { symbol } = categoryToSymbol(category);
    const news = await fetchNews(symbol, category);
    return jsonResponse(toFinnhubNews(news, category));
  }

  if (url.pathname === "/api/rates") {
    const rates = await fetchFxRates();
    return jsonResponse({
      base: "USD",
      date: new Date().toISOString().slice(0, 10),
      rates,
    });
  }

  return null;
}

function shouldFallbackFinnhub(): boolean {
  return !process.env.FINNHUB_API_KEY;
}

function shouldHandleOwnApi(url: URL, urlString: string): boolean {
  if (!isOwnApiPath(url.pathname) && !urlString.includes("/api/tickers") && !urlString.includes("/api/news") && !urlString.includes("/api/rates")) {
    return false;
  }
  if (isBuildPhase()) return true;
  if (url.hostname === "tradeverse.local" || urlString.startsWith("undefined/")) return true;
  if (!process.env.FINNHUB_API_KEY && (url.pathname === "/api/tickers" || url.pathname === "/api/news")) return true;
  if (!process.env.EXCHANGE_API_KEY && url.pathname === "/api/rates") return true;
  return false;
}

export function installMarketFallbacks() {
  if (!process.env.NEXT_PUBLIC_BASE_URL) {
    if (process.env.URL) {
      process.env.NEXT_PUBLIC_BASE_URL = process.env.URL;
    } else if (process.env.VERCEL_URL) {
      process.env.NEXT_PUBLIC_BASE_URL = `https://${process.env.VERCEL_URL}`;
    } else {
      process.env.NEXT_PUBLIC_BASE_URL = `http://127.0.0.1:${process.env.PORT || 3000}`;
    }
  }

  const globalWithFlag = globalThis as typeof globalThis & {
    __tradeverseFetchPatched?: boolean;
  };
  if (globalWithFlag.__tradeverseFetchPatched) return;
  globalWithFlag.__tradeverseFetchPatched = true;

  const originalFetch = globalThis.fetch.bind(globalThis);

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const urlString =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    const parsed = parseRequestUrl(urlString);
    if (parsed) {
      if (parsed.hostname.includes(FINNHUB_HOST) && shouldFallbackFinnhub()) {
        const fallback = await handleFinnhub(parsed);
        if (fallback) return fallback;
      }
      if (shouldHandleOwnApi(parsed, urlString)) {
        const own = await handleOwnApi(parsed);
        if (own) return own;
      }
    }

    try {
      const response = await originalFetch(input, init);
      if (parsed?.hostname.includes(FINNHUB_HOST) && (!response.ok || shouldFallbackFinnhub())) {
        const fallback = await handleFinnhub(parsed);
        if (fallback) return fallback;
      }
      return response;
    } catch (error) {
      if (parsed && (isOwnApiPath(parsed.pathname) || urlString.includes("/api/"))) {
        const own = await handleOwnApi(parsed);
        if (own) return own;
      }
      throw error;
    }
  };
}
