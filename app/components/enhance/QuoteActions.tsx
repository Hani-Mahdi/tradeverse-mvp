"use client";

import { useState } from "react";

const WATCHLIST_KEY = "tradeverse.watchlist";

export default function QuoteActions({ symbol }: { symbol: string }) {
  const [note, setNote] = useState("");

  function addToWatchlist() {
    const current = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    if (current.includes(symbol)) {
      setNote(`${symbol} is already on your watchlist.`);
      return;
    }
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify([...current, symbol]));
    setNote(`${symbol} saved to your watchlist.`);
  }

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <button className="tv-btn" onClick={addToWatchlist}>
        Add to watchlist
      </button>
      <a className="tv-btn-light" href="/portfolio">
        Paper trade
      </a>
      {note ? <span>{note}</span> : null}
    </div>
  );
}
