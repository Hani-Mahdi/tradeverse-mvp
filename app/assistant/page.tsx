import TraeAssistant from "../components/enhance/TraeAssistant";

export default function AssistantPage() {
  return (
    <main className="tv-page">
      <section className="tv-section gradient-bg">
        <h1 className="tv-title">TRAE assistant</h1>
        <p className="tv-subtitle">
          Live answers for prices, comparisons, FX conversions, and headlines. Educational use only.
        </p>
        <TraeAssistant />
      </section>
    </main>
  );
}
