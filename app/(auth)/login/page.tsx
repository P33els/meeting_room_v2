"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { signIn, signInWithGoogle, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Turnstile } from "@/components/ui/turnstile";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState<AuthActionState, FormData>(
    signIn,
    {}
  );
  const [turnstileToken, setTurnstileToken] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
          <span className="text-white font-bold text-xl">M</span>
        </div>
        <h1 className="text-2xl font-medium text-ink">เข้าสู่ระบบ</h1>
        <p className="text-sm text-ink-muted">
          เข้าสู่ระบบเพื่อจองห้องประชุม
        </p>
      </div>

      {/* Google OAuth */}
      <form action={signInWithGoogle}>
        <Button
          type="submit"
          variant="secondary"
          className="w-full"
          icon={
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          }
        >
          เข้าสู่ระบบด้วย Google
        </Button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-hairline" />
        <span className="text-xs text-ink-muted">หรือ</span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      {/* Email/Password form */}
      <form ref={formRef} action={formAction} className="space-y-4">
        {state.error && (
          <div className="px-4 py-3 bg-danger/10 border border-danger/20 rounded-md text-sm text-danger">
            {state.error}
          </div>
        )}

        <Input
          name="email"
          type="email"
          label="อีเมล"
          placeholder="your@email.com"
          required
          error={state.fieldErrors?.email?.[0]}
          autoComplete="email"
        />

        <Input
          name="password"
          type="password"
          label="รหัสผ่าน"
          placeholder="••••••••"
          required
          error={state.fieldErrors?.password?.[0]}
          autoComplete="current-password"
        />

        <Turnstile
          onVerify={(token) => setTurnstileToken(token)}
          className="flex justify-center"
        />
        <input type="hidden" name="cf-turnstile-response" value={turnstileToken} />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isPending}
          icon={<LogIn className="h-4 w-4" />}
        >
          เข้าสู่ระบบ
        </Button>
      </form>

      {/* Register link */}
      <p className="text-center text-sm text-ink-muted">
        ยังไม่มีบัญชี?{" "}
        <Link
          href="/register"
          className="text-primary-light hover:text-primary underline underline-offset-4"
        >
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}
