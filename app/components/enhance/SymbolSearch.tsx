"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { quoteHref } from "./format";

type Hit = { symbol: string; name: string; type: string; exchange: string };

export default function SymbolSearch({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 1) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/market/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        setResults(data.results || []);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (results[0]) {
      window.location.href = quoteHref(results[0].symbol);
    } else if (query.trim()) {
      window.location.href = quoteHref(query.trim().toUpperCase());
    }
  }

  return (
    <div>
      <form onSubmit={onSubmit}>
        <input
          className="tv-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search AAPL, gold, bitcoin, EURUSD…"
          aria-label="Search symbols"
        />
      </form>
      {loading ? <p className="mt-2 text-sm text-gray-300">Searching…</p> : null}
      {results.length > 0 ? (
        <ul className={`mt-3 ${compact ? "max-h-56 overflow-auto" : ""}`}>
          {results.map((hit) => (
            <li key={`${hit.symbol}-${hit.exchange}`} className="border-b border-[#3a3a3a]">
              <Link href={quoteHref(hit.symbol)} className="flex justify-between gap-3 py-2 hover:underline">
                <span>
                  <strong>{hit.symbol}</strong> · {hit.name}
                </span>
                <span className="text-gray-400 text-sm">{hit.exchange || hit.type}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
