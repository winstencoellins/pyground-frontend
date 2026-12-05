import { cn } from "@/lib/utils";

// Checkpoint lessons ("Uji Kemampuan") are the ones whose slug starts with this.
export const isCheckpoint = (slug: string) => slug.startsWith("checkpoint-");

export type TickState = "done" | "next" | "todo";

/** One lesson as a square: filled when done, lime-ringed for a checkpoint, outlined when it's next. */
export function Tick({
  state,
  checkpoint = false,
  locked = false,
  size = "sm",
}: {
  state: "done" | "next" | "todo";
  checkpoint?: boolean;
  locked?: boolean;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "block",
        size === "md" ? "size-5 rounded-[5px]" : "size-3 rounded-[3px]",
        state === "done" && "bg-primary",
        state === "done" && checkpoint && "ring-[3px] ring-highlight ring-inset",
        state === "next" && "ring-2 ring-primary ring-inset",
        state === "next" && (checkpoint ? "bg-highlight/45" : "bg-card"),
        state === "todo" && "bg-muted ring-1 ring-inset",
        state === "todo" && (checkpoint ? "ring-highlight-text/60" : "ring-border"),
        locked && state !== "done" && "opacity-55",
      )}
    />
  );
}
