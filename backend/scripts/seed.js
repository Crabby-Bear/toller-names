import 'dotenv/config';
import argon2 from 'argon2';
import db from '../src/db.js';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme';
const USER1_PASSWORD = process.env.USER1_PASSWORD || 'changeme';
const USER2_PASSWORD = process.env.USER2_PASSWORD || 'changeme';

if (!process.env.ADMIN_PASSWORD) console.warn('⚠️  ADMIN_PASSWORD not set, using default "changeme"');
if (!process.env.USER1_PASSWORD) console.warn('⚠️  USER1_PASSWORD not set, using default "changeme"');
if (!process.env.USER2_PASSWORD) console.warn('⚠️  USER2_PASSWORD not set, using default "changeme"');

const accounts = [
  { email: 'admin@tollernames.local', name: 'Admin', role: 'admin', password: ADMIN_PASSWORD },
  { email: 'user1@tollernames.local', name: 'Jeremy', role: 'user', password: USER1_PASSWORD },
  { email: 'user2@tollernames.local', name: 'Sarah', role: 'user', password: USER2_PASSWORD },
];

for (const account of accounts) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(account.email);
  if (existing) {
    console.log(`⏭️  Skipping ${account.email} (already exists)`);
    continue;
  }

  const hash = await argon2.hash(account.password);
  db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)').run(
    account.email,
    hash,
    account.name,
    account.role
  );
  console.log(`✅ Created ${account.role}: ${account.email} (${account.name})`);
}

console.log('\n🐾 Seeding complete!');
console.log('Login at /login with:');
console.log('  admin@tollernames.local / [ADMIN_PASSWORD]');
console.log('  user1@tollernames.local / [USER1_PASSWORD]');
console.log('  user2@tollernames.local / [USER2_PASSWORD]');
