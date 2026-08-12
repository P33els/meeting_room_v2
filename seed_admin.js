const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jqopemlfcnzeadyywlvv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seed() {
  const email = "admin1@meetinghub.com";
  console.log(`Seeding ${email} via signUp...`);
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password: "password123",
    options: {
      data: { full_name: "Test Admin" }
    }
  });

  if (error) {
    console.error("SignUp error:", error.message);
  } else {
    console.log("SignUp Success!");
  }

  // Attempt login to verify
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
     email,
     password: "password123",
  });
  
  if (loginError) {
    console.log("Login verification failed:", loginError.message);
  } else {
    console.log("Login verified successfully! ID:", loginData.user.id);
  }
}

seed();
