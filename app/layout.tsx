import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/toaster-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MeetingHub — ระบบจองห้องประชุม",
    template: "%s | MeetingHub",
  },
  description:
    "ระบบจองห้องประชุมอัจฉริยะ จัดการการจอง อนุมัติ และดูตารางห้องประชุมได้ง่ายๆ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#191a1d",
              color: "#ffffff",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              fontSize: "14px",
            },
            success: {
              iconTheme: {
                primary: "#00c853",
                secondary: "#ffffff",
              },
            },
            error: {
              iconTheme: {
                primary: "#ff4444",
                secondary: "#ffffff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
