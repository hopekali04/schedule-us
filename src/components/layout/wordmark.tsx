import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("text-[22px] leading-none tracking-tight whitespace-nowrap", className)}>
      <span className="font-extrabold text-primary">schedule</span> <span className="font-light">us</span>
    </span>
  );
}
