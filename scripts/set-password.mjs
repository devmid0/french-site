#!/usr/bin/env node
/* يطبع أمر wrangler لتعيين كلمة سر المدرّسة (SHA-256 hash بس، زي الأصلي).
   الاستخدام: node scripts/set-password.mjs "كلمة السر" */
import { createHash } from 'node:crypto';

const password = process.argv[2];
if (!password) {
  console.error('الاستخدام: node scripts/set-password.mjs "كلمة السر"');
  process.exit(1);
}
const hash = createHash('sha256').update(password, 'utf8').digest('hex');
const sql = `INSERT INTO settings (key, value) VALUES ('teacher_pass_hash','${hash}') ON CONFLICT(key) DO UPDATE SET value = excluded.value;`;
console.log('# شغّل الأمر ده:');
console.log(`wrangler d1 execute mme-karima-db --remote --command "${sql}"`);
