"use server";

import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export type AuthActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
};

export async function signUp(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    fullName: formData.get("fullName") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
    turnstileToken: formData.get("cf-turnstile-response") as string,
  };

  // Validate with Zod
  const result = registerSchema.safeParse(raw);
  if (!result.success) {
    return {
      error: "กรุณาตรวจสอบข้อมูล",
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Verify Turnstile in production or if token is provided
  if (process.env.NODE_ENV === "production" || result.data.turnstileToken) {
    const turnstileValid = await verifyTurnstileToken(result.data.turnstileToken || "");
    if (!turnstileValid) {
      return { error: "การยืนยันตัวตนล้มเหลว กรุณาลองใหม่" };
    }
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
    options: {
      data: {
        full_name: result.data.fullName,
      },
    },
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return { error: "อีเมลนี้ถูกใช้งานแล้ว" };
    }
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signIn(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    turnstileToken: formData.get("cf-turnstile-response") as string,
  };

  // Validate with Zod
  const result = loginSchema.safeParse(raw);
  if (!result.success) {
    return {
      error: "กรุณาตรวจสอบข้อมูล",
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // Verify Turnstile in production or if token is provided
  if (process.env.NODE_ENV === "production" || result.data.turnstileToken) {
    const turnstileValid = await verifyTurnstileToken(result.data.turnstileToken || "");
    if (!turnstileValid) {
      return { error: "การยืนยันตัวตนล้มเหลว กรุณาลองใหม่" };
    }
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: result.data.email,
    password: result.data.password,
  });

  if (error) {
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signInWithGoogle() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/callback`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data.url) {
    redirect(data.url);
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile
    ? {
        ...user,
        profile,
      }
    : null;
}
