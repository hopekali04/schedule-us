import type { Metadata } from "next";
import { AccountForm } from "@/components/auth/account-form";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <AccountForm mode="signin" next={safePath((await searchParams).next)} />;
}
