import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { brand } from "@/config/brand";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Stage 1 by module: d = done, c = checkpoint done, n = next, t = to do.
const SAMPLE = ["ddc", "dddc", "ddn", "tttt", "tttt", "t"].map((m) => m.split(""));

/** Split layout for auth pages: brand panel on wide screens, the form on the right. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Auth");
  const demo = useTranslations("Dashboard");
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Fixed colors: the same panel in light and dark mode, like the landing CTA. */}
      <aside
        className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex"
        style={{ background: "var(--gradient-ink)" }}
      >
        <Link href="/" className="flex w-fit items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span className="grid size-9 place-items-center rounded-full bg-white font-mono text-[0.78rem] font-semibold text-ink">
            py
          </span>
          {brand.name}
        </Link>
        <div className="grid max-w-md gap-4">
          <h2 className="text-[2.2rem] leading-[1.08] font-semibold tracking-[-0.035em]">{t("asideTitle")}</h2>
          <p className="text-white/70">{t("asideBody")}</p>
        </div>
        {/* A picture of the dashboard's stage row (sample data), so sign-in previews what's behind it. */}
        <div aria-hidden className="grid max-w-sm gap-3 rounded-[22px] bg-ink/70 p-5 shadow-xl">
          <p className="text-[0.9rem] font-semibold">{demo("stages.0")}</p>
          <div className="flex flex-wrap gap-x-2.5 gap-y-1.5">
            {SAMPLE.map((group, g) => (
              <span key={g} className="flex gap-1">
                {group.map((tick, k) => (
                  <span
                    key={k}
                    className={cn(
                      "size-4 rounded-[4px]",
                      tick === "d" && "bg-white/90",
                      tick === "c" && "bg-white/90 ring-[3px] ring-ink-accent ring-inset",
                      tick === "n" && "ring-2 ring-white ring-inset",
                      tick === "t" && "bg-white/15",
                    )}
                  />
                ))}
              </span>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex flex-col px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex items-center justify-between gap-4">
          {/* Below lg the brand panel is hidden: keep the brand on the page so the form isn't anonymous. */}
          <p className="m-0 flex items-center gap-2 text-[1.05rem] font-semibold tracking-tight lg:hidden">
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-full bg-foreground font-mono text-[0.72rem] font-semibold text-background"
            >
              py
            </span>
            {brand.name}
          </p>
          <Link
            href="/"
            className="flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden /> {t("backHome")}
          </Link>
        </div>
        <div className="mx-auto grid w-full max-w-[400px] flex-1 content-start pt-10 pb-6 sm:content-center sm:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, body }: { title: string; body?: React.ReactNode }) {
  return (
    <div className="mb-7 grid gap-2">
      <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em]">{title}</h1>
      {body && <p className="leading-relaxed text-muted-foreground">{body}</p>}
    </div>
  );
}
