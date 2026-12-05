import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { CopyBar, PromptBox, SecondaryButton } from "./ui";

export function HandoffPanel({
  prompt,
  primaryLabel,
  secondaryLabel,
  extraCopy,
}: {
  prompt: string;
  primaryLabel?: string;
  secondaryLabel?: string | false;
  extraCopy?: { label: string; value: string };
}) {
  const [text, setText] = useState(prompt);
  useEffect(() => {
    setText(prompt);
  }, [prompt]);
  return (
    <div className="space-y-3">
      <PromptBox value={text} onChange={(e) => setText(e.target.value)} />
      <CopyBar
        text={text}
        primaryLabel={primaryLabel}
        secondaryLabel={secondaryLabel}
        extra={
          extraCopy ? (
            <ExtraCopyButton label={extraCopy.label} value={extraCopy.value} />
          ) : null
        }
      />
    </div>
  );
}

function ExtraCopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <SecondaryButton
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          /* ignore */
        }
      }}
    >
      {copied ? "Copied" : label}
    </SecondaryButton>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

export function PromptField({
  label,
  value,
  onChange,
  placeholder,
  ...input
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "placeholder" | "className">) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-2xl border border-transparent bg-input/50 px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50 sm:h-10 sm:text-sm"
        {...input}
      />
    </label>
  );
}
