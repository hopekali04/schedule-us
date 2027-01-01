"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Runs a dialog's save: reports the error inline, or refreshes and moves on. */
export function useSave() {
  const router = useRouter();
  const [error, setError] = useState<string>();

  const save = async <Result>(action: () => Promise<Result>, onSaved: (result: Result) => void) => {
    setError(undefined);
    try {
      const result = await action();
      router.refresh();
      onSaved(result);
    } catch (caught) {
      setError((caught as Error).message);
    }
  };

  return { save, error };
}
