import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { requireUser, ROLES } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { sendMail, inviteEmail, appBaseUrl } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function updateUser(formData: FormData) {
  'use server';
  const me = await requireUser();
  if (me.role !== 'Admin') throw new Error('Only Admin can update users');
  const id = String(formData.get('id'));
  const role = String(formData.get('role'));
  const active = formData.get('active') === 'on';
  await prisma.user.update({ where: { id }, data: { role, active } });
  await logTrail({ userId: me.id, actorEmail: me.email, action: 'UPDATE', entityType: 'User', entityId: id, details: { role, active } });
  revalidatePath('/admin/users');
}

async function inviteUser(formData: FormData) {
  'use server';
  const me = await requireUser();
  if (me.role !== 'Admin') throw new Error('Only Admin can invite users');
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const role = String(formData.get('role') || 'Auditor');
  if (!email || !email.includes('@')) {
    redirect('/admin/users?err=' + encodeURIComponent('Invalid email address.'));
  }
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
  await prisma.invite.upsert({
    where: { email },
    update: { role, token, expiresAt, acceptedAt: null, invitedById: me.id },
    create: { email, role, token, expiresAt, invitedById: me.id },
  });
  const link = `${appBaseUrl()}/signup?token=${encodeURIComponent(token)}`;
  let sentOk = true;
  try {
    const { subject, text, html } = inviteEmail(email, role, link, me.email);
    await sendMail({ to: email, subject, text, html });
  } catch (err) {
    console.error('[invite] send failed:', err);
    sentOk = false;
  }
  await logTrail({ userId: me.id, actorEmail: me.email, action: 'INVITE', entityType: 'User', entityId: email, details: { role, sent: sentOk } });
  revalidatePath('/admin/users');
  redirect('/admin/users?ok=' + encodeURIComponent(sentOk ? `Invite sent to ${email}.` : `Invite created for ${email} but email delivery failed. Link: ${link}`));
}

async function revokeInvite(formData: FormData) {
  'use server';
  const me = await requireUser();
  if (me.role !== 'Admin') throw new Error('Only Admin can revoke invites');
  const id = String(formData.get('id'));
  await prisma.invite.delete({ where: { id } });
  await logTrail({ userId: me.id, actorEmail: me.email, action: 'REVOKE', entityType: 'Invite', entityId: id });
  revalidatePath('/admin/users');
}

export default async function UsersPage({ searchParams }: { searchParams?: { err?: string; ok?: string } }) {
  let me;
  try { me = await requireUser(); } catch { redirect('/login'); }
  if (me.role !== 'Admin') redirect('/');
  const [users, invites] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
    prisma.invite.findMany({ where: { acceptedAt: null }, orderBy: { createdAt: 'desc' } }),
  ]);
  const flashErr = searchParams?.err;
  const flashOk = searchParams?.ok;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Users &amp; Roles</h1>
      {flashErr && (
        <div className="rounded border border-rose-300 bg-rose-50 text-rose-800 text-sm px-3 py-2">{flashErr}</div>
      )}
      {flashOk && !flashErr && (
        <div className="rounded border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm px-3 py-2">{flashOk}</div>
      )}

      <section className="card p-5">
        <h2 className="font-semibold mb-2">Invite a user</h2>
        <p className="text-sm text-slate-600 mb-3">
          The invitee receives an email with a one-time link to set their own password.
          Invitations expire in 7 days. Users can enrol two-factor authentication after first sign-in
          from <code>/account/security</code>.
        </p>
        <form action={inviteUser} className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[240px]">
            <label className="block text-xs font-medium mb-1 text-slate-600">Email</label>
            <input name="email" type="email" required className="input w-full" placeholder="person@example.com" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-slate-600">Role</label>
            <select name="role" defaultValue="Auditor" className="input">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          </div>
          <button className="btn btn-primary">Send invite</button>
        </form>
      </section>

      {invites.length > 0 && (
        <section className="card p-0 overflow-hidden">
          <div className="px-4 py-2 bg-slate-100 text-sm font-semibold">Pending invitations ({invites.length})</div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50"><tr>
              <th className="text-left px-3 py-2">Email</th>
              <th className="text-left px-3 py-2">Role</th>
              <th className="text-left px-3 py-2">Expires</th>
              <th className="px-3 py-2"></th>
            </tr></thead>
            <tbody>
              {invites.map((i) => (
                <tr key={i.id} className="border-t">
                  <td className="px-3 py-2 font-mono text-xs">{i.email}</td>
                  <td className="px-3 py-2">{i.role}</td>
                  <td className="px-3 py-2 text-xs">{i.expiresAt.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">
                    <form action={revokeInvite}>
                      <input type="hidden" name="id" value={i.id} />
                      <button className="btn btn-ghost text-red-700">Revoke</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="card p-0 overflow-hidden">
        <div className="px-4 py-2 bg-slate-100 text-sm font-semibold">Users ({users.length})</div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50"><tr>
            <th className="text-left px-3 py-2">Email</th>
            <th className="text-left px-3 py-2">Name</th>
            <th className="text-left px-3 py-2">Role</th>
            <th className="text-center px-3 py-2">2FA</th>
            <th className="text-center px-3 py-2">Active</th>
            <th className="px-3 py-2"></th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <form action={updateUser}>
                  <input type="hidden" name="id" value={u.id} />
                  <td className="px-3 py-2 font-mono text-xs">{u.email}</td>
                  <td className="px-3 py-2">{u.name}</td>
                  <td className="px-3 py-2">
                    <select name="role" defaultValue={u.role} className="input">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                  </td>
                  <td className="px-3 py-2 text-center text-xs">{u.totpEnabled ? 'On' : '—'}</td>
                  <td className="px-3 py-2 text-center"><input type="checkbox" name="active" defaultChecked={u.active} /></td>
                  <td className="px-3 py-2 text-right"><button className="btn btn-ghost">Save</button></td>
                </form>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
