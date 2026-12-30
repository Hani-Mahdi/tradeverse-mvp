"use client";

import { useEffect, useState } from "react";

type NewsItem = {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  datetime: number;
};

const CATEGORIES = [
  { id: "general", label: "Markets" },
  { id: "crypto", label: "Crypto" },
  { id: "forex", label: "Forex" },
  { id: "tech", label: "Tech" },
];

export default function NewsDesk({
  initialCategory = "general",
  initialSymbol = "",
}: {
  initialCategory?: string;
  initialSymbol?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [symbol, setSymbol] = useState(initialSymbol);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ category });
        if (symbol.trim()) params.set("symbol", symbol.trim());
        const res = await fetch(`/api/market/news?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "News unavailable");
        if (!cancelled) {
          setNews(data.news || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "News unavailable");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [category, symbol]);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            className={`tv-chip ${category === item.id ? "active" : ""}`}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <input
        className="tv-input mb-4"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
        placeholder="Optional: filter by symbol, e.g. AAPL"
      />
      {loading ? <p>Loading headlines…</p> : null}
      {error ? <p className="tv-down">{error}</p> : null}
      <div className="tv-grid tv-grid-2">
        {news.map((item) => (
          <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className="tv-card block hover:border-white">
            <p className="text-sm text-gray-400 mb-2">
              {item.source} · {new Date(item.datetime * 1000).toLocaleString()}
            </p>
            <h3 className="text-lg font-semibold mb-2">{item.headline}</h3>
            <p className="text-gray-300 text-sm">{item.summary.slice(0, 180)}{item.summary.length > 180 ? "…" : ""}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
