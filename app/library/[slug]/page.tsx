import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { loadArtifact } from '@/lib/artifacts';

export const dynamic = 'force-dynamic';

export default async function ArtifactPage({ params }: { params: { slug: string } }) {
  const a = await loadArtifact(params.slug);
  if (!a) notFound();
  return (
    <div className="space-y-4">
      <div>
        <Link href="/library" className="text-sm text-brand-600">← Library</Link>
        <h1 className="text-2xl font-bold mt-1">{a.entry.title}</h1>
        <div className="text-xs text-slate-500 font-mono">{a.entry.category} · {a.entry.relPath}</div>
      </div>
      <article className="card p-6 prose-md">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{a.content}</ReactMarkdown>
      </article>
    </div>
  );
}
