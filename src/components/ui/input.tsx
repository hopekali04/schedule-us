import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "placeholder:text-muted-foreground border-input bg-background focus-visible:-outline-offset-1 block w-full min-w-0 rounded-md border px-3 text-base aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50 pointer-fine:text-[15px] h-10 pointer-coarse:h-11",
        className
      )}
      {...props}
    />
  )
}

export { Input }
