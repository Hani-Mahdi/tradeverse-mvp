"use client";

import { FormEvent, useEffect, useState } from "react";

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "CNY", "INR", "MXN"];

export default function FxConverter() {
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState("");

  async function convert(event?: FormEvent) {
    event?.preventDefault();
    setError("");
    try {
      const params = new URLSearchParams({ amount, from, to });
      const res = await fetch(`/api/market/fx?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Conversion failed");
      setResult(
        `${Number(data.amount).toLocaleString("en-US")} ${data.from} = ${Number(data.result).toLocaleString("en-US", { maximumFractionDigits: 4 })} ${data.to}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed");
    }
  }

  useEffect(() => {
    void convert();
    // Initial conversion only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <form onSubmit={convert} className="tv-card" id="fx">
      <div className="tv-grid tv-grid-3">
        <input className="tv-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <select className="tv-input" value={from} onChange={(e) => setFrom(e.target.value)}>
          {CURRENCIES.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
        <select className="tv-input" value={to} onChange={(e) => setTo(e.target.value)}>
          {CURRENCIES.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
      </div>
      <button className="tv-btn mt-3" type="submit">
        Convert
      </button>
      {result ? <p className="mt-3 text-xl">{result}</p> : null}
      {error ? <p className="tv-down mt-2">{error}</p> : null}
    </form>
  );
}
