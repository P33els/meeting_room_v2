type BadgeVariant = "default" | "pending" | "approved" | "rejected" | "cancelled" | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-surface-2 text-ink border-hairline",
  pending: "bg-warning/10 text-warning border-warning/20",
  approved: "bg-success/10 text-success border-success/20",
  rejected: "bg-danger/10 text-danger border-danger/20",
  cancelled: "bg-ink-muted/10 text-ink-muted border-ink-muted/20",
  info: "bg-primary/10 text-primary-light border-primary/20",
};

const STATUS_LABELS: Record<string, { label: string; variant: BadgeVariant }> = {
  pending: { label: "รออนุมัติ", variant: "pending" },
  approved: { label: "อนุมัติแล้ว", variant: "approved" },
  rejected: { label: "ถูกปฏิเสธ", variant: "rejected" },
  cancelled: { label: "ยกเลิกแล้ว", variant: "cancelled" },
};

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1 px-2.5 py-0.5
        text-xs font-medium rounded-full border
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_LABELS[status] || { label: status, variant: "default" as BadgeVariant };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
