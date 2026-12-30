"use client";

import { useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { quotePrice } from "./format";

type Point = { time: number; close: number | null };
type Quote = {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  currency: string;
};

const RANGES = ["1d", "5d", "1mo", "3mo", "1y"] as const;

export default function QuoteChart({ symbol }: { symbol: string }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>("1mo");
  const [points, setPoints] = useState<Point[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/market/chart?symbol=${encodeURIComponent(symbol)}&range=${range}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Chart unavailable");
        if (!cancelled) {
          setPoints(data.points || []);
          setQuote(data.quote || null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Chart unavailable");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [symbol, range]);

  const intraday = range === "1d" || range === "5d";
  const chartData = points
    .filter((p) => p.close != null)
    .map((p) => ({
      label: new Date(p.time * 1000).toLocaleString("en-US", intraday
        ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
        : { month: "short", day: "numeric" }),
      close: p.close as number,
    }));

  return (
    <div className="tv-card">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <p className="text-gray-300 text-sm">{quote?.name || symbol}</p>
          <h2 className="text-3xl font-semibold">{quote ? quotePrice(quote.symbol, quote.price, quote.currency) : symbol}</h2>
          {quote ? (
            <p className={quote.changePercent >= 0 ? "tv-up" : "tv-down"}>
              {quote.changePercent >= 0 ? "▲" : "▼"} {Math.abs(quote.changePercent).toFixed(2)}%
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((item) => (
            <button
              key={item}
              className={`tv-chip ${range === item ? "active" : ""}`}
              onClick={() => setRange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {loading ? <p>Loading chart…</p> : null}
      {error ? <p className="tv-down">{error}</p> : null}
      {!loading && !error ? (
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <XAxis dataKey="label" stroke="#fff" minTickGap={24} />
              <YAxis stroke="#fff" domain={["auto", "auto"]} tickFormatter={(v) => Number(v).toFixed(2)} />
              <Tooltip
                contentStyle={{ background: "#111", border: "1px solid #444" }}
                formatter={(value) => quotePrice(symbol, Number(value), quote?.currency || "USD")}
              />
              <Line type="monotone" dataKey="close" stroke="#ffffff" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </div>
  );
}
