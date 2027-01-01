import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "placeholder:text-muted-foreground border-input bg-background focus-visible:-outline-offset-1 block w-full min-w-0 rounded-md border px-3 text-base aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50 pointer-fine:text-[15px] field-sizing-content min-h-20 py-2",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
