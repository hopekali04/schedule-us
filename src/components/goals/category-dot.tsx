import { cn } from "@/lib/utils";

export function CategoryDot({ color, className }: { color?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2.5 shrink-0 rounded-full border border-input", className)}
      style={color ? { backgroundColor: color, borderColor: color } : undefined}
    />
  );
}
