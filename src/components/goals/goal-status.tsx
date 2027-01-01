import { Circle, CircleAlert, CircleCheck, CircleDot, CircleSlash, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GoalStatus as Status } from "@/types/types";

const STATUS: Record<Status, { label: string; icon: LucideIcon; className: string }> = {
  "Not Started": { label: "Not started", icon: Circle, className: "text-muted-foreground" },
  "On Track": { label: "On track", icon: CircleDot, className: "text-success" },
  "At Risk": { label: "At risk", icon: TriangleAlert, className: "text-warning" },
  Overdue: { label: "Overdue", icon: CircleAlert, className: "text-destructive" },
  Completed: { label: "Completed", icon: CircleCheck, className: "text-success" },
  Closed: { label: "Closed", icon: CircleSlash, className: "text-muted-foreground" },
};

export function GoalStatus({ status, className }: { status: Status; className?: string }) {
  const { label, icon: Icon, className: color } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap", color, className)}>
      <Icon aria-hidden className="size-4" /> {label}
    </span>
  );
}
