import PaperPortfolio from "../components/enhance/PaperPortfolio";

export default function PortfolioPage() {
  return (
    <main className="tv-page">
      <section className="tv-section gradient-bg">
        <h1 className="tv-title">Paper portfolio</h1>
        <p className="tv-subtitle">
          Simulated cash account. Orders fill at the latest live price and stay in this browser.
        </p>
        <PaperPortfolio />
      </section>
    </main>
  );
}
