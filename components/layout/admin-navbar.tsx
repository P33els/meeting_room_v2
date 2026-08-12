"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { signOut } from "@/app/actions/auth";

interface AdminNavbarProps {
  user: {
    email?: string;
    profile: {
      full_name: string;
      avatar_url?: string;
      role: string;
    };
  } | null;
  unreadCount?: number;
}

export function AdminNavbar({ user }: AdminNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const adminLinks = [
    { href: "/admin/approvals", label: "อนุมัติการจอง" },
    { href: "/admin/rooms", label: "จัดการห้อง" },
    { href: "/admin/users", label: "จัดการผู้ใช้" },
  ];

  const isManager = user?.profile?.role === "manager";
  const displayedLinks = isManager ? [adminLinks[0]] : adminLinks;

  return (
    <nav className="sticky top-0 z-40 w-full glass border-b border-hairline bg-surface-1/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-6 shrink-0">
            <Link
              href="/admin/approvals"
              className="flex items-center gap-2"
            >
              <div className="h-8 w-8 rounded-md bg-amber-500 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-ink hidden sm:block">
                MeetingHub <span className="text-sm font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full ml-1">Admin</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {displayedLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    px-3 py-2 text-sm rounded-md transition-colors font-medium
                    ${
                      pathname === link.href || pathname.startsWith(link.href + "/")
                        ? "text-amber-700 bg-amber-500/10"
                        : "text-ink-muted hover:text-ink hover:bg-surface-2"
                    }
                  `}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink bg-surface-2 hover:bg-surface-3 rounded-full transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              กลับฝั่ง User
            </Link>

            <div className="w-px h-5 bg-hairline mx-1 hidden sm:block" />

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-surface-2 transition-colors cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <span className="text-xs font-medium text-amber-700">
                    {user?.profile?.full_name?.[0]?.toUpperCase() || "A"}
                  </span>
                </div>
                <span className="text-sm text-ink hidden sm:block max-w-[120px] truncate">
                  {user?.profile?.full_name || "Admin User"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted hidden sm:block" />
              </button>

              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 w-56 bg-surface-1 border border-hairline rounded-lg shadow-xl z-50 animate-fade-in overflow-hidden">
                    <div className="px-4 py-3 border-b border-hairline">
                      <p className="text-sm font-medium text-ink truncate">
                        {user?.profile?.full_name}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {user?.email}
                      </p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-medium bg-amber-500/20 text-amber-700 rounded-full uppercase tracking-wider">
                        {user?.profile?.role}
                      </span>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/profile"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <User className="h-4 w-4" />
                        โปรไฟล์
                      </Link>
                      <form action={signOut}>
                        <button
                          type="submit"
                          className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          ออกจากระบบ
                        </button>
                      </form>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-md text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-hairline py-3 animate-fade-in">
            <div className="flex flex-col gap-1">
              {displayedLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    px-3 py-2.5 text-sm rounded-md transition-colors font-medium
                    ${
                      pathname === link.href || pathname.startsWith(link.href + "/")
                        ? "text-amber-700 bg-amber-500/10"
                        : "text-ink-muted hover:text-ink hover:bg-surface-2"
                    }
                  `}
                >
                  {link.label}
                </Link>
              ))}
              
              <div className="h-px bg-hairline my-2" />
              
              <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-sm rounded-md transition-colors text-ink-muted hover:text-ink hover:bg-surface-2 flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" /> กลับฝั่ง User
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
