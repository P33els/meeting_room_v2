const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jqopemlfcnzeadyywlvv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testQuery() {
  console.log("Testing query...");
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      room:rooms(id, name, location, floor),
      user:profiles!bookings_user_id_fkey(id, full_name, avatar_url),
      approver:profiles!bookings_approved_by_fkey(id, full_name)
    `)
    .limit(1);

  if (error) {
    console.error("Query Error:", JSON.stringify(error, null, 2));
  } else {
    console.log("Query Success:", data);
  }
}

testQuery();
