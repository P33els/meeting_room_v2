"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import toast from "react-hot-toast";

export function UserRoleSelect({
  userId,
  currentRole,
}: {
  userId: string;
  currentRole: string;
}) {
  const [role, setRole] = useState(currentRole);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleChange = async (newRole: string) => {
    setIsUpdating(true);
    setRole(newRole);

    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", userId);

    setIsUpdating(false);

    if (error) {
      toast.error("เปลี่ยน role ไม่สำเร็จ");
      setRole(currentRole); // Revert
    } else {
      toast.success("เปลี่ยน role สำเร็จ");
    }
  };

  return (
    <select
      value={role}
      onChange={(e) => handleChange(e.target.value)}
      disabled={isUpdating}
      className="h-9 px-3 text-sm bg-surface-1 border border-hairline rounded-md text-ink disabled:opacity-50"
    >
      <option value="user">User</option>
      <option value="manager">Manager</option>
      <option value="admin">Admin</option>
    </select>
  );
}
