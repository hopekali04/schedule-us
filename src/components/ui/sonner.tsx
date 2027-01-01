"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster() {
  const { theme } = useTheme();
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="bottom-left"
      offset={{ bottom: "calc(var(--bottom-nav) + 1.5rem)", left: "1.5rem" }}
      mobileOffset={{ bottom: "calc(var(--bottom-nav) + 0.75rem)", left: "1rem", right: "1rem" }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-lg)",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
    />
  );
}
