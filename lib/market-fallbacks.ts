import {
  fetchNews,
  fetchQuote,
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

function shouldFallbackFinnhub(): boolean {
  return !process.env.FINNHUB_API_KEY;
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

    try {
      const url = new URL(urlString, process.env.NEXT_PUBLIC_BASE_URL);
      if (url.hostname.includes(FINNHUB_HOST) && shouldFallbackFinnhub()) {
        const fallback = await handleFinnhub(url);
        if (fallback) return fallback;
      }
    } catch {
      // Fall through to the original fetch if URL parsing fails.
    }

    const response = await originalFetch(input, init);

    try {
      const url = new URL(urlString, process.env.NEXT_PUBLIC_BASE_URL);
      if (
        url.hostname.includes(FINNHUB_HOST) &&
        (!response.ok || shouldFallbackFinnhub())
      ) {
        const fallback = await handleFinnhub(url);
        if (fallback) return fallback;
      }
    } catch {
      // Keep the original response.
    }

    return response;
  };
}
