"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUp, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Turnstile } from "@/components/ui/turnstile";
import { UserPlus } from "lucide-react";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState<AuthActionState, FormData>(
    signUp,
    {}
  );
  const [turnstileToken, setTurnstileToken] = useState("");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
          <span className="text-white font-bold text-xl">M</span>
        </div>
        <h1 className="text-2xl font-medium text-ink">สมัครสมาชิก</h1>
        <p className="text-sm text-ink-muted">
          สร้างบัญชีเพื่อเริ่มจองห้องประชุม
        </p>
      </div>

      {/* Register form */}
      <form action={formAction} className="space-y-4">
        {state.error && (
          <div className="px-4 py-3 bg-danger/10 border border-danger/20 rounded-md text-sm text-danger">
            {state.error}
          </div>
        )}

        <Input
          name="fullName"
          type="text"
          label="ชื่อ-นามสกุล"
          placeholder="สมชาย ใจดี"
          required
          error={state.fieldErrors?.fullName?.[0]}
          autoComplete="name"
        />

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
          hint="อย่างน้อย 6 ตัวอักษร"
          autoComplete="new-password"
        />

        <Input
          name="confirmPassword"
          type="password"
          label="ยืนยันรหัสผ่าน"
          placeholder="••••••••"
          required
          error={state.fieldErrors?.confirmPassword?.[0]}
          autoComplete="new-password"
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
          icon={<UserPlus className="h-4 w-4" />}
        >
          สมัครสมาชิก
        </Button>
      </form>

      {/* Login link */}
      <p className="text-center text-sm text-ink-muted">
        มีบัญชีแล้ว?{" "}
        <Link
          href="/login"
          className="text-primary-light hover:text-primary underline underline-offset-4"
        >
          เข้าสู่ระบบ
        </Link>
      </p>
    </div>
  );
}
