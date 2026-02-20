/**
 * User Seeder (assignment requirement)
 * Inserts a known test user into the database so you can log in and verify
 * that "validate credentials from the database" works.
 * Run once: npm run seed (or use npm run dev to seed then start the server)
 */

import bcrypt from 'bcrypt';
import supabase from './supabaseClient';

const SEED_EMAIL = 'user@example.com';
const SEED_PASSWORD = 'password123';

async function seedUser() {
  try {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', SEED_EMAIL)
      .maybeSingle();

    if (existing) {
      console.log('Seeder: User already exists. Use this to log in:');
      console.log(`  Email: ${SEED_EMAIL}`);
      console.log(`  Password: ${SEED_PASSWORD}`);
      return;
    }

    const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 10);
    const { error } = await supabase
      .from('users')
      .insert([{ email: SEED_EMAIL, password: hashedPassword }]);

    if (error) {
      console.error('Seeder error:', error.message);
      process.exit(1);
    }

    console.log('Seeder: User created. Use these credentials to log in:');
    console.log(`  Email: ${SEED_EMAIL}`);
    console.log(`  Password: ${SEED_PASSWORD}`);
  } catch (err) {
    console.error('Seeder error:', err);
    process.exit(1);
  }
}

seedUser();
