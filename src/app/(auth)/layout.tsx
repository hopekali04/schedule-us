import { Wordmark } from "@/components/layout/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-10 sm:py-20">
      <Wordmark className="text-3xl" />
      <div className="mt-10">{children}</div>
    </main>
  );
}
