import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/app/actions/auth";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, ShieldCheck, User } from "lucide-react";
import { UserRoleSelect } from "./role-select";

export const metadata = {
  title: "จัดการผู้ใช้",
};

const ROLE_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  admin: { label: "Admin", icon: Shield, color: "text-danger" },
  manager: { label: "Manager", icon: ShieldCheck, color: "text-warning" },
  user: { label: "User", icon: User, color: "text-ink-muted" },
};

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") redirect("/dashboard");

  const supabase = await createClient();
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-medium text-ink">จัดการผู้ใช้</h1>
        <p className="text-ink-muted mt-1">{users?.length || 0} ผู้ใช้</p>
      </div>

      <div className="space-y-2">
        {users?.map((profile) => {
          const config = ROLE_CONFIG[profile.role] || ROLE_CONFIG.user;
          const RoleIcon = config.icon;

          return (
            <Card key={profile.id} padding="md">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="shrink-0 h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary-light">
                    {profile.full_name?.[0]?.toUpperCase() || "U"}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-ink truncate">
                      {profile.full_name || "ไม่ระบุชื่อ"}
                    </p>
                    <Badge
                      variant={
                        profile.role === "admin"
                          ? "rejected"
                          : profile.role === "manager"
                            ? "pending"
                            : "default"
                      }
                    >
                      <RoleIcon className="h-3 w-3" />
                      {config.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted truncate">{profile.id}</p>
                </div>

                {/* Role selector */}
                {profile.id !== user.id && (
                  <UserRoleSelect userId={profile.id} currentRole={profile.role} />
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
