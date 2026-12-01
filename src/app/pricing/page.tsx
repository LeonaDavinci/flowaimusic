import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { COMPARE_ROWS, FAQS, PLANS } from "@/lib/content";
import { PricingCards } from "@/components/PricingCards";
import { CtaBanner } from "@/components/CtaBanner";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "AI Music Pricing — Plans & Credits | Flow AI Music",
  description:
    "Compare Flow AI Music plans: Creator, Pro and Studio. Monthly credits, songs included, monthly song downloads, concurrent generations, stem export, commercial use and team features.",
  path: "/pricing",
  keywords: ["AI music pricing", "AI song generator plans", "AI music subscription", "AI music credits"],
});

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string }>;
}) {
  const { error = "", reason = "" } = await searchParams;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main>
      <JsonLd data={faqSchema} />
      <section className="page-hero">
        <div className="container">
          <div className="crumbs">
            <Link href="/">Home</Link> <span>/</span> <span>Pricing</span>
          </div>
          <span className="eyebrow">Simple pricing</span>
          <h1>Pick a plan. Turn the song in your head into a real one.</h1>
          <p>
            Every paid plan creates full-length songs with monthly credits and
            downloads. Higher tiers add concurrency, exports and team tools.
            Cancel any time.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="container">
          {error ? (
            <div className="auth-error-note" role="alert">
              <strong>Google sign-in failed.</strong> We could not complete the login
              ({error}
              {reason ? ` · ${reason}` : ""}). Please try again — if it keeps failing,
              contact <a href="mailto:support@flowaimusic.com">support@flowaimusic.com</a>.
            </div>
          ) : null}
          <div className="pricing-promo-banner" role="status">
            <span className="pricing-promo-banner__tag">Limited time · 30% off</span>
            <strong>Creator is now $6/month — was $9.</strong>
            <span>Same 2,400 credits and 60 downloads. The discount is applied automatically at checkout, no code needed.</span>
          </div>
          <PricingCards />
          <p style={{ textAlign: "center", margin: "-56px 0 0", fontSize: 13.5, color: "var(--ink-3)" }}>
            All prices in USD, billed monthly. Cancel any time.
          </p>
          <p style={{ textAlign: "center", margin: "16px 0 0", fontSize: 13.5, color: "var(--ink-3)" }}>
            Music is generated with the{" "}
            <Link href="/models">AI Music M1/M2/M3 models via SeeAPI</Link>; music video
            generation on Google Flow is planned. Subscriptions auto-renew until cancelled;
            see the <Link href="/terms">refund terms</Link>.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">Side by side</span>
            <h2 className="section-title">Exactly what you get.</h2>
          </div>
          <div className="compare-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  {PLANS.map((plan) => (
                    <th scope="col" key={plan.id}>{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((value, i) => (
                      <td key={`${row.label}-${i}`}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="faq-title">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">Good to know</span>
            <h2 className="section-title" id="faq-title">Questions, answered.</h2>
          </div>
          <div className="faq-list">
            {FAQS.map((item) => (
              <details className="faq-item" key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Start with the Creator plan."
        subtitle="Sign in with Google, choose a plan from $6/month and start generating full-length AI songs. Cancel any time."
      />
    </main>
  );
}
