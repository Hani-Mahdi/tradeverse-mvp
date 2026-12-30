"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { pct, quoteHref, quotePrice } from "./format";

const STORAGE_KEY = "tradeverse.watchlist";
const DEFAULTS = ["AAPL", "MSFT", "NVDA", "BTC-USD", "GC=F"];

type Quote = {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  currency: string;
};

function readWatchlist(): string[] {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export default function WatchlistPanel() {
  const [symbols, setSymbols] = useState<string[]>(DEFAULTS);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setSymbols(readWatchlist());
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
  }, [symbols]);

  const query = useMemo(() => symbols.join(","), [symbols]);

  useEffect(() => {
    if (!symbols.length) {
      setQuotes([]);
      return;
    }
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/market/quote?symbols=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Watchlist quotes unavailable");
        if (!cancelled) {
          setQuotes(data.quotes || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Watchlist quotes unavailable");
      }
    }
    load();
    const id = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [query, symbols.length]);

  function addSymbol(event: FormEvent) {
    event.preventDefault();
    const next = draft.trim().toUpperCase();
    if (!next) return;
    setSymbols((current) => (current.includes(next) ? current : [...current, next]));
    setDraft("");
  }

  function removeSymbol(symbol: string) {
    setSymbols((current) => current.filter((item) => item !== symbol));
  }

  return (
    <div>
      <form onSubmit={addSymbol} className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          className="tv-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add ticker, e.g. TSLA or ETH-USD"
        />
        <button className="tv-btn" type="submit">
          Add
        </button>
      </form>
      {error ? <p className="tv-down mb-3">{error}</p> : null}
      <div className="overflow-x-auto">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Last</th>
              <th>Change</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {symbols.map((symbol) => {
              const quote = quotes.find((item) => item.symbol === symbol || item.symbol.replace("=X", "") === symbol);
              return (
                <tr key={symbol}>
                  <td>
                    <Link href={quoteHref(quote?.symbol || symbol)} className="hover:underline">
                      <strong>{symbol}</strong>
                      <div className="text-sm text-gray-400">{quote?.name || "Loading…"}</div>
                    </Link>
                  </td>
                  <td>{quote ? quotePrice(quote.symbol, quote.price, quote.currency) : "—"}</td>
                  <td className={quote && quote.changePercent >= 0 ? "tv-up" : "tv-down"}>
                    {quote ? pct(quote.changePercent) : "—"}
                  </td>
                  <td>
                    <button className="tv-chip" onClick={() => removeSymbol(symbol)}>
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
