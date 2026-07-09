import { createClient } from '@insforge/sdk';
import fs from 'fs';
import path from 'path';

// Read .env.local
const envFile = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf-8');
const env: Record<string, string> = {};
envFile.split('\n').forEach(line => {
  const [key, ...values] = line.split('=');
  if (key && values.length > 0) {
    env[key.trim()] = values.join('=').trim().replace(/^"|"$/g, '');
  }
});

const client = createClient({
  baseUrl: env.NEXT_PUBLIC_INSFORGE_URL,
  anonKey: env.NEXT_PUBLIC_INSFORGE_ANON_KEY
});

async function check() {
  // Use the service role key to bypass RLS for debugging
  const adminClient = createClient({
    baseUrl: env.NEXT_PUBLIC_INSFORGE_URL,
    anonKey: env.INSFORGE_SERVICE_ROLE_KEY
  });

  const { data, error } = await adminClient.database.from('profiles').select('*');
  console.log('Profiles:', data);
  console.log('Error:', error);
}

check();
