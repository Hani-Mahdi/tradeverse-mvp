import {
  fetchFxRates,
  fetchNews,
  fetchQuote,
  fetchQuotes,
  formatPrice,
  resolveSymbol,
  searchSymbols,
  type QuoteSnapshot,
} from "./market";

export type TraeReply = {
  reply: string;
  quotes?: QuoteSnapshot[];
  links?: { label: string; href: string }[];
};

const HELP = `I can pull live market data for you. Try:
• What is the current gold price?
• Price of AAPL
• Compare NVDA and MSFT
• Convert 250 USD to EUR
• Bitcoin news
• How is the S&P 500 doing?
• Market snapshot`;

function extractAmount(text: string): number | null {
  const match = text.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : null;
}

function extractFx(text: string): { amount: number; from: string; to: string } | null {
  const upper = text.toUpperCase();
  const pair = upper.match(/\b([A-Z]{3})\s*(?:TO|INTO|IN)\s*([A-Z]{3})\b/);
  if (!pair) return null;
  return {
    amount: extractAmount(text) ?? 1,
    from: pair[1],
    to: pair[2],
  };
}

function extractSymbols(text: string): string[] {
  const found = new Set<string>();
  const aliases = [
    "gold", "silver", "oil", "crude", "bitcoin", "ethereum", "solana",
    "s&p 500", "s&p", "nasdaq", "dow", "apple", "microsoft", "nvidia", "tesla",
  ];
  const lower = text.toLowerCase();
  for (const alias of aliases) {
    if (lower.includes(alias)) found.add(resolveSymbol(alias));
  }

  const tickers = text.toUpperCase().match(/\b[A-Z]{1,5}(?:-[A-Z]{3})?\b/g) || [];
  const skip = new Set([
    "WHAT", "IS", "THE", "CURRENT", "PRICE", "OF", "AND", "FOR", "HOW", "ARE",
    "NEWS", "ABOUT", "COMPARE", "WITH", "TO", "USD", "A", "AN", "ON", "IN",
    "SHOW", "ME", "PLEASE", "TELL", "QUOTE", "STOCK", "MARKET", "TODAY",
    "CONVERT", "FROM", "INTO", "VS", "VERSUS", "DOING", "SNAPSHOT", "HELP",
  ]);
  for (const ticker of tickers) {
    if (!skip.has(ticker) && ticker.length >= 2) found.add(resolveSymbol(ticker));
  }
  return [...found];
}

function quoteLine(quote: QuoteSnapshot): string {
  const direction = quote.change >= 0 ? "up" : "down";
  const pct = `${quote.changePercent >= 0 ? "+" : ""}${quote.changePercent.toFixed(2)}%`;
  return `${quote.name} (${quote.symbol}) is ${formatPrice(quote.price, quote.currency)}, ${direction} ${formatPrice(Math.abs(quote.change), quote.currency)} (${pct}) versus the previous close of ${formatPrice(quote.previousClose, quote.currency)}. Day range: ${formatPrice(quote.low, quote.currency)} – ${formatPrice(quote.high, quote.currency)}.`;
}

