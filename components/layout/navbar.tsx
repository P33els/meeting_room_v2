"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Menu,
  X,
  LogOut,
  User,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { signOut } from "@/app/actions/auth";

interface NavbarProps {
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

export function Navbar({ user, unreadCount = 0 }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navLinks = [
    { href: "/dashboard", label: "หน้าหลัก" },
    { href: "/rooms", label: "ห้องประชุม" },
    { href: "/bookings", label: "การจองของฉัน" },
    { href: "/calendar", label: "ปฏิทิน" },
  ];

  const isAdmin = user?.profile?.role === "admin";
  const isManager = user?.profile?.role === "manager";

  return (
    <nav className="sticky top-0 z-40 w-full glass border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2 shrink-0"
          >
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-lg font-medium text-ink hidden sm:block">
              MeetingHub
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`
                  px-3 py-2 text-sm rounded-md transition-colors
                  ${
                    pathname === link.href || pathname.startsWith(link.href + "/")
                      ? "text-ink bg-surface-2"
                      : "text-ink-muted hover:text-ink hover:bg-surface-1"
                  }
                `}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            
            {(isAdmin || isManager) && (
              <Link
                href="/admin/approvals"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-700 hover:text-amber-800 bg-amber-500/10 hover:bg-amber-500/20 rounded-full transition-colors mr-2"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                ระบบจัดการ
              </Link>
            )}

            {/* Notifications */}
            <Link
              href="/notifications"
              className="relative p-2 rounded-md text-ink-muted hover:text-ink hover:bg-surface-1 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 bg-primary rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-pulse-dot">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-surface-1 transition-colors cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-xs font-medium text-primary-light">
                    {user?.profile?.full_name?.[0]?.toUpperCase() || "U"}
                  </span>
                </div>
                <span className="text-sm text-ink hidden sm:block max-w-[120px] truncate">
                  {user?.profile?.full_name || "User"}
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
                      <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-medium bg-primary/10 text-primary-light rounded-full uppercase tracking-wider">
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
              className="md:hidden p-2 rounded-md text-ink-muted hover:text-ink hover:bg-surface-1 transition-colors cursor-pointer"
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
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    px-3 py-2.5 text-sm rounded-md transition-colors
                    ${
                      pathname === link.href
                        ? "text-ink bg-surface-2"
                        : "text-ink-muted hover:text-ink hover:bg-surface-1"
                    }
                  `}
                >
                  {link.label}
                </Link>
              ))}
              {(isAdmin || isManager) && (
                <>
                  <div className="h-px bg-hairline my-1" />
                  <Link
                    href="/admin/approvals"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 text-sm rounded-md transition-colors text-amber-700 hover:text-amber-800 bg-amber-500/10 hover:bg-amber-500/20 flex items-center gap-2 font-medium"
                  >
                    <ShieldCheck className="h-4 w-4" /> ระบบจัดการ (Admin)
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
