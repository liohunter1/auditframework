import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { severity, severityClass } from '@/lib/severity';
import { revalidatePath } from 'next/cache';
import { nextActionableStep, workflowProgress } from '@/lib/workflow';

export const dynamic = 'force-dynamic';

async function updateStatus(formData: FormData) {
  'use server';
  const id = String(formData.get('id'));
  const status = String(formData.get('status'));
  await prisma.engagement.update({ where: { id }, data: { status } });
  revalidatePath(`/engagements/${id}`);
}

async function updateSignoff(formData: FormData) {
  'use server';
  const id = String(formData.get('id'));
  const engagementId = String(formData.get('engagementId'));
  const fieldworkLead = String(formData.get('fieldworkLead') || '') || null;
  const managerName = String(formData.get('managerName') || '') || null;
  const partnerName = String(formData.get('partnerName') || '') || null;
  const status = String(formData.get('status') || 'InProgress');
  await prisma.moduleSignoff.update({
    where: { id },
    data: {
      fieldworkLead, managerName, partnerName, status,
      fieldworkDate: fieldworkLead ? new Date() : null,
      managerDate: managerName ? new Date() : null,
      partnerDate: partnerName ? new Date() : null,
    },
  });
  revalidatePath(`/engagements/${engagementId}`);
}

