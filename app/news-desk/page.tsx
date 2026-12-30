import NewsDesk from "../components/enhance/NewsDesk";

export default function NewsDeskPage() {
  return (
    <main className="tv-page">
      <section className="tv-section gradient-bg">
        <h1 className="tv-title">News desk</h1>
        <p className="tv-subtitle">Live headlines for markets, crypto, forex, tech, or a single symbol.</p>
        <NewsDesk />
      </section>
    </main>
  );
}
