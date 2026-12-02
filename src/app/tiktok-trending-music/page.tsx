import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL, TRACKS, type Track } from "@/lib/content";
import { JsonLd } from "@/components/JsonLd";
import { CtaBanner } from "@/components/CtaBanner";
import { TrackCard } from "@/components/TrackCard";
import { SongTags } from "@/components/SongTags";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "TikTok Trending Music — Real AI-Generated Examples & Copyable Prompts | Flow AI Music",
  description:
    "Six real AI-generated tracks mapped to the TikTok trend formats they fit: dance challenges, sports edits, night-drive aesthetics, comedy sketches and more. Hear each one and copy the exact prompt.",
  path: "/tiktok-trending-music",
  type: "article",
  keywords: [
    "TikTok trending music",
    "TikTok trending sounds",
    "AI generated TikTok music examples",
    "TikTok sound prompts",
    "viral TikTok audio maker",
  ],
});

type TrendCase = {
  format: string;
  headline: string;
  why: string[];
  track: Track;
  recipe: { label: string; value: string }[];
};

const CASES: TrendCase[] = [
  {
    format: "Dance & challenge trends",
    headline: "A bounce you can move to on the first beat",
    why: [
      "Challenge videos need a rhythm with a clear pulse — dancers sync moves to beats, not melodies, so the drums should be the loudest thing you hear.",
      "A cheeky vocal hook gives viewers something to lip-sync or caption without needing full lyrics.",
    ],
    track: TRACKS.find((t) => t.id === "two-left-feet")!,
    recipe: [
      { label: "Style", value: "Dancehall-tinged hip-hop" },
      { label: "Tempo", value: "102 BPM" },
      { label: "Hook", value: "Cheeky short vocal phrase" },
      { label: "Vocals", value: "Rap / vocal hook" },
    ],
  },
  {
    format: "Sports, gym & movement edits",
    headline: "A restless breakbeat that matches quick cuts",
    why: [
      "Fast-cut edit trends move on every beat change, so an irregular breakbeat gives you more natural cut points than a straight four-on-the-floor loop.",
      "Chopped vocal textures add human energy without a lyric competing with on-screen text.",
    ],
    track: TRACKS.find((t) => t.id === "signal-fires")!,
    recipe: [
      { label: "Style", value: "Glitch electronic / big-beat" },
      { label: "Tempo", value: "132 BPM" },
      { label: "Drop", value: "Bright supersaw at the release" },
      { label: "Vocals", value: "Chopped textures only" },
    ],
  },
  {
    format: "Night-drive & aesthetic edits",
    headline: "Synthwave motion for cinematic B-roll",
    why: [
      "Aesthetic edit trends run long, slow camera moves over steady motion — an arpeggiated bassline supplies constant forward drive with no sudden jumps.",
      "The neon, night-time mood pairs naturally with city, car and rain footage, which is most of what the format uses.",
    ],
    track: TRACKS.find((t) => t.id === "neon-cartography")!,
    recipe: [
      { label: "Style", value: "Synthwave / retrowave" },
      { label: "Tempo", value: "118 BPM" },
      { label: "Texture", value: "Arpeggiated bass, analog leads" },
      { label: "Vocals", value: "None — instrumental" },
    ],
  },
  {
    format: "Comedy & storytime trends",
    headline: "A quirky groove that carries the punchline",
    why: [
      "Storytime and comedy sketches need music that sets a tone without stealing attention — a toy-piano hook is memorable but leaves the joke in your hands.",
      "A mid-tempo 90 BPM pocket gives editors room to cut on words instead of fighting the drums.",
    ],
    track: TRACKS.find((t) => t.id === "cardboard-kingdom")!,
    recipe: [
      { label: "Style", value: "Playful boom-bap hip-hop" },
      { label: "Tempo", value: "90 BPM" },
      { label: "Signature", value: "Toy piano sample" },
      { label: "Vocals", value: "Rap / spoken" },
    ],
  },
  {
    format: "Feel-good & lifestyle trends",
    headline: "A hopeful chorus built for montages",
    why: [
      "Lifestyle and reset-day montages ride an emotional lift — a clear hopeful chorus gives the edit a natural peak to build toward.",
      "Hand claps and acoustic textures read as authentic on a phone speaker, which is where most TikTok audio is judged.",
    ],
    track: TRACKS.find((t) => t.id === "paper-planes")!,
    recipe: [
      { label: "Style", value: "Acoustic indie pop" },
      { label: "Tempo", value: "104 BPM" },
      { label: "Peak", value: "Hopeful, open chorus" },
      { label: "Vocals", value: "Female lead" },
    ],
  },
  {
    format: "Slow aesthetic & voiceover beds",
    headline: "A low-lit bed that stays under the voice",
    why: [
      "Text-on-screen storytelling and POVs need a bed, not a lead — a slow 84 BPM pocket sits under narration instead of competing with it.",
      "The intimate, smoky mood is the sound of the late-night aesthetic trend, and it loops cleanly because the dynamics barely change.",
    ],
    track: TRACKS.find((t) => t.id === "velvet-detour")!,
    recipe: [
      { label: "Style", value: "Late-night R&B / slow jam" },
      { label: "Tempo", value: "84 BPM" },
      { label: "Texture", value: "Fretless bass, soft kit" },
      { label: "Vocals", value: "Male lead, breathy" },
    ],
  },
];

