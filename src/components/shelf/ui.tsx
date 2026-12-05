import type {
  ButtonHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { useState } from "react";
import { Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function PrimaryButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      className={cn(
        "inline-flex h-11 min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-[15px] font-medium text-primary-foreground",
        "transition-[background-color,transform,opacity] duration-150 hover:bg-primary/80 active:translate-y-px",
        "focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      className={cn(
        "inline-flex h-11 min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-secondary px-5 text-[15px] font-medium text-secondary-foreground",
        "transition-[background-color,transform,opacity] duration-150 hover:bg-muted active:translate-y-px",
        "focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function PrimaryLink({
  href,
  className,
  children,
  external,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex h-11 min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-[15px] font-medium text-primary-foreground no-underline",
        "transition-[background-color,transform] duration-150 hover:bg-primary/80 active:translate-y-px",
        "focus-visible:ring-3 focus-visible:ring-ring/30",
        className,
      )}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

export function Stamp({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5 items-center rounded-2xl bg-secondary px-2 text-xs font-medium text-secondary-foreground">
      {children}
    </span>
  );
}

export function Mono({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("break-all font-mono text-sm text-foreground", className)}>
      {children}
    </span>
  );
}

export function CopyValue({
  value,
  label = "Copy",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex min-w-0 flex-wrap items-center gap-2">
      <Mono>{value}</Mono>
      <button
        type="button"
        aria-label={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          } catch {
            /* ignore */
          }
        }}
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground transition-colors duration-150 hover:bg-muted"
      >
        <Copy className="size-3" aria-hidden />
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}

export function PromptBox({
  value,
  onChange,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  return (
    <textarea
      readOnly={!onChange}
      value={value}
      onChange={onChange}
      spellCheck={false}
      className={cn(
        "min-h-44 w-full resize-y rounded-2xl border border-border bg-muted p-3 font-mono text-sm leading-relaxed text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
        className,
      )}
      {...props}
    />
  );
}

export function CopyBar({
  text,
  primaryLabel,
  secondaryLabel,
  extra,
}: {
  text: string;
  primaryLabel?: string;
  secondaryLabel?: string | false;
  extra?: ReactNode;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const secondary =
    secondaryLabel === false
      ? null
      : (secondaryLabel ?? (primaryLabel ? null : "Copy prompt"));

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied("failed");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {primaryLabel ? (
        <PrimaryButton type="button" onClick={() => copy(primaryLabel, text)}>
          {copied === primaryLabel ? "Copied" : primaryLabel}
        </PrimaryButton>
      ) : null}
      {secondary ? (
        <SecondaryButton type="button" onClick={() => copy(secondary, text)}>
          {copied === secondary ? "Copied" : secondary}
        </SecondaryButton>
      ) : null}
      {extra}
      {copied === "failed" ? (
        <span className="text-sm text-muted-foreground">Copy failed — select the prompt</span>
      ) : null}
    </div>
  );
}
