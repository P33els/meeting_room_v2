const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jqopemlfcnzeadyywlvv.supabase.co";
// Using the service role key to bypass email confirmation
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seed() {
  console.log("Seeding test user...");
  
  // Create user example@gmail.com
  const { data: user, error } = await supabase.auth.admin.createUser({
    email: "example@gmail.com",
    password: "password123",
    email_confirm: true,
    user_metadata: { full_name: "Test User" }
  });

  if (error) {
    if (error.message.includes("already registered")) {
      console.log("User already exists. Updating password to ensure it is password123");
      // Find user and update
      const { data: { users } } = await supabase.auth.admin.listUsers();
      const existingUser = users.find(u => u.email === "example@gmail.com");
      if (existingUser) {
        await supabase.auth.admin.updateUserById(existingUser.id, {
          password: "password123",
          email_confirm: true
        });
        console.log("User password updated.");
        
        // Ensure profile exists and has manager/admin role if needed
        // For testsprite, it might need manager role. Let's set it to manager to be safe for approvals.
        const { error: profileError } = await supabase
          .from("profiles")
          .update({ role: "manager" })
          .eq("id", existingUser.id);
          
        if (profileError) console.error("Error updating profile role:", profileError);
        else console.log("User role updated to manager.");
      }
    } else {
      console.error("Error creating user:", error);
    }
  } else {
    console.log("User created successfully:", user.user.id);
    
    // Set role to manager
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ role: "manager" })
      .eq("id", user.user.id);
      
    if (profileError) console.error("Error updating profile role:", profileError);
    else console.log("User role updated to manager.");
  }
}

seed();
