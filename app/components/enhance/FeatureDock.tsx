"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/markets", label: "Markets" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/portfolio", label: "Paper trade" },
  { href: "/assistant", label: "Ask TRAE" },
];

export default function FeatureDock() {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <div className="tv-dock" aria-label="TradeVerse tools">
      {ITEMS.map((item) => (
        <Link key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
    </div>
  );
}
