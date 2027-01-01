import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg bg-secondary px-6 py-10">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-prose text-muted-foreground">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