export async function answerTrae(message: string): Promise<TraeReply> {
  const text = message.trim();
  if (!text) {
    return { reply: "Ask me about a price, a comparison, FX conversion, or market news." };
  }

  const lower = text.toLowerCase();
  if (/^(help|what can you do|commands)\b/.test(lower)) {
    return { reply: HELP };
  }

  const fx = extractFx(text);
  if (fx || /\bconvert\b/.test(lower)) {
    const conversion = fx ?? { amount: extractAmount(text) ?? 1, from: "USD", to: "EUR" };
    const rates = await fetchFxRates();
    if (!rates[conversion.from] || !rates[conversion.to]) {
      return { reply: `I could not convert ${conversion.from} to ${conversion.to} with the current rate table.` };
    }
    const result = (conversion.amount / rates[conversion.from]) * rates[conversion.to];
    const rate = rates[conversion.to] / rates[conversion.from];
    return {
      reply: `${conversion.amount.toLocaleString("en-US")} ${conversion.from} = ${result.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${conversion.to} at a live rate of ${rate.toFixed(6)}.`,
      links: [{ label: "Open FX board", href: "/markets#fx" }],
    };
  }

  if (/\b(news|headline|headlines)\b/.test(lower)) {
    const symbols = extractSymbols(text);
    const symbol = symbols[0] || (lower.includes("crypto") || lower.includes("bitcoin") ? "BTC-USD" : "^GSPC");
    const news = await fetchNews(symbol, "trae");
    if (!news.length) {
      return { reply: `I could not load headlines for ${symbol} right now.` };
    }
    const lines = news.slice(0, 5).map((item, i) => `${i + 1}. ${item.headline}`);
    return {
      reply: `Latest headlines for ${symbol}:\n${lines.join("\n")}`,
      links: news.slice(0, 3).map((item) => ({ label: item.headline, href: item.url })),
    };
  }

  if (/\b(snapshot|overview|how is the market|market today|indices)\b/.test(lower)) {
    const quotes = await fetchQuotes(["SPY", "QQQ", "DIA", "GC=F", "BTC-USD", "EURUSD=X"]);
    if (!quotes.length) return { reply: "Market snapshot is unavailable right now." };
    return {
      reply: quotes.map(quoteLine).join("\n"),
      quotes,
      links: [{ label: "Open markets", href: "/markets" }],
    };
  }

  const symbols = extractSymbols(text);
  if (/\b(compare|versus|vs\.?)\b/.test(lower) && symbols.length >= 2) {
    const quotes = await fetchQuotes(symbols.slice(0, 4));
    if (quotes.length < 2) return { reply: "I need two valid symbols to compare." };
    const ordered = symbols
      .slice(0, 4)
      .map((symbol) => quotes.find((quote) => quote.symbol === symbol || quote.symbol.replace("-USD", "") === symbol))
      .filter((quote): quote is QuoteSnapshot => Boolean(quote));
    const list = ordered.length >= 2 ? ordered : quotes;
    const leader = [...list].sort((a, b) => b.changePercent - a.changePercent)[0];
    return {
      reply: `${list.map(quoteLine).join("\n")}\n${leader.symbol} is leading this group on the session.`,
      quotes: list,
      links: list.map((q) => ({ label: q.symbol, href: `/quote/${encodeURIComponent(q.symbol)}` })),
    };
  }

  if (symbols.length) {
    const quotes = await fetchQuotes(symbols.slice(0, 3));
    if (!quotes.length) {
      const search = await searchSymbols(text);
      if (search[0]) {
        const quote = await fetchQuote(search[0].symbol);
        if (quote) {
          return {
            reply: quoteLine(quote),
            quotes: [quote],
            links: [{ label: `Open ${quote.symbol}`, href: `/quote/${encodeURIComponent(quote.symbol)}` }],
          };
        }
      }
      return { reply: `I could not find a live quote for "${text}". Try a ticker like AAPL, BTC, or gold.` };
    }
    return {
      reply: quotes.map(quoteLine).join("\n"),
      quotes,
      links: quotes.map((q) => ({ label: `Open ${q.symbol}`, href: `/quote/${encodeURIComponent(q.symbol)}` })),
    };
  }

  const search = await searchSymbols(text);
  if (search[0]) {
    const quote = await fetchQuote(search[0].symbol);
    if (quote) {
      return {
        reply: quoteLine(quote),
        quotes: [quote],
        links: [{ label: `Open ${quote.symbol}`, href: `/quote/${encodeURIComponent(quote.symbol)}` }],
      };
    }
  }

  return {
    reply: `I can answer market questions with live data, but I did not catch a symbol in that message.\n\n${HELP}`,
  };
}
