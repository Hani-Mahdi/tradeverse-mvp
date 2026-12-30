"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { money, pct, quoteHref, signedMoney } from "./format";

const STORAGE_KEY = "tradeverse.portfolio";
const STARTING_CASH = 100000;

type Position = { symbol: string; shares: number; avgCost: number };
type Book = { cash: number; positions: Position[] };
type Quote = { symbol: string; price: number; changePercent: number; currency: string; name: string };

function loadBook(): Book {
  if (typeof window === "undefined") return { cash: STARTING_CASH, positions: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { cash: STARTING_CASH, positions: [] };
    return JSON.parse(raw) as Book;
  } catch {
    return { cash: STARTING_CASH, positions: [] };
  }
}

export default function PaperPortfolio() {
  const [book, setBook] = useState<Book>({ cash: STARTING_CASH, positions: [] });
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [symbol, setSymbol] = useState("AAPL");
  const [shares, setShares] = useState("1");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setBook(loadBook());
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
  }, [book]);

  const symbols = useMemo(
    () => [...new Set(book.positions.map((p) => p.symbol).concat(symbol.trim().toUpperCase()).filter(Boolean))],
    [book.positions, symbol]
  );

  useEffect(() => {
    if (!symbols.length) return;
    let cancelled = false;
    async function load() {
      const res = await fetch(`/api/market/quote?symbols=${encodeURIComponent(symbols.join(","))}`);
      const data = await res.json();
      if (!cancelled) setQuotes(data.quotes || []);
    }
    load();
    const id = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [symbols]);

  const equity = book.positions.reduce((sum, position) => {
    const quote = quotes.find((item) => item.symbol === position.symbol);
    return sum + (quote ? quote.price * position.shares : position.avgCost * position.shares);
  }, 0);
  const total = book.cash + equity;
  const pnl = Math.abs(total - STARTING_CASH) < 0.005 ? 0 : total - STARTING_CASH;

  async function trade(side: "buy" | "sell", event: FormEvent) {
    event.preventDefault();
    const ticker = symbol.trim().toUpperCase();
    const qty = Number(shares);
    if (!ticker || !Number.isFinite(qty) || qty <= 0) {
      setMessage("Enter a symbol and a positive share quantity.");
      return;
    }
    const res = await fetch(`/api/market/quote?symbol=${encodeURIComponent(ticker)}`);
    const data = await res.json();
    if (!res.ok || !data.quote) {
      setMessage(data.error || "Could not price that symbol.");
      return;
    }
    const price = data.quote.price as number;
    const resolved = data.quote.symbol as string;

    if (side === "buy") {
      const cost = price * qty;
      if (cost > book.cash) {
        setMessage("Not enough paper cash for that order.");
        return;
      }
      setBook((current) => {
        const existing = current.positions.find((p) => p.symbol === resolved);
        const positions = existing
          ? current.positions.map((p) =>
              p.symbol === resolved
                ? {
                    ...p,
                    avgCost: (p.avgCost * p.shares + cost) / (p.shares + qty),
                    shares: p.shares + qty,
                  }
                : p
            )
          : [...current.positions, { symbol: resolved, shares: qty, avgCost: price }];
        return { cash: current.cash - cost, positions };
      });
      setMessage(`Bought ${qty} ${resolved} at ${money(price, data.quote.currency)}.`);
    } else {
      const existing = book.positions.find((p) => p.symbol === resolved);
      if (!existing || existing.shares < qty) {
        setMessage("You do not own enough shares to sell.");
        return;
      }
      setBook((current) => ({
        cash: current.cash + price * qty,
        positions: current.positions
          .map((p) => (p.symbol === resolved ? { ...p, shares: p.shares - qty } : p))
          .filter((p) => p.shares > 0.0000001),
      }));
      setMessage(`Sold ${qty} ${resolved} at ${money(price, data.quote.currency)}.`);
    }
  }

  function reset() {
    setBook({ cash: STARTING_CASH, positions: [] });
    setMessage("Paper account reset to $100,000 cash.");
  }

  return (
    <div>
      <div className="tv-grid tv-grid-3 mb-4">
        <div className="tv-card">
          <p className="text-gray-400">Cash</p>
          <p className="text-2xl">{money(book.cash)}</p>
        </div>
        <div className="tv-card">
          <p className="text-gray-400">Equity</p>
          <p className="text-2xl">{money(total)}</p>
        </div>
        <div className="tv-card">
          <p className="text-gray-400">Total P&amp;L</p>
          <p className={`text-2xl ${pnl > 0 ? "tv-up" : pnl < 0 ? "tv-down" : ""}`}>{signedMoney(pnl)}</p>
        </div>
      </div>

      <form className="tv-card mb-4 grid gap-3 md:grid-cols-4">
        <input className="tv-input" value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Symbol" />
        <input className="tv-input" value={shares} onChange={(e) => setShares(e.target.value)} placeholder="Shares" />
        <button className="tv-btn" onClick={(e) => void trade("buy", e)}>
          Buy
        </button>
        <button className="tv-btn-light" onClick={(e) => void trade("sell", e)}>
          Sell
        </button>
      </form>
      {message ? <p className="mb-3">{message}</p> : null}

      <div className="overflow-x-auto">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Position</th>
              <th>Shares</th>
              <th>Avg cost</th>
              <th>Last</th>
              <th>P&amp;L</th>
            </tr>
          </thead>
          <tbody>
            {book.positions.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-gray-400">
                  No open positions. Buy a symbol with live prices to start.
                </td>
              </tr>
            ) : (
              book.positions.map((position) => {
                const quote = quotes.find((item) => item.symbol === position.symbol);
                const last = quote?.price ?? position.avgCost;
                const pl = (last - position.avgCost) * position.shares;
                return (
                  <tr key={position.symbol}>
                    <td>
                      <Link href={quoteHref(position.symbol)} className="hover:underline">
                        {position.symbol}
                      </Link>
                    </td>
                    <td>{position.shares}</td>
                    <td>{money(position.avgCost)}</td>
                    <td>
                      {money(last)}{" "}
                      {quote ? <span className={quote.changePercent >= 0 ? "tv-up" : "tv-down"}>{pct(quote.changePercent)}</span> : null}
                    </td>
                    <td className={pl > 0.005 ? "tv-up" : pl < -0.005 ? "tv-down" : ""}>{signedMoney(pl)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <button className="tv-chip mt-4" onClick={reset}>
        Reset paper account
      </button>
    </div>
  );
}
