import WatchlistPanel from "../components/enhance/WatchlistPanel";

export default function WatchlistPage() {
  return (
    <main className="tv-page">
      <section className="tv-section gradient-bg">
        <h1 className="tv-title">Watchlist</h1>
        <p className="tv-subtitle">Track symbols in this browser with live last prices.</p>
        <WatchlistPanel />
      </section>
    </main>
  );
}
