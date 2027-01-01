import type { Metadata } from "next";
import { AccountForm } from "@/components/auth/account-form";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <AccountForm mode="signup" next={safePath((await searchParams).next)} />;
}
