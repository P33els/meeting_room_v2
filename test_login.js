const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jqopemlfcnzeadyywlvv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testLogin() {
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
     email: "manager@meetinghub.com",
     password: "password123",
  });
  
  if (loginError) {
    console.log("Login failed:", loginError.message);
  } else {
    console.log("Login verified successfully!", loginData.user.id);
  }
}

testLogin();
