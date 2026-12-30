"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { pct, quoteHref, quotePrice } from "./format";

type Quote = {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  currency: string;
};

export default function MarketMovers() {
  const [benchmarks, setBenchmarks] = useState<Quote[]>([]);
  const [gainers, setGainers] = useState<Quote[]>([]);
  const [losers, setLosers] = useState<Quote[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/market/movers");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load movers");
        if (!cancelled) {
          setBenchmarks(data.benchmarks || []);
          setGainers(data.gainers || []);
          setLosers(data.losers || []);
          setLoaded(true);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load movers");
      }
    }
    load();
    const id = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (error) return <p className="tv-down">{error}</p>;

  return (
    <div className="tv-grid tv-grid-2">
      <div>
        <h3 className="text-xl mb-3">Benchmarks</h3>
        <div className="tv-grid tv-grid-2">
          {benchmarks.map((item) => (
            <Link key={item.symbol} href={quoteHref(item.symbol)} className="tv-card block hover:border-white">
              <p className="text-sm text-gray-300">{item.name}</p>
              <p className="text-xl font-semibold">{quotePrice(item.symbol, item.price, item.currency)}</p>
              <p className={item.changePercent >= 0 ? "tv-up" : "tv-down"}>{pct(item.changePercent)}</p>
            </Link>
          ))}
        </div>
      </div>
      <div className="tv-grid gap-4">
        <MoverList title="Trending gainers" items={gainers} loaded={loaded} />
        <MoverList
          title="Trending laggards"
          items={losers}
          loaded={loaded}
          empty="No declining names in the current trending list."
        />
      </div>
    </div>
  );
}

function MoverList({
  title,
  items,
  loaded,
  empty = "No names to show.",
}: {
  title: string;
  items: Quote[];
  loaded: boolean;
  empty?: string;
}) {
  return (
    <div className="tv-card">
      <h3 className="text-xl mb-2">{title}</h3>
      {!loaded ? <p className="text-gray-400">Loading live movers…</p> : null}
      {loaded && items.length === 0 ? <p className="text-gray-400">{empty}</p> : null}
      <ul>
        {items.map((item) => (
          <li key={item.symbol} className="flex justify-between py-2 border-b border-[#3a3a3a]">
            <Link href={quoteHref(item.symbol)} className="hover:underline">
              {item.symbol}
            </Link>
            <span className={item.changePercent >= 0 ? "tv-up" : "tv-down"}>{pct(item.changePercent)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
