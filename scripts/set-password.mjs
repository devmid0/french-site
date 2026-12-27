#!/usr/bin/env node
/* يطبع أمر wrangler لتعيين كلمة سر المدرّسة أو الأونر (PBKDF2-SHA256).
   الاستخدام:
     node scripts/set-password.mjs "كلمة السر"
     node scripts/set-password.mjs --owner "كلمة سر الأونر" */
import { pbkdf2Sync, randomBytes } from 'node:crypto';

const args = process.argv.slice(2);
const isOwner = args[0] === '--owner';
const password = isOwner ? args[1] : args[0];
if (!password) {
  console.error('الاستخدام: node scripts/set-password.mjs [--owner] "كلمة السر"');
  process.exit(1);
}
const salt = randomBytes(16).toString('hex');
const derived = pbkdf2Sync(password, salt, 60000, 32, 'sha256').toString('hex');
const hash = `pbkdf2$${salt}$${derived}`;
const key = isOwner ? 'owner_pass_hash' : 'teacher_pass_hash';
const sql = `INSERT INTO settings (key, value) VALUES ('${key}','${hash}') ON CONFLICT(key) DO UPDATE SET value = excluded.value;`;
console.log(`npx wrangler d1 execute mme-karima-db --remote --command "${sql}"`);
