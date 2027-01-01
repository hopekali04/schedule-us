import type { Metadata, Viewport } from "next";
import { Nunito_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const nunitoSans = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito-sans" });

export const metadata: Metadata = {
  title: { default: "Schedule Us", template: "%s | Schedule Us" },
  description: "Plan goals, break them into steps and keep them moving, alone or with a group.",
  icons: { icon: "/favicon.ico", apple: "/apple-icon.png" },
  appleWebApp: { title: "Schedule Us" },
};

export const viewport: Viewport = {
  // Lets the app reach the screen edges; globals.css keeps content clear of notches.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#17191c" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunitoSans.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
