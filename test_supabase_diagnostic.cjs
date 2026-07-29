const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function diagnose() {
  const { data: projects } = await supabase.from('projects').select('id, title, status, contractor_id, owner_id');
  console.log('PROJECTS:', JSON.stringify(projects, null, 2));
  const { data: profiles } = await supabase.from('profiles').select('id, full_name, role');
  console.log('PROFILES:', JSON.stringify(profiles, null, 2));
}
diagnose();
