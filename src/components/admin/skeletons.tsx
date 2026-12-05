import { cn } from "@/lib/utils";

/**
 * Loading placeholders for the admin pages. Each one copies its page's frame (header, cards, rows) so nothing
 * jumps when the data arrives. Bars pulse gently; with reduced motion they stay still.
 */

/** One grey bar. Width and height come from `className`. */
export function Bone({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block animate-pulse rounded-full bg-muted motion-reduce:animate-none", className)}
    />
  );
}

/** Wraps a page skeleton: announces "loading" once to screen readers, hides the bars from them. */
function Loading({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy className="grid grid-cols-[minmax(0,1fr)] content-start gap-6">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** The page title, a meta line under it, and the controls on the right. */
function Header({ meta = true, controls }: { meta?: boolean; controls?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="grid gap-2">
        <Bone className="h-7 w-40" />
        {meta && <Bone className="h-3.5 w-64 max-w-[70vw]" />}
      </div>
      {controls}
    </div>
  );
}

const SearchBar = () => (
  <div className="flex w-full gap-2 sm:max-w-md">
    <Bone className="h-10 flex-1" />
    <Bone className="h-10 w-16" />
  </div>
);
const Pills = ({ n }: { n: number }) => (
  <div className="flex gap-1 overflow-hidden rounded-full border bg-card p-1">
    {Array.from({ length: n }, (_, i) => (
      <Bone key={i} className={cn("h-8 shrink-0", i === 0 ? "w-20 bg-primary/15" : "w-16")} />
    ))}
  </div>
);
const BackLink = () => <Bone className="h-4 w-24" />;

/** A bordered card with a title row and `rows` placeholder rows. */
function CardBones({
  rows = 4,
  title = "w-36",
  className,
  row,
}: {
  rows?: number;
  /** The title bar's width class; null for a list with no title row. */
  title?: string | null;
  className?: string;
  row?: (i: number) => React.ReactNode;
}) {
  return (
    <div className={cn("overflow-hidden rounded-[22px] border bg-card", className)}>
      {title !== null && (
        <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
          <Bone className={cn("h-4", title)} />
          <Bone className="h-3 w-16" />
        </div>
      )}
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={cn("border-t px-4 py-3.5 sm:px-5", title === null && "first:border-t-0")}>
          {row ? row(i) : <ListRow i={i} />}
        </div>
      ))}
    </div>
  );
}

/** A two-line list row with a figure on the right; widths vary so it reads as text, not a grid of blocks. */
function ListRow({ i }: { i: number }) {
  const w = ["w-40", "w-32", "w-48", "w-36", "w-28", "w-44"][i % 6];
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="grid gap-2">
        <Bone className={cn("h-3.5", w)} />
        <Bone className="h-3 w-24" />
      </div>
      <Bone className="h-3.5 w-16" />
    </div>
  );
}

/** A table: column header row, then rows with a chip, a name block and figures. */
function TableBones({ rows = 8 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[22px] border bg-card">
      <div className="hidden gap-4 border-b px-5 py-3 lg:flex">
        {["w-12", "w-20", "w-14", "w-16", "w-14"].map((w, i) => (
          <Bone key={i} className={cn("h-3", w, i === 1 && "max-w-[20%] flex-1")} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 border-t px-4 py-3.5 first:border-t-0 sm:px-5 lg:first:border-t"
        >
          <Bone className="h-6 w-16 shrink-0" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Bone className={cn("h-3.5", ["w-36", "w-28", "w-44", "w-32"][i % 4])} />
            <Bone className="h-3 w-48 max-w-full" />
          </div>
          <Bone className="h-3.5 w-20 shrink-0" />
          <Bone className="hidden h-3.5 w-24 shrink-0 lg:block" />
          <Bone className="hidden h-3.5 w-28 shrink-0 lg:block" />
        </div>
      ))}
    </div>
  );
}

/** The daily strip's shape: bars of varied height on a baseline. */
function StripBones({ bars = 30 }: { bars?: number }) {
  // Fixed heights (not random) so server and client render the same markup.
  const h = [
    30, 55, 20, 70, 45, 15, 60, 35, 80, 25, 50, 40, 65, 20, 45, 75, 30, 55, 10, 60, 40, 85, 35, 50, 25, 70, 45, 30, 60,
    40,
  ];
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Bone className="h-3.5 w-36" />
        <Bone className="h-3 w-56 max-w-full" />
      </div>
      <div aria-hidden className="flex h-32 items-end gap-px border-b sm:h-40 sm:gap-[3px]">
        {Array.from({ length: bars }, (_, i) => (
          <span
            key={i}
            className="block flex-1 animate-pulse rounded-t-[3px] bg-muted motion-reduce:animate-none"
            style={{ height: `${h[i % h.length]}%` }}
          />
        ))}
      </div>
      <Bone className="h-3 w-24" />
    </div>
  );
}

