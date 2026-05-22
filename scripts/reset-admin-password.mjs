import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';

const email = '2105080@students.kcau.ac.ke';
const newPassword = process.argv[2] || 'Admin-' + Math.random().toString(36).slice(2, 10) + '-' + Math.random().toString(36).slice(2, 10).toUpperCase();
const hash = bcrypt.hashSync(newPassword, 12);
const p = new PrismaClient();
const u = await p.user.update({
  where: { email },
  data: {
    passwordHash: hash,
    passwordChangedAt: new Date(),
    mustChangePassword: true,
    failedLoginCount: 0,
    lockedUntil: null,
    active: true,
  },
});
const file = path.resolve(process.cwd(), 'admin-credentials.txt');
fs.writeFileSync(file, `SAOS Platform Administrator credentials\n========================================\nCreated:  ${new Date().toISOString()}\nEmail:    ${u.email}\nPassword: ${newPassword}\nLogin:    http://localhost:3000/login\n\nThis file is gitignored. Delete it after you change the password.\n`, 'utf8');
console.log('OK — admin password reset.');
console.log('Email:    ', u.email);
console.log('Password: ', newPassword);
console.log('File:     ', file);
await p.$disconnect();
