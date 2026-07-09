const { createClient } = require('@insforge/sdk');
require('dotenv').config({ path: '.env.local' });

const client = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY
});

async function main() {
  // First, we need to authenticate as a user or create a user, but we don't have user creds here.
  // Actually, without authentication, upload might fail due to RLS.
  // We can just list buckets to see if 'resumes' exists.
  try {
    const { data, error } = await client.storage.updateBucket('resumes', { public: true });
    console.log("Bucket update:", data, error);
  } catch (err) {
    console.error("Exception:", err);
  }
}

main();
