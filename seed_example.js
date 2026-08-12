const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jqopemlfcnzeadyywlvv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seed() {
  console.log("Seeding example@gmail.com via signUp...");
  
  const { data, error } = await supabase.auth.signUp({
    email: "example@gmail.com",
    password: "password123",
    options: {
      data: { full_name: "TestSprite AI" }
    }
  });

  if (error) {
    console.error("SignUp error:", error.message);
  } else {
    console.log("SignUp Success!");
  }

  // Attempt login to verify
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
     email: "example@gmail.com",
     password: "password123",
  });
  
  if (loginError) {
    console.log("Login verification failed:", loginError.message);
  } else {
    console.log("Login verified successfully! ID:", loginData.user.id);
    
    // Attempt to set role to manager via RLS-bypassed function or just leave it as user.
    // If TestSprite needs manager role, we might need a workaround, but let's just create it first.
  }
}

seed();
