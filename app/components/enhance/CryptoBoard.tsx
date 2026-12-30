"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { compact, money, pct, quoteHref } from "./format";

type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  price: number;
  change24h: number;
  marketCap: number;
};

export default function CryptoBoard({ limit = 8 }: { limit?: number }) {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/market/crypto?limit=${limit}`);
        const data = await res.json();
        if (!res.ok) throw new Error("Crypto board unavailable");
        if (!cancelled) setCoins(data.coins || []);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Crypto board unavailable");
      }
    }
    load();
    const id = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [limit]);

  if (error) return <p className="tv-down">{error}</p>;
  if (!coins.length) return <p className="text-gray-300">Loading crypto markets…</p>;

  return (
    <div className="overflow-x-auto">
      <table className="tv-table">
        <thead>
          <tr>
            <th>Asset</th>
            <th>Price</th>
            <th>24h</th>
            <th>Market cap</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin) => (
            <tr key={coin.id}>
              <td>
                <Link href={quoteHref(`${coin.symbol}-USD`)} className="flex items-center gap-2 hover:underline">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coin.image} alt="" className="w-6 h-6 rounded-full" />
                  <span>
                    {coin.name} <span className="text-gray-400">{coin.symbol}</span>
                  </span>
                </Link>
              </td>
              <td>{money(coin.price)}</td>
              <td className={coin.change24h >= 0 ? "tv-up" : "tv-down"}>{pct(coin.change24h)}</td>
              <td>{compact(coin.marketCap)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
