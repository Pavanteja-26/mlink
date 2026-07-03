import { useState } from "react";
import Hero from "../components/Hero";
import ShortenForm from "../components/ShortenForm";
import ResultCard from "../components/ResultCard";
import HistoryPanel from "../components/HistoryPanel";
import { ShortenResponse } from "../types";

/**
 * Home page — hero → shorten form → result card → history panel
 */
export default function HomePage() {
  const [result, setResult] = useState<ShortenResponse | null>(null);

  return (
    <main>
      <Hero />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* Shorten form */}
        <section id="shorten" className="mb-8">
          <ShortenForm onResult={setResult} />
        </section>

        {/* Result card (slides in on success) */}
        {result && (
          <section className="mb-8">
            <ResultCard
              result={result}
              onDismiss={() => setResult(null)}
            />
          </section>
        )}

        {/* Session history */}
        <section id="history">
          <HistoryPanel />
        </section>
      </div>
    </main>
  );
}