const HOOK_POINTS = [
  {
    title: "The first two seconds decide everything",
    text: "TikTok viewers keep or skip a clip almost instantly. Trending sounds front-load their strongest element — a bass hit, a vocal chop, a clap — instead of building toward it.",
  },
  {
    title: "It loops without a seam",
    text: "Clips get watched three or four times. A sound whose ending flows back into its beginning stops the repetition from becoming irritating, which keeps completion rate high.",
  },
  {
    title: "It leaves room for voice and text",
    text: "Most trend videos carry spoken commentary or on-screen captions. Beds with even dynamics and no busy melody let speech stay intelligible while the sound does the mood work.",
  },
  {
    title: "It is recognisable in one note",
    text: "A trend sound works because people recognise it immediately — a toy-piano hook, a supersaw stab, a signature bounce. Describe one distinctive element in the prompt and the model will build around it.",
  },
];

const FAQS = [
  {
    q: "Are these real AI-generated tracks?",
    a: "Yes. Every track on this page was generated with Flow AI Music from the prompt shown, at the model's default length. The audio, prompt and settings are the real take — press play on any card to hear it.",
  },
  {
    q: "Can a generated track actually trend on TikTok?",
    a: "Trends are driven by usage, not origin. A sound trends when it fits a format, loops cleanly and is easy to reuse — all properties you can engineer in a prompt. What a generator cannot do is force adoption; posting consistently with the sound is what spreads it.",
  },
  {
    q: "How do I use these prompts for my own video?",
    a: "Copy the recipe card for the trend format that matches your edit, paste the prompt into the studio, and adjust one variable — tempo, instrument or mood — so your sound is distinct rather than identical to the example.",
  },
  {
    q: "Can I use these tracks commercially in TikTok videos?",
    a: "Paid Flow AI Music plans include a commercial use licence. Check the terms for exact scope, especially for branded content or promoted posts.",
  },
  {
    q: "What length should I generate for a TikTok sound?",
    a: "The model produces a full-length track; editors normally take a 7–15 second slice with a steady groove and a clean cut point. Generate the full track, then loop your favourite section in the editor.",
  },
];

