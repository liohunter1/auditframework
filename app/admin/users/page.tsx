import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { requireUser, hashPassword, ROLES } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { sendMail, inviteEmail, appBaseUrl } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

async function createInvite(formData: FormData) {
  'use server';
  const me = await requireUser();
  if (me.role !== 'Admin') throw new Error('Only Admin can issue invites');
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const role = String(formData.get('role') || 'Auditor');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect('/admin/users?err=' + encodeURIComponent('A valid email is required.'));
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect('/admin/users?err=' + encodeURIComponent(`A user with email ${email} already exists.`));
  }
  const priorInvite = await prisma.invite.findUnique({ where: { email } });
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  try {
    if (priorInvite && !priorInvite.acceptedAt) {
      await prisma.invite.update({ where: { id: priorInvite.id }, data: { token, role, expiresAt, invitedById: me.id } });
    } else if (priorInvite && priorInvite.acceptedAt) {
      redirect('/admin/users?err=' + encodeURIComponent(`Invite for ${email} was already accepted.`));
    } else {
      await prisma.invite.create({ data: { email, role, token, expiresAt, invitedById: me.id } });
    }
    const link = `${appBaseUrl()}/signup?invite=${token}`;
    const mail = inviteEmail(email, role, link, me.email);
    await sendMail({ to: email, subject: mail.subject, text: mail.text, html: mail.html });
    await logTrail({ userId: me.id, actorEmail: me.email, action: 'CREATE', entityType: 'Invite', entityId: email, details: { role, expiresAt } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    redirect('/admin/users?err=' + encodeURIComponent(msg));
  }
  revalidatePath('/admin/users');
  redirect('/admin/users?ok=' + encodeURIComponent(`Invitation sent to ${email}`));
}

async function revokeInvite(formData: FormData) {
  'use server';
  const me = await requireUser();
  if (me.role !== 'Admin') throw new Error('Only Admin can revoke invites');
  const id = String(formData.get('id'));
  await prisma.invite.delete({ where: { id } });
  await logTrail({ userId: me.id, actorEmail: me.email, action: 'DELETE', entityType: 'Invite', entityId: id });
  revalidatePath('/admin/users');
}

async function updateUser(formData: FormData) {
  'use server';
  const me = await requireUser();
  if (me.role !== 'Admin') throw new Error('Only Admin can update users');
  const id = String(formData.get('id'));
  const role = String(formData.get('role'));
  const active = formData.get('active') === 'on';
  const newPassword = String(formData.get('newPassword') || '');
  const data: { role: string; active: boolean; passwordHash?: string } = { role, active };
  if (newPassword) data.passwordHash = hashPassword(newPassword);
  await prisma.user.update({ where: { id }, data });
  await logTrail({ userId: me.id, actorEmail: me.email, action: 'UPDATE', entityType: 'User', entityId: id, details: { role, active, passwordReset: !!newPassword } });
  revalidatePath('/admin/users');
}

export default async function UsersPage({ searchParams }: { searchParams?: { err?: string; ok?: string } }) {
  let me;
  try { me = await requireUser(); } catch { redirect('/login'); }
  if (me.role !== 'Admin') redirect('/');
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
  const invites = await prisma.invite.findMany({ where: { acceptedAt: null }, orderBy: { createdAt: 'desc' } });
  const flashErr = searchParams?.err;
  const flashOk = searchParams?.ok;
  const now = new Date();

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
        <h2 className="font-semibold mb-1">Invite a user</h2>
        <p className="text-xs text-slate-500 mb-3">
          The invitee will receive a one-time link to sign up and set their own password.
          Invitations expire after 7 days.
        </p>
        <form action={createInvite} className="grid md:grid-cols-4 gap-2 items-end">
          <div className="md:col-span-2"><label className="label">Email</label><input name="email" type="email" required className="input w-full" /></div>
          <div><label className="label">Role</label>
            <select name="role" defaultValue="Auditor" className="input w-full">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          </div>
          <div><button className="btn btn-primary w-full">Send invite</button></div>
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
              <th className="text-left px-3 py-2">Status</th>
              <th className="px-3 py-2"></th>
            </tr></thead>
            <tbody>
              {invites.map((i) => {
                const expired = i.expiresAt < now;
                return (
                  <tr key={i.id} className="border-t">
                    <td className="px-3 py-2 font-mono text-xs">{i.email}</td>
                    <td className="px-3 py-2">{i.role}</td>
                    <td className="px-3 py-2 text-xs">{i.expiresAt.toISOString().slice(0, 10)}</td>
                    <td className="px-3 py-2 text-xs">{expired ? <span className="text-rose-700">Expired</span> : <span className="text-slate-600">Pending</span>}</td>
                    <td className="px-3 py-2 text-right">
                      <form action={revokeInvite}>
                        <input type="hidden" name="id" value={i.id} />
                        <button className="btn btn-ghost text-xs">Revoke</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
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
            <th className="text-center px-3 py-2">Verified</th>
            <th className="text-center px-3 py-2">Active</th>
            <th className="text-left px-3 py-2">Reset password</th>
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
                  <td className="px-3 py-2 text-center text-xs">{u.emailVerified ? <span className="text-emerald-700">✓</span> : <span className="text-rose-700">✗</span>}</td>
                  <td className="px-3 py-2 text-center"><input type="checkbox" name="active" defaultChecked={u.active} /></td>
                  <td className="px-3 py-2"><input name="newPassword" type="text" placeholder="(leave blank to keep)" className="input" /></td>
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
