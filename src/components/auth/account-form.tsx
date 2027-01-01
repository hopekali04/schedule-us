"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  type UserCredential,
} from "firebase/auth";
import GoogleIcon from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createSession } from "@/lib/api";
import { authErrorMessage, isCancelled } from "@/lib/auth-errors";
import { auth } from "@/lib/firebaseConfig";

const COPY = {
  signin: {
    title: "Sign in",
    submit: "Sign in",
    busy: "Signing in…",
    switchPrompt: "New to Schedule Us?",
    switchLabel: "Create an account",
    switchHref: "/auth/signup",
  },
  signup: {
    title: "Create your account",
    submit: "Create account",
    busy: "Creating account…",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/auth/signin",
  },
};

export function AccountForm({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const copy = COPY[mode];
  const [showPassword, setShowPassword] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string>();

  const authenticate = async (method: () => Promise<UserCredential>) => {
    setIsBusy(true);
    setError(undefined);
    try {
      const { user } = await method();
      await createSession(await user.getIdToken());
      // A full load, so nothing cached while signed out is reused.
      window.location.assign(next);
    } catch (caught) {
      if (!isCancelled(caught)) setError(authErrorMessage(caught));
      setIsBusy(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    void authenticate(() =>
      mode === "signin"
        ? signInWithEmailAndPassword(auth, email, password)
        : createUserWithEmailAndPassword(auth, email, password),
    );
  };

  return (
    <>
      <h1 className="text-2xl font-bold">{copy.title}</h1>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="mt-6 w-full"
        disabled={isBusy}
        onClick={() => authenticate(() => signInWithPopup(auth, new GoogleAuthProvider()))}
      >
        <GoogleIcon className="size-4" /> Continue with Google
      </Button>

      <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or use your email <span className="h-px flex-1 bg-border" />
      </div>

      <form method="post" onSubmit={onSubmit} className="space-y-4">
        <Field label="Email">
          <Input name="email" type="email" autoComplete="email" required />
        </Field>
        <div>
          <Field label="Password" hint={mode === "signup" ? "At least 6 characters" : undefined}>
            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              minLength={mode === "signup" ? 6 : undefined}
              required
            />
          </Field>
          <div className="flex items-center justify-between text-sm">
            <label className="flex cursor-pointer items-center gap-2 py-2.5">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="size-4 accent-primary"
              />
              Show password
            </label>
            {mode === "signin" && (
              <Link href="/auth/forgot-password" className="py-2.5 font-semibold text-primary hover:underline">
                Forgot password?
              </Link>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
          {isBusy ? copy.busy : copy.submit}
        </Button>
      </form>

      <p className="mt-5 text-muted-foreground">
        {copy.switchPrompt}{" "}
        <Link
          href={next === "/" ? copy.switchHref : `${copy.switchHref}?next=${encodeURIComponent(next)}`}
          className="inline-block py-2.5 font-semibold text-primary hover:underline"
        >
          {copy.switchLabel}
        </Link>
      </p>
    </>
  );
}
