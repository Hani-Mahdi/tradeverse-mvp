const YAHOO_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  Accept: "application/json,text/plain,*/*",
};

export type QuoteSnapshot = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  currency: string;
  exchange: string;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  marketTime: number | null;
};

export type ChartPoint = {
  time: number;
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  volume: number | null;
};

export type SearchHit = {
  symbol: string;
  name: string;
  type: string;
  exchange: string;
};

export type MarketNewsItem = {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  datetime: number;
  image: string;
  related: string;
  category: string;
};

export type CryptoMarket = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  price: number;
  change24h: number;
  marketCap: number;
  volume: number;
};

const ALIASES: Record<string, string> = {
  GOLD: "GC=F",
  XAU: "GC=F",
  "XAUUSD": "GC=F",
  SILVER: "SI=F",
  XAG: "SI=F",
  OIL: "CL=F",
  CRUDE: "CL=F",
  WTI: "CL=F",
  BRENT: "BZ=F",
  NATGAS: "NG=F",
  BITCOIN: "BTC-USD",
  BTC: "BTC-USD",
  ETHEREUM: "ETH-USD",
  ETH: "ETH-USD",
  SOLANA: "SOL-USD",
  SOL: "SOL-USD",
  SPX: "^GSPC",
  SP500: "^GSPC",
  "S&P": "^GSPC",
  "S&P500": "^GSPC",
  "S&P 500": "^GSPC",
  NASDAQ: "^IXIC",
  DOW: "^DJI",
  DJIA: "^DJI",
  VIX: "^VIX",
  APPLE: "AAPL",
  MICROSOFT: "MSFT",
  NVIDIA: "NVDA",
  TESLA: "TSLA",
  AMAZON: "AMZN",
  GOOGLE: "GOOGL",
  META: "META",
};

export function resolveSymbol(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const upper = trimmed.toUpperCase();
  if (ALIASES[upper]) return ALIASES[upper];
  if (/^[A-Z]{3}$/.test(upper) && !["USD", "THE", "AND", "FOR"].includes(upper)) {
    // Leave plain tickers alone; FX pairs are handled separately.
  }
  if (/^[A-Z]{6}$/.test(upper) && upper.endsWith("USD") === false && upper.includes("USD")) {
    return `${upper}=X`;
  }
  if (/^[A-Z]{3}[A-Z]{3}$/.test(upper) && ["EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"].some((c) => upper.startsWith(c) || upper.endsWith(c))) {
    return `${upper}=X`;
  }
  return upper.replace(/\s+/g, "");
}

async function yahooGet(url: string): Promise<Response> {
  return fetch(url, {
    headers: YAHOO_HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
}

export async function fetchQuote(symbol: string): Promise<QuoteSnapshot | null> {
  const resolved = resolveSymbol(symbol);
  if (!resolved) return null;

  const res = await yahooGet(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(resolved)}?interval=1d&range=5d`
  );
  if (!res.ok) return null;
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result?.meta) return null;

  const meta = result.meta;
  const quote = result.indicators?.quote?.[0];
  const closes: Array<number | null> = quote?.close ?? [];
  const lastClose = [...closes].reverse().find((v) => typeof v === "number") ?? meta.regularMarketPrice;
  const price = Number(meta.regularMarketPrice ?? lastClose ?? 0);
  const previousClose = Number(meta.chartPreviousClose ?? meta.previousClose ?? price);
  const change = price - previousClose;
  const changePercent = previousClose ? (change / previousClose) * 100 : 0;
  const opens: Array<number | null> = quote?.open ?? [];
  const volumes: Array<number | null> = quote?.volume ?? [];

  return {
    symbol: meta.symbol || resolved,
    name: meta.longName || meta.shortName || resolved,
    price,
    change,
    changePercent,
    previousClose,
    open: Number(meta.regularMarketOpen ?? opens.filter((v) => v != null).at(-1) ?? price),
    high: Number(meta.regularMarketDayHigh ?? price),
    low: Number(meta.regularMarketDayLow ?? price),
    volume: Number(meta.regularMarketVolume ?? volumes.filter((v) => v != null).at(-1) ?? 0),
    currency: meta.currency || "USD",
    exchange: meta.fullExchangeName || meta.exchangeName || "",
    fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh ?? null,
    fiftyTwoWeekLow: meta.fiftyTwoWeekLow ?? null,
    marketTime: meta.regularMarketTime ?? null,
  };
}

export async function fetchQuotes(symbols: string[]): Promise<QuoteSnapshot[]> {
  const unique = [...new Set(symbols.map(resolveSymbol).filter(Boolean))];
  const quotes = await Promise.all(unique.map((symbol) => fetchQuote(symbol)));
  return quotes.filter((q): q is QuoteSnapshot => q !== null);
}

export async function fetchChart(
  symbol: string,
  range = "1mo",
  interval = "1d"
): Promise<{ quote: QuoteSnapshot | null; points: ChartPoint[] }> {
  const resolved = resolveSymbol(symbol);
  const res = await yahooGet(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(resolved)}?interval=${encodeURIComponent(interval)}&range=${encodeURIComponent(range)}`
  );
  if (!res.ok) return { quote: null, points: [] };
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result) return { quote: null, points: [] };

  const timestamps: number[] = result.timestamp ?? [];
  const q = result.indicators?.quote?.[0] ?? {};
  const points: ChartPoint[] = timestamps.map((time, i) => ({
    time,
    date: new Date(time * 1000).toISOString(),
    open: q.open?.[i] ?? null,
    high: q.high?.[i] ?? null,
    low: q.low?.[i] ?? null,
    close: q.close?.[i] ?? null,
    volume: q.volume?.[i] ?? null,
  })).filter((p) => p.close != null);

  const quote = await fetchQuote(resolved);
  return { quote, points };
}

