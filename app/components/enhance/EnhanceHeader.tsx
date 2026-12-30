import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/markets", label: "Markets" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/news-desk", label: "News" },
  { href: "/assistant", label: "TRAE AI" },
];

export default function EnhanceHeader() {
  return (
    <header className="tv-header">
      <Link href="/" className="text-2xl font-semibold">
        TradeVerse
      </Link>
      <nav>
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      <Link href="/login" className="tv-btn-light">
        Sign in
      </Link>
    </header>
  );
}
