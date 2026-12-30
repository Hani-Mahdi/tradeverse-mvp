import CryptoBoard from "../components/enhance/CryptoBoard";
import FxConverter from "../components/enhance/FxConverter";
import MarketMovers from "../components/enhance/MarketMovers";
import SymbolSearch from "../components/enhance/SymbolSearch";

export default function MarketsPage() {
  return (
    <main className="tv-page">
      <section className="tv-section gradient-bg">
        <h1 className="tv-title">Markets</h1>
        <p className="tv-subtitle">Live benchmarks, trending movers, and crypto.</p>
        <div className="tv-card mb-6">
          <SymbolSearch />
        </div>
        <MarketMovers />
      </section>
      <section className="tv-section gradient-bg">
        <h2 className="tv-title">FX converter</h2>
        <p className="tv-subtitle">Live conversion using USD-based reference rates.</p>
        <FxConverter />
      </section>
      <section className="tv-section gradient-bg">
        <h2 className="tv-title">Crypto</h2>
        <CryptoBoard limit={15} />
      </section>
    </main>
  );
}