export default function TikTokTrendingMusicPage() {
  const pageUrl = `${SITE_URL}/tiktok-trending-music`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "TikTok trending music — real AI-generated examples and copyable prompts",
    description: metadata.description ?? undefined,
    author: { "@type": "Organization", name: "Flow AI Music" },
    publisher: { "@type": "Organization", name: "Flow AI Music" },
    mainEntityOfPage: pageUrl,
    datePublished: "2026-12-02",
    dateModified: "2026-12-02",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Music for creators", item: `${SITE_URL}/features` },
      { "@type": "ListItem", position: 3, name: "TikTok trending music examples", item: pageUrl },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AI-generated TikTok trend sound examples",
    itemListElement: CASES.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${c.track.title} — ${c.format}`,
      url: `${SITE_URL}/songs/${c.track.id}`,
    })),
  };

  return (
    <main>
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={itemListSchema} />

      {/* ------------------------------------------------------------ hero */}
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="container">
          <p className="eyebrow">TikTok sound trends</p>
          <h1>TikTok trending music, decoded — six real AI tracks you can copy.</h1>
          <p className="section-sub">
            Every trend sound shares the same anatomy: an instant hook, a clean loop and room for
            voice. Below, six real Flow AI Music generations are mapped to the trend formats they
            fit. Press play on any card, then copy the exact prompt and make your own version.
          </p>
          <div className="section-actions">
            <Link href="/studio" className="btn btn-primary">
              Open the studio
            </Link>
            <Link href="/ai-music-for-tiktok" className="btn btn-ghost">
              Read the full TikTok guide
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- anatomy */}
      <section className="section section--tint">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">What makes a sound trend on TikTok</h2>
            <p className="section-sub">
              Four properties, all of which you can ask for in plain language.
            </p>
          </div>
          <div className="track-grid">
            {HOOK_POINTS.map((p) => (
              <article className="plan-card" key={p.title}>
                <h3 className="plan-name">{p.title}</h3>
                <p className="plan-blurb">{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- trend cases */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Six real tracks, six trend formats</h2>
            <p className="section-sub">
              Each case pairs one trend format with a real generated take, the reason it works, and
              a recipe you can copy. Every prompt was submitted as plain text — no music theory
              needed.
            </p>
          </div>

          {CASES.map((c) => (
            <article className="tt-case" key={c.track.id} id={c.track.id}>
              <div className="tt-case-copy">
                <p className="eyebrow">{c.format}</p>
                <h3>{c.headline}</h3>
                <ul className="tt-why">
                  {c.why.map((w) => (
                    <li key={w.slice(0, 24)}>{w}</li>
                  ))}
                </ul>
                <SongTags
                  tags={c.recipe}
                  summary={`${c.track.prompt} — ${c.track.style} · ${c.track.bpm} BPM · generated with Flow AI Music (flowaimusic.com)`}
                />
                <Link href={`/songs/${c.track.id}`} className="tt-case-link">
                  Full breakdown of “{c.track.title}” →
                </Link>
              </div>
              <div className="tt-case-card">
                <TrackCard track={c.track} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------- workflow */}
      <section className="section section--tint">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">From prompt to posted sound</h2>
            <p className="section-sub">A four-step loop you can run for any trend format.</p>
          </div>
          <div className="track-grid">
            {[
              {
                n: "1",
                t: "Copy a recipe",
                x: "Pick the trend format that matches your edit and copy its prompt card above.",
              },
              {
                n: "2",
                t: "Make it yours",
                x: "Change one variable — tempo, instrument or mood — so your sound is distinct in the feed.",
              },
              {
                n: "3",
                t: "Cut the loop",
                x: "Take a 7–15 second slice with an even groove and a clean beat to cut on.",
              },
              {
                n: "4",
                t: "Post with the sound",
                x: "Reuse the same sound across a series — repetition is what turns a track into a trend.",
              },
            ].map((s) => (
              <article className="plan-card" key={s.n}>
                <span className="tt-step">{s.n}</span>
                <h3 className="plan-name">{s.t}</h3>
                <p className="plan-blurb">{s.x}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- faq */}
      <section className="section">
        <div className="container faq-wrap">
          <div className="section-head">
            <h2 className="section-title">Common questions</h2>
          </div>
          {FAQS.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBanner
        title="Make the sound the next trend runs on."
        subtitle="Describe the hook in one sentence, hear a full-length track back, and reuse it across your whole series."
      />
    </main>
  );
}
