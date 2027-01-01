"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authErrorMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/firebaseConfig";

export function ResetPasswordForm() {
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState<string>();
  const [error, setError] = useState<string>();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setIsSending(true);
    setError(undefined);
    try {
      await sendPasswordResetEmail(auth, email);
      setSentTo(email);
    } catch (caught) {
      // Saying "no such account" would reveal who has one.
      if ((caught as { code?: string }).code === "auth/user-not-found") setSentTo(email);
      else setError(authErrorMessage(caught));
    } finally {
      setIsSending(false);
    }
  };

  const backLink = (
    <Link href="/auth/signin" className="inline-block py-2.5 font-semibold text-primary hover:underline">
      Back to sign in
    </Link>
  );

  if (sentTo) {
    return (
      <div role="status">
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-2 mb-8 text-muted-foreground">
          If {sentTo} has an account, a link to choose a new password is on its way. It can take a few minutes, and may
          land in spam.
        </p>
        {backLink}
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Reset your password</h1>
      <p className="mt-2 text-muted-foreground">We&apos;ll email you a link to choose a new one.</p>
      <form method="post" onSubmit={onSubmit} className="my-6 space-y-5">
        <Field label="Email" error={error}>
          <Input name="email" type="email" autoComplete="email" autoFocus required />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={isSending}>
          {isSending ? "Sending…" : "Email me a link"}
        </Button>
      </form>
      {backLink}
    </>
  );
}