export default async function EngagementPage({ params }: { params: { id: string } }) {
  const eng = await prisma.engagement.findUnique({
    where: { id: params.id },
    include: {
      findings: true,
      evidence: true,
      remediations: true,
      signoffs: { orderBy: { module: 'asc' } },
    },
  });
  if (!eng) notFound();

  const sevCounts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
  for (const f of eng.findings) {
    const { sev } = severity(f.likelihood, f.impact, f.sensitiveOverlay);
    sevCounts[sev]++;
  }

  const statuses = ['Planning', 'Fieldwork', 'Reporting', 'Retest', 'Closed'];
  const progress = await workflowProgress(eng.id);
  const next = await nextActionableStep(eng.id);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{eng.code}</h1>
          <div className="text-sm text-slate-600">{eng.clientName}</div>
          <div className="text-xs text-slate-500 mt-1">
            {new Date(eng.periodStart).toLocaleDateString()} → {new Date(eng.periodEnd).toLocaleDateString()} ·
            Partner: {eng.partner ?? '—'} · Manager: {eng.manager ?? '—'}
          </div>
        </div>
        <form action={updateStatus} className="flex gap-2 items-center">
          <input type="hidden" name="id" value={eng.id} />
          <select name="status" defaultValue={eng.status} className="input w-40">
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="btn btn-primary">Update</button>
        </form>
      </div>

      {/* Engagement progress bar */}
      <section className="card p-4">
        <div className="flex justify-between items-center text-xs text-slate-600 mb-2">
          <div><b>Engagement progress</b> — {progress.done} / {progress.total} steps complete</div>
          <div>{progress.pct}%</div>
        </div>
        <div className="h-2 w-full bg-slate-200 rounded">
          <div className="h-2 bg-brand-500 rounded transition-all" style={{ width: `${progress.pct}%` }} />
        </div>
      </section>

      {/* Guided Next Action — surfaces the lowest-order incomplete step */}
      {next ? (
        <section className="card p-5 border-l-4 border-brand-500">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <div className="text-xs uppercase text-brand-700 font-semibold tracking-wide">Next action</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-mono text-xs text-slate-500">{next.step.code}</span>
                <h2 className="text-xl font-semibold">{next.step.title}</h2>
                <span className={`pill ${next.engagementStep.status === 'Blocked' ? 'bg-rose-100 text-rose-800' : next.engagementStep.status === 'InReview' ? 'bg-amber-100 text-amber-800' : next.engagementStep.status === 'InProgress' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'}`}>
                  {next.engagementStep.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Module {next.step.module} · Owner role: <b>{next.step.ownerRole}</b>
                {next.step.prerequisites && <> · Requires: <span className="font-mono">{next.step.prerequisites}</span></>}
              </div>
              <p className="text-sm text-slate-700 mt-2">{next.step.description}</p>

              <div className="mt-3 text-xs">
                <b>Checklist:</b> {next.checklistDone} / {next.checklistTotal} done
              </div>
              {next.openItems.length > 0 && (
                <ul className="mt-1 space-y-0.5 text-xs text-slate-600">
                  {next.openItems.slice(0, 5).map((it) => (
                    <li key={it.id}>☐ {it.text}{it.mandatory && <span className="text-rose-600 ml-1">(mandatory)</span>}</li>
                  ))}
                  {next.openItems.length > 5 && <li className="text-slate-500">…and {next.openItems.length - 5} more</li>}
                </ul>
              )}

              {!next.validation.valid && next.validation.reasons.length > 0 && (
                <div className="mt-3 p-2 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <b>Blocking completion:</b>
                  <ul className="list-disc ml-4 mt-1">
                    {next.validation.reasons.slice(0, 4).map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <Link href={`/engagements/${eng.id}/steps/${next.engagementStep.id}`} className="btn btn-primary whitespace-nowrap">
                Open step →
              </Link>
              <Link href={`/engagements/${eng.id}/workflow`} className="btn btn-ghost text-xs whitespace-nowrap">
                View board
              </Link>
              <Link href={`/evidence?engagement=${eng.id}`} className="btn btn-ghost text-xs whitespace-nowrap">
                Add evidence
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="card p-5 border-l-4 border-emerald-500">
          <div className="text-xs uppercase text-emerald-700 font-semibold">All steps complete</div>
          <div className="text-sm text-slate-700 mt-1">
            Workflow execution is finished. Proceed to <Link className="text-brand-700 underline" href={`/engagements/${eng.id}/report`}>reports &amp; exports</Link>.
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(['Critical', 'High', 'Medium', 'Low', 'Info'] as const).map((s) => (
          <div key={s} className="card p-4 text-center">
            <span className={`pill ${severityClass(s)}`}>{s}</span>
            <div className="text-2xl font-bold mt-2">{sevCounts[s] ?? 0}</div>
          </div>
        ))}
      </section>

      <section className="card p-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">Module sign-offs</h2>
          <div className="text-xs text-slate-500">A module is closed only when all three signers are recorded.</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left px-3 py-2">#</th>
                <th className="text-left px-3 py-2">Deliverable</th>
                <th className="text-left px-3 py-2">Fieldwork lead</th>
                <th className="text-left px-3 py-2">Manager</th>
                <th className="text-left px-3 py-2">Partner</th>
                <th className="text-left px-3 py-2">Status</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {eng.signoffs.map((s) => (
                <tr key={s.id} className="border-t">
                  <form action={updateSignoff}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="engagementId" value={eng.id} />
                    <td className="px-3 py-2 font-mono">{s.module}</td>
                    <td className="px-3 py-2">{s.deliverable}</td>
                    <td className="px-3 py-2"><input name="fieldworkLead" defaultValue={s.fieldworkLead ?? ''} className="input" /></td>
                    <td className="px-3 py-2"><input name="managerName" defaultValue={s.managerName ?? ''} className="input" /></td>
                    <td className="px-3 py-2"><input name="partnerName" defaultValue={s.partnerName ?? ''} className="input" /></td>
                    <td className="px-3 py-2">
                      <select name="status" defaultValue={s.status} className="input">
                        <option>InProgress</option>
                        <option>Closed</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-right"><button className="btn btn-ghost">Save</button></td>
                  </form>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <Link className="card p-5 hover:shadow-md" href={`/findings?engagement=${eng.id}`}>
          <div className="text-xs uppercase text-slate-500">Findings</div>
          <div className="text-2xl font-bold mt-1">{eng.findings.length}</div>
        </Link>
        <Link className="card p-5 hover:shadow-md" href={`/evidence?engagement=${eng.id}`}>
          <div className="text-xs uppercase text-slate-500">Evidence items</div>
          <div className="text-2xl font-bold mt-1">{eng.evidence.length}</div>
        </Link>
        <Link className="card p-5 hover:shadow-md" href={`/remediation?engagement=${eng.id}`}>
          <div className="text-xs uppercase text-slate-500">Remediation actions</div>
          <div className="text-2xl font-bold mt-1">{eng.remediations.length}</div>
        </Link>
      </section>

      <section className="grid md:grid-cols-4 gap-3">
        <Link href={`/engagements/${eng.id}/workflow`} className="card p-4 text-center hover:border-brand-500 border">
          <div className="text-sm font-semibold">Workflow board</div>
          <div className="text-xs text-slate-500">20-step Kanban</div>
        </Link>
        <Link href={`/engagements/${eng.id}/risk-register`} className="card p-4 text-center hover:border-brand-500 border">
          <div className="text-sm font-semibold">Risk register</div>
          <div className="text-xs text-slate-500">Inherent &amp; residual</div>
        </Link>
        <Link href={`/engagements/${eng.id}/retest`} className="card p-4 text-center hover:border-brand-500 border">
          <div className="text-sm font-semibold">Retest</div>
          <div className="text-xs text-slate-500">Closure validation</div>
        </Link>
        <Link href={`/engagements/${eng.id}/report`} className="card p-4 text-center hover:border-brand-500 border">
          <div className="text-sm font-semibold">Reports &amp; exports</div>
          <div className="text-xs text-slate-500">PDF/CSV/JSON</div>
        </Link>
      </section>
    </div>
  );
}