/** A row of figures split by hairlines (the overview's KPIs, a marketer's earnings). */
function Figures({ n, className }: { n: number; className?: string }) {
  return (
    <div className={cn("grid", className)}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className={cn("grid content-start gap-2 px-3 sm:px-5", i ? "border-l" : "pl-0 sm:pl-0")}>
          <Bone className="h-3 w-16" />
          <Bone className="h-6 w-12" />
        </div>
      ))}
    </div>
  );
}

export function OverviewSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header
        meta={false}
        controls={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <Bone className="h-10 sm:w-[10.5rem]" />
            <Bone className="h-10 sm:w-[10.5rem]" />
            <Bone className="col-span-2 h-10 bg-primary/15 sm:w-24" />
          </div>
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid gap-6 rounded-[22px] border bg-card p-4 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="grid gap-2.5">
              <Bone className="h-3.5 w-32" />
              <Bone className="h-10 w-56 max-w-full" />
              <Bone className="h-3.5 w-48" />
            </div>
            <Figures n={3} className="grid-cols-3 border-t pt-4 lg:border-t-0 lg:pt-0" />
          </div>
          <StripBones />
        </div>
        <div className="grid content-start gap-3">
          <Bone className="h-4 w-24" />
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-[18px] border bg-card px-4 py-3.5">
              <Bone className="size-2 shrink-0" />
              <div className="grid flex-1 gap-2">
                <Bone className="h-3.5 w-40" />
                <Bone className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <CardBones rows={5} />
        <CardBones rows={5} />
      </div>
    </Loading>
  );
}

export function OrdersSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header controls={<SearchBar />} />
      <Pills n={6} />
      <TableBones />
    </Loading>
  );
}

export function UsersSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header controls={<SearchBar />} />
      <Pills n={5} />
      <CardBones
        rows={8}
        title={null}
        row={(i) => (
          <div className="flex items-center gap-3">
            <Bone className="size-9 shrink-0" />
            <div className="grid min-w-0 flex-1 gap-2">
              <Bone className={cn("h-3.5", ["w-32", "w-40", "w-28", "w-36"][i % 4])} />
              <Bone className="h-3 w-52 max-w-full" />
            </div>
            <Bone className="hidden h-6 w-20 sm:block" />
          </div>
        )}
      />
    </Loading>
  );
}

/** A label/value list card (account details, bank). */
function DetailsCard({ rows = 5 }: { rows?: number }) {
  return (
    <CardBones
      rows={rows}
      title="w-28"
      row={(i) => (
        <div className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
          <Bone className="h-3.5 w-20" />
          <Bone className={cn("h-3.5", ["w-44", "w-24", "w-32", "w-36", "w-28"][i % 5])} />
        </div>
      )}
    />
  );
}

/** A card holding a short form: a few fields and a button. */
function FormCard({ fields = 2 }: { fields?: number }) {
  return (
    <div className="grid gap-4 rounded-[22px] border bg-card p-4 sm:p-5">
      <Bone className="h-4 w-28" />
      <Bone className="h-3.5 w-full max-w-sm" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="grid gap-1.5">
            <Bone className="h-3 w-20" />
            <Bone className="h-10 w-full" />
          </div>
        ))}
      </div>
      <Bone className="h-10 w-32 bg-primary/15" />
    </div>
  );
}

export function UserSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <BackLink />
      <Header />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <DetailsCard rows={6} />
        <FormCard />
      </div>
      <CardBones
        rows={7}
        title="w-32"
        row={() => (
          <div className="flex items-center gap-4">
            <Bone className="h-3.5 w-16 shrink-0" />
            <Bone className="h-1.5 flex-1" />
            <Bone className="h-3.5 w-16 shrink-0" />
          </div>
        )}
      />
      <CardBones rows={2} />
    </Loading>
  );
}

export function PricingSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="grid gap-6 rounded-[22px] border bg-card p-5 sm:p-6">
          <div className="grid gap-1.5">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-10 w-full" />
            <Bone className="h-3 w-56 max-w-full" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="grid gap-1.5">
                <Bone className="h-3.5 w-28" />
                <Bone className="h-10 w-full" />
                <Bone className="h-3 w-40" />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Bone className="h-10 w-28 bg-primary/15" />
            <Bone className="h-10 w-20" />
          </div>
        </div>
        <div className="grid gap-3 rounded-[22px] border bg-card p-5 sm:p-6">
          <Bone className="h-4 w-32" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex justify-between gap-4 border-t pt-3">
              <Bone className="h-3.5 w-24" />
              <Bone className="h-3.5 w-16" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}

