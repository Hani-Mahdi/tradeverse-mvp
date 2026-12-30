import Link from "next/link";
import NewsDesk from "../../components/enhance/NewsDesk";
import QuoteChart from "../../components/enhance/QuoteChart";
import QuoteActions from "../../components/enhance/QuoteActions";

export default async function QuotePage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol: raw } = await params;
  const symbol = decodeURIComponent(raw);

  return (
    <main className="tv-page">
      <section className="tv-section gradient-bg">
        <p className="text-center mb-3">
          <Link href="/markets" className="underline">
            Back to markets
          </Link>
        </p>
        <h1 className="tv-title">{symbol}</h1>
        <p className="tv-subtitle">Live quote, range chart, and related headlines.</p>
        <QuoteChart symbol={symbol} />
        <div className="mt-4">
          <QuoteActions symbol={symbol} />
        </div>
      </section>
      <section className="tv-section gradient-bg">
        <h2 className="tv-title">Related news</h2>
        <NewsDesk initialCategory="general" initialSymbol={symbol} />
      </section>
    </main>
  );
}
