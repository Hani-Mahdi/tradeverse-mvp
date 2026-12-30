export function money(value: number, currency = "USD") {
  if (!Number.isFinite(value)) return "—";
  const digits = Math.abs(value) >= 1 ? 2 : 4;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return value.toFixed(digits);
  }
}

export function pct(value: number) {
  if (!Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function compact(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function quoteHref(symbol: string) {
  return `/quote/${encodeURIComponent(symbol)}`;
}

export function quotePrice(symbol: string, value: number, currency = "USD") {
  if (symbol.endsWith("=X") || symbol.includes("/")) {
    return value.toFixed(4);
  }
  if (symbol.endsWith("=F")) {
    return money(value, currency);
  }
  return money(value, currency);
}

export function signedMoney(value: number) {
  const rounded = Math.abs(value) < 0.005 ? 0 : value;
  return money(rounded);
}
