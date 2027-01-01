import { cloneElement, useId, type ReactElement } from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  /** Shown beside the label, e.g. "optional". */
  note?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}

/** Labels a control and ties its hint and error to it for screen readers. */
export function Field({ label, note, hint, error, className, children }: FieldProps) {
  const generatedId = useId();
  const id = children.props.id ?? generatedId;
  const message = error ?? hint;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {note && <span className="font-normal text-muted-foreground"> ({note})</span>}
      </label>
      {cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {message && (
        <p id={`${id}-message`} className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>
          {message}
        </p>
      )}
    </div>
  );
}