export async function searchSymbols(query: string): Promise<SearchHit[]> {
  const q = query.trim();
  if (!q) return [];
  const res = await yahooGet(
    `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`
  );
  if (!res.ok) return [];
  const json = await res.json();
  const quotes = Array.isArray(json?.quotes) ? json.quotes : [];
  const allowed = new Set(["EQUITY", "ETF", "CRYPTOCURRENCY", "FUTURE", "CURRENCY", "INDEX", "MUTUALFUND"]);
  return quotes
    .filter((item: { symbol?: string; quoteType?: string }) => item.symbol && allowed.has((item.quoteType || "").toUpperCase()))
    .map((item: { symbol: string; shortname?: string; longname?: string; quoteType?: string; typeDisp?: string; exchDisp?: string; exchange?: string }) => ({
      symbol: item.symbol,
      name: item.longname || item.shortname || item.symbol,
      type: item.typeDisp || item.quoteType || "Equity",
      exchange: item.exchDisp || item.exchange || "",
    }));
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function tag(block: string, name: string): string {
  const match = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decodeXml(match[1].trim()) : "";
}

export async function fetchNews(symbol = "^GSPC", category = "general"): Promise<MarketNewsItem[]> {
  const resolved = resolveSymbol(symbol) || "^GSPC";
  const res = await fetch(
    `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(resolved)}&region=US&lang=en-US`,
    { headers: YAHOO_HEADERS, cache: "no-store", signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) return [];
  const xml = await res.text();
  const blocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
  return blocks.slice(0, 24).map((match, index) => {
    const block = match[1];
    const headline = tag(block, "title");
    const summary = tag(block, "description");
    const url = tag(block, "link");
    const pubDate = tag(block, "pubDate");
    const guid = tag(block, "guid") || `${resolved}-${index}`;
    const datetime = pubDate ? Math.floor(new Date(pubDate).getTime() / 1000) : Math.floor(Date.now() / 1000);
    return {
      id: guid,
      headline,
      summary,
      source: "Yahoo Finance",
      url,
      datetime,
      image: "/news-fallback.svg",
      related: resolved,
      category,
    };
  }).filter((item) => item.headline && item.url);
}

export async function fetchCryptoMarkets(limit = 12): Promise<CryptoMarket[]> {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h`,
    { cache: "no-store", signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) return [];
  const json = await res.json();
  if (!Array.isArray(json)) return [];
  return json.map((coin: {
    id: string;
    symbol: string;
    name: string;
    image: string;
    current_price: number;
    price_change_percentage_24h: number;
    market_cap: number;
    total_volume: number;
  }) => ({
    id: coin.id,
    symbol: coin.symbol.toUpperCase(),
    name: coin.name,
    image: coin.image,
    price: coin.current_price,
    change24h: coin.price_change_percentage_24h ?? 0,
    marketCap: coin.market_cap ?? 0,
    volume: coin.total_volume ?? 0,
  }));
}

export async function fetchTrendingSymbols(): Promise<string[]> {
  const res = await yahooGet("https://query1.finance.yahoo.com/v1/finance/trending/US");
  if (!res.ok) return ["AAPL", "MSFT", "NVDA", "TSLA", "AMZN"];
  const json = await res.json();
  const quotes = json?.finance?.result?.[0]?.quotes ?? [];
  const skip = new Set(["SPY", "QQQ", "DIA", "IWM", "VOO", "IVV", "ARKK", "USO", "GLD", "SLV", "TLT", "HYG"]);
  const symbols = quotes
    .map((q: { symbol?: string }) => q.symbol)
    .filter((s: string | undefined): s is string => typeof s === "string" && /^[A-Z]{1,5}$/.test(s) && !skip.has(s));
  return symbols.slice(0, 12);
}

export async function fetchFxRates(): Promise<Record<string, number>> {
  const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD", {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (res.ok) {
    const json = await res.json();
    return { USD: 1, ...(json.rates || {}) };
  }
  const fallback = await fetch("https://open.er-api.com/v6/latest/USD", {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!fallback.ok) return { USD: 1 };
  const json = await fallback.json();
  return json.rates || { USD: 1 };
}

export function formatPrice(value: number, currency = "USD"): string {
  if (!Number.isFinite(value)) return "—";
  const digits = Math.abs(value) >= 1000 ? 2 : Math.abs(value) >= 1 ? 2 : 4;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${value.toFixed(digits)} ${currency}`;
  }
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function toFinnhubQuote(quote: QuoteSnapshot) {
  return {
    name: quote.symbol,
    c: quote.price,
    d: quote.change,
    dp: quote.changePercent,
    h: quote.high,
    l: quote.low,
    o: quote.open,
    pc: quote.previousClose,
    t: quote.marketTime ?? Math.floor(Date.now() / 1000),
  };
}

export function toFinnhubNews(items: MarketNewsItem[], category: string) {
  return items.map((item, index) => ({
    category,
    datetime: item.datetime,
    headline: item.headline,
    id: Number(String(item.datetime) + String(index).padStart(2, "0")),
    image: item.image,
    related: item.related,
    source: item.source,
    summary: item.summary,
    url: item.url,
  }));
}
