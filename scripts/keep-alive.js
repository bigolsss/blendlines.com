#!/usr/bin/env node

/**
 * Keep-alive script for Supabase database
 * Runs a simple query periodically to prevent the database from being suspended due to inactivity
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables from .env.local (fallback for local development)
// In GitHub Actions, these are set as environment variables via secrets
if (require('fs').existsSync('.env.local')) {
  require('dotenv').config({ path: '.env.local' });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function keepAlive() {
  const timestamp = new Date().toISOString();

  console.log(`🔄 [${timestamp}] Pinging Supabase database...`);

  try {
    // First, try a simple health check on the auth endpoint
    // This works even if the database is paused
    const authCheck = await supabase.auth.getSession();

    if (authCheck.error) {
      console.error(`❌ [${timestamp}] Supabase auth check failed:`, authCheck.error.message);
      console.error('   Your Supabase project might be paused. Check https://supabase.com/dashboard');
      return false;
    }

    // Then try to query the tasks table
    const { data, error } = await supabase
      .from('tasks')
      .select('id')
      .limit(1);

    if (error) {
      console.error(`❌ [${timestamp}] Database query failed:`, error.message);
      console.error('   Error code:', error.code);
      console.error('   Hint: Your database might be paused. Resume it from the Supabase dashboard.');
      return false;
    }

    console.log(`✅ [${timestamp}] Database ping successful! Database is active.`);
    console.log(`   Tasks count in sample: ${data.length}`);
    return true;
  } catch (error) {
    console.error(`❌ [${timestamp}] Network error:`, error.message);
    console.error('   Check your internet connection and Supabase URL.');
    if (error.cause) {
      console.error('   Cause:', error.cause.message);
    }
    return false;
  }
}

// Run the keep-alive
keepAlive()
  .then((success) => {
    if (success) {
      console.log('🎉 Keep-alive completed successfully!');
    } else {
      console.log('⚠️  Keep-alive failed. Please check your Supabase status.');
    }
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
