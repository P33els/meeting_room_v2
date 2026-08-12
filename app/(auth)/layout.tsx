import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-canvas">
      {/* Subtle gradient orb decoration */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-72 h-72 bg-accent-purple/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-md animate-fade-in">{children}</div>
    </main>
  );
}