export function MarketersSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header controls={<SearchBar />} />
      <CardBones
        rows={6}
        title={null}
        row={(i) => (
          <div className="grid items-center gap-x-5 gap-y-2 lg:grid-cols-[minmax(0,1fr)_12rem_4.5rem_7rem_7rem_1rem]">
            <div className="grid gap-2">
              <Bone className={cn("h-3.5", ["w-40", "w-32", "w-44"][i % 3])} />
              <Bone className="h-3 w-52 max-w-full" />
            </div>
            <Bone className="h-8 w-36" />
            <Bone className="hidden h-3.5 w-8 justify-self-end lg:block" />
            <Bone className="hidden h-3.5 w-16 justify-self-end lg:block" />
            <Bone className="hidden h-3.5 w-16 justify-self-end lg:block" />
            <span className="hidden lg:block" />
          </div>
        )}
      />
      <Bone className="h-10 w-40" />
    </Loading>
  );
}

export function MarketerSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <BackLink />
      <Header
        controls={
          <div className="flex gap-2">
            <Bone className="h-6 w-14" />
            <Bone className="h-10 w-28" />
            <Bone className="h-10 w-24" />
          </div>
        }
      />
      <div className="grid gap-6 rounded-[22px] border bg-card p-4 sm:p-6">
        <Figures n={4} className="grid-cols-2 gap-y-4 sm:grid-cols-4" />
        <StripBones />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid min-w-0 gap-6">
          <CardBones
            rows={2}
            title="w-32"
            row={() => (
              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="grid gap-2">
                    <Bone className="h-3 w-20" />
                    <Bone className="h-6 w-10" />
                  </div>
                ))}
              </div>
            )}
          />
          <CardBones rows={4} />
          <CardBones rows={2} />
        </div>
        <div className="grid gap-6">
          <FormCard fields={1} />
          <CardBones
            rows={1}
            title="w-28"
            row={() => (
              <div className="grid gap-2">
                <Bone className="h-8 w-40" />
                <Bone className="h-3 w-32" />
              </div>
            )}
          />
          <DetailsCard rows={3} />
        </div>
      </div>
    </Loading>
  );
}

export function ProgramSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header />
      <CardBones
        rows={6}
        title="w-24"
        row={() => (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-[7rem_repeat(5,minmax(0,1fr))]">
            <Bone className="h-3.5 w-20" />
            {[0, 1, 2, 3, 4].map((i) => (
              <Bone key={i} className={cn("h-3.5 w-16 justify-self-end", i > 0 && "hidden lg:block")} />
            ))}
          </div>
        )}
      />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <CardBones rows={4} title="w-44" />
        <CardBones rows={3} title="w-28" />
      </div>
      <CardBones rows={2} title="w-36" />
    </Loading>
  );
}

export function LessonsSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header />
      <Pills n={8} />
      <CardBones
        rows={10}
        title="w-20"
        row={(i) => (
          <div className="flex items-center gap-4">
            <div className="grid min-w-0 flex-1 gap-2">
              <Bone className={cn("h-3.5", ["w-44", "w-36", "w-52", "w-40"][i % 4])} />
              <Bone className="h-3 w-28" />
            </div>
            <Bone className="hidden h-1.5 w-24 sm:block" />
            <Bone className="h-3.5 w-8" />
            <Bone className="h-3.5 w-10" />
          </div>
        )}
      />
    </Loading>
  );
}

/** While the admin check runs, before the page's own skeleton takes over. */
export function PageSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label}>
      <Header />
      <CardBones rows={6} />
    </Loading>
  );
}

/** The skeleton for an admin path ("/admin/users/abc" → the user page), for frames that don't know the route. */
export function SkeletonForPath({ pathname, label }: { pathname: string; label: string }) {
  const [, , section, id] = pathname.split("/"); // "", "admin", section, id
  if (!section) return <OverviewSkeleton label={label} />;
  if (section === "users") return id ? <UserSkeleton label={label} /> : <UsersSkeleton label={label} />;
  if (section === "marketers") return id ? <MarketerSkeleton label={label} /> : <MarketersSkeleton label={label} />;
  if (section === "orders") return <OrdersSkeleton label={label} />;
  if (section === "pricing") return <PricingSkeleton label={label} />;
  if (section === "program") return <ProgramSkeleton label={label} />;
  if (section === "lessons") return <LessonsSkeleton label={label} />;
  return <PageSkeleton label={label} />;
}
