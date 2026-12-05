import { cn } from "@/lib/utils";

const WORD = "Grokoholic";
/** The l in holic sits off the baseline. Not a circled letter. */
const TIPSY_INDEX = 7;

export function TipsyWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline text-[15px] font-medium tracking-[-0.02em] text-foreground",
        className,
      )}
      style={{ transform: "rotate(-1.4deg)" }}
    >
      {WORD.split("").map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className={cn("inline-block", index === TIPSY_INDEX && "translate-y-[0.18em] -rotate-[6deg]")}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}
