import Link from "next/link";
import CryptoBoard from "./CryptoBoard";
import MarketMovers from "./MarketMovers";
import NewsDesk from "./NewsDesk";
import SymbolSearch from "./SymbolSearch";
import TraeAssistant from "./TraeAssistant";
import WatchlistPanel from "./WatchlistPanel";

export default function HomeExtras() {
  return (
    <div>
      <section className="tv-section gradient-bg" id="explore">
        <h2 className="tv-title">
          <span className="tv-kicker">NEW</span> Explore live markets
        </h2>
        <p className="tv-subtitle">
          Search a symbol, scan benchmarks, and keep a watchlist. These tools use live quotes and work
          alongside the original TradeVerse homepage.
        </p>
        <div className="tv-grid tv-grid-2">
          <div className="tv-card">
            <h3 className="text-2xl mb-3">Symbol search</h3>
            <SymbolSearch />
          </div>
          <div className="tv-card">
            <h3 className="text-2xl mb-3">Quick links</h3>
            <div className="flex flex-wrap gap-2">
              <Link href="/markets" className="tv-btn">Markets board</Link>
              <Link href="/watchlist" className="tv-btn">Watchlist</Link>
              <Link href="/portfolio" className="tv-btn">Paper portfolio</Link>
              <Link href="/news-desk" className="tv-btn">News desk</Link>
              <Link href="/assistant" className="tv-btn">TRAE assistant</Link>
            </div>
            <p className="text-gray-300 mt-4">
              Paper trading starts with $100,000 in simulated cash and fills at live prices. Nothing here
              is a real brokerage order.
            </p>
          </div>
        </div>
      </section>

      <section className="tv-section gradient-bg">
        <h2 className="tv-title">
          <span className="tv-kicker">LIVE</span> Market board
        </h2>
        <p className="tv-subtitle">Benchmarks and trending names refresh from live market data.</p>
        <MarketMovers />
      </section>

      <section className="tv-section gradient-bg">
        <h2 className="tv-title">Watchlist</h2>
        <p className="tv-subtitle">Saved in this browser. Add or remove symbols and prices update automatically.</p>
        <WatchlistPanel />
      </section>

      <section className="tv-section gradient-bg">
        <h2 className="tv-title">Crypto tape</h2>
        <p className="tv-subtitle">Top coins by market cap, with 24-hour change.</p>
        <CryptoBoard />
      </section>

      <section className="tv-section gradient-bg" id="trae-live">
        <h2 className="tv-title">
          TRAE AI <span className="text-lg align-top">✦</span>
        </h2>
        <p className="tv-subtitle">
          Ask in plain language. TRAE answers with live prices, comparisons, FX conversions, and headlines.
        </p>
        <TraeAssistant />
      </section>

      <section className="tv-section gradient-bg">
        <h2 className="tv-title">News desk</h2>
        <p className="tv-subtitle">Filter live headlines by market, crypto, forex, or a ticker.</p>
        <NewsDesk />
      </section>
    </div>
  );
}
