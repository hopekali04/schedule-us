import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** The platform's own select: familiar, keyboard friendly and good on phones. */
export function NativeSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select
        className="h-10 w-full pointer-coarse:h-11 appearance-none truncate rounded-md border border-input bg-background pr-9 pl-3 text-base aria-invalid:border-destructive disabled:opacity-50 pointer-fine:text-[15px]"
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-muted-foreground" />
    </div>
  );
}
