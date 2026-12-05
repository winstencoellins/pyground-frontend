import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** A GET search box; `children` are hidden inputs that keep the other filters. */
export function SearchForm({
  q,
  placeholder,
  button,
  children,
}: {
  q?: string;
  placeholder: string;
  button: string;
  children?: React.ReactNode;
}) {
  return (
    <form className="flex w-full gap-2 sm:max-w-md" role="search">
      {children}
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">{placeholder}</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder={placeholder}
          className="h-10 w-full rounded-full border bg-card pr-3.5 pl-10 text-[16px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[0.85rem]"
        />
      </label>
      <button
        type="submit"
        className="h-10 rounded-full border bg-card px-4 text-[0.85rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50"
      >
        {button}
      </button>
    </form>
  );
}

export function Pager({
  page,
  limit,
  total,
  href,
  labels,
  scroll = true,
}: {
  page: number;
  limit: number;
  total: number;
  href: (page: number) => string;
  labels: { prev: string; next: string; summary: string };
  /** False for a list lower on a page: the next page keeps the reader where they are. */
  scroll?: boolean;
}) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const link =
    "inline-flex h-9 items-center gap-1 rounded-full border bg-card px-3.5 font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50";
  const off = "pointer-events-none opacity-40";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-[0.85rem]">
      <span className="text-muted-foreground tabular-nums">
        {labels.summary
          .replace("{page}", String(page))
          .replace("{pages}", String(pages))
          .replace("{total}", String(total))}
      </span>
      {pages > 1 && (
        <div className="flex gap-2">
          <Link
            href={href(page - 1)}
            scroll={scroll}
            aria-disabled={page <= 1}
            tabIndex={page <= 1 ? -1 : undefined}
            className={cn(link, page <= 1 && off)}
          >
            <ChevronLeft className="size-4" aria-hidden />
            {labels.prev}
          </Link>
          <Link
            href={href(page + 1)}
            scroll={scroll}
            aria-disabled={page >= pages}
            tabIndex={page >= pages ? -1 : undefined}
            className={cn(link, page >= pages && off)}
          >
            {labels.next}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}

export const qs = (params: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)]),
  );
  return s.size ? `?${s}` : "";
};
