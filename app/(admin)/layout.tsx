import { AdminNavbar } from "@/components/layout/admin-navbar";
import { getCurrentUser } from "@/app/actions/auth";
import { getUnreadCount } from "@/app/actions/notifications";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const role = user.profile?.role;
  if (role !== "admin" && role !== "manager") {
    redirect("/dashboard");
  }

  const unreadCount = await getUnreadCount();

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <AdminNavbar user={user} unreadCount={unreadCount} />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
