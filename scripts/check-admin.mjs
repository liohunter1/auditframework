import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const p = new PrismaClient();
const email = '2105080@students.kcau.ac.ke';
const pw = process.argv[2];
const u = await p.user.findUnique({ where: { email } });
if (!u) { console.log('NO USER'); process.exit(); }
console.log('email=', u.email, 'active=', u.active, 'role=', u.role, 'totpEnabled=', u.totpEnabled, 'mustChange=', u.mustChangePassword, 'failed=', u.failedLoginCount, 'locked=', u.lockedUntil);
console.log('hashStart=', u.passwordHash?.slice(0, 7));
if (pw) console.log('compare=', await bcrypt.compare(pw, u.passwordHash));
await p.$disconnect();
