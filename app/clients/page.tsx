import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireUser, canCreateClient } from '@/lib/auth';
import { logTrail } from '@/lib/trail';

export const dynamic = 'force-dynamic';

async function createClient(formData: FormData) {
  'use server';
  const user = await requireUser();
  if (!canCreateClient(user.role)) throw new Error('FORBIDDEN');
  const code = String(formData.get('code') || '').trim().toUpperCase();
  const name = String(formData.get('name') || '').trim();
  const sector = String(formData.get('sector') || '').trim() || null;
  const contactEmail = String(formData.get('contactEmail') || '').trim() || null;
  if (!code || !name) return;
  const c = await prisma.client.create({
    data: { code, name, sector, contactEmail, jurisdiction: 'KE' },
  });
  await logTrail({ userId: user.id, actorEmail: user.email, action: 'CREATE', entityType: 'Client', entityId: c.id, clientId: c.id, details: { code, name } });
  redirect(`/clients/${c.id}`);
}

export default async function ClientsPage() {
  let user;
  try { user = await requireUser(); } catch { redirect('/login'); }
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { engagements: true, findings: true, risks: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-sm text-slate-600">Multi-tenant client portfolio. Each engagement is scoped to one client.</p>
        </div>
      </div>

      {canCreateClient(user.role) && (
        <section className="card p-5">
          <h2 className="text-lg font-semibold mb-3">New client</h2>
          <form action={createClient} className="grid md:grid-cols-4 gap-3">
            <div><label className="label">Code</label><input name="code" required className="input w-full" placeholder="CLT-XYZ" /></div>
            <div><label className="label">Name</label><input name="name" required className="input w-full" placeholder="Sample SACCO Society Ltd" /></div>
            <div><label className="label">Sector</label><input name="sector" className="input w-full" defaultValue="SACCO" /></div>
            <div><label className="label">Contact email</label><input name="contactEmail" type="email" className="input w-full" /></div>
            <div className="md:col-span-4"><button className="btn btn-primary">Create client</button></div>
          </form>
        </section>
      )}

      <section className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-3 py-2">Code</th>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Sector</th>
              <th className="text-right px-3 py-2">Engagements</th>
              <th className="text-right px-3 py-2">Findings</th>
              <th className="text-right px-3 py-2">Risks</th>
              <th className="text-left px-3 py-2">Created</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 && <tr><td colSpan={7} className="text-center text-slate-500 py-6">No clients yet.</td></tr>}
            {clients.map((c) => (
              <tr key={c.id} className="border-t hover:bg-slate-50">
                <td className="px-3 py-2 font-mono">
                  <Link href={`/clients/${c.id}`} className="text-brand-700 hover:underline">{c.code}</Link>
                </td>
                <td className="px-3 py-2">{c.name}</td>
                <td className="px-3 py-2">{c.sector ?? '—'}</td>
                <td className="px-3 py-2 text-right">{c._count.engagements}</td>
                <td className="px-3 py-2 text-right">{c._count.findings}</td>
                <td className="px-3 py-2 text-right">{c._count.risks}</td>
                <td className="px-3 py-2 text-xs text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
