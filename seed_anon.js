const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jqopemlfcnzeadyywlvv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seed() {
  console.log("Seeding test user via signUp...");
  
  // Register user manager@meetinghub.com
  const { data, error } = await supabase.auth.signUp({
    email: "manager@meetinghub.com",
    password: "password123",
    options: {
      data: { full_name: "Manager Test" }
    }
  });

  if (error) {
    console.error("Error creating user:", error.message);
  } else {
    console.log("Sign up response:", data.user ? "Success! user id: " + data.user.id : "No user data");
    console.log("Identity confirmed:", data.user?.identities?.length ? "Yes" : "No");
  }
}

seed();
