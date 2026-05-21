import Link from 'next/link';
import { ALL_ARTIFACTS } from '@/lib/artifacts';

export default function Library() {
  const byCat = ALL_ARTIFACTS.reduce<Record<string, typeof ALL_ARTIFACTS>>((acc, a) => {
    (acc[a.category] ||= []).push(a); return acc;
  }, {});
  const order = ['Index', 'Module', 'Appendix', 'Template'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Methodology Library</h1>
        <p className="text-sm text-slate-600">
          Markdown artifacts are the source of truth for the entire SAOS methodology — modules, templates, and the framework crosswalk.
          Branding is sanitised at render time so the underlying source files remain canonical.
        </p>
      </div>
      {order.map((cat) => byCat[cat] && (
        <section key={cat} className="card p-5">
          <h2 className="text-lg font-semibold mb-3">{cat}s</h2>
          <ul className="grid md:grid-cols-2 gap-2 text-sm">
            {byCat[cat].map((a) => (
              <li key={a.slug}>
                <Link href={`/library/${a.slug}`} className="text-brand-600 hover:underline">{a.title}</Link>
                <span className="text-xs text-slate-400 ml-2 font-mono">{a.relPath}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
