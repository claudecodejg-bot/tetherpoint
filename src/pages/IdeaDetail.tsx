import { Link, useParams } from 'react-router-dom';
import Hero from '../components/Hero';
import CompanyLogo from '../components/CompanyLogo';
import GiscusThread from '../components/GiscusThread';
import { useData } from '../state/DataContext';
import { formatCurrency } from '../lib/portfolio';
import { BACKGROUNDS } from '../data/backgrounds';

export default function IdeaDetail() {
  const { slug } = useParams();
  const { ideas } = useData();
  const idea = ideas.ideas.find((i) => i.slug === slug);

  if (!idea) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-muted">We can't find that idea.</p>
        <Link to="/ideas" className="link-forest mt-2 inline-block text-sm font-semibold">
          Back to ideas
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Hero
        eyebrow={`${idea.sector} · ${idea.stage}`}
        title={idea.title}
        subtitle={idea.thesis}
        backgroundImage={BACKGROUNDS.ideaDetail}
        right={<CompanyLogo domain={idea.domain} name={idea.title} size={72} className="bg-white/90" />}
      />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-bold">Thesis</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">{idea.thesis}</p>
          {idea.highlights && idea.highlights.length > 0 && (
            <>
              <h3 className="mt-5 font-display text-sm font-semibold uppercase tracking-wide text-muted">
                Highlights
              </h3>
              <ul className="mt-2 space-y-1.5">
                {idea.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-ink/80">
                    <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-camel-500" />
                    {h}
                  </li>
                ))}
              </ul>
            </>
          )}
          {idea.risks && idea.risks.length > 0 && (
            <>
              <h3 className="mt-5 font-display text-sm font-semibold uppercase tracking-wide text-muted">
                Risks
              </h3>
              <ul className="mt-2 space-y-1.5">
                {idea.risks.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-sm text-ink/80">
                    <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    {r}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="card p-6">
          <h3 className="font-display text-base font-semibold">At a glance</h3>
          <dl className="mt-3 space-y-2 text-sm">
            <Row k="Pitcher" v={idea.pitcher} />
            <Row k="Date" v={idea.date} />
            <Row k="Sector" v={idea.sector} />
            <Row k="Stage" v={idea.stage} />
            <Row k="Target size" v={formatCurrency(idea.targetSize)} />
            {idea.domain && <Row k="Domain" v={idea.domain} />}
          </dl>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Partner discussion</h2>
        <GiscusThread term={`idea-${idea.slug}`} />
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line/80 py-1.5 last:border-none">
      <dt className="text-xs uppercase tracking-[0.12em] text-muted">{k}</dt>
      <dd className="font-medium text-ink">{v}</dd>
    </div>
  );
}
