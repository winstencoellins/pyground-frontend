import { Logo, Owl } from "@/components/logo";

/** Pill links/buttons for the actions row, the same shape as the app's other pills. */
export const errorPill = {
  primary:
    "inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-[0.92rem] font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50",
  secondary:
    "inline-flex h-11 items-center gap-2 rounded-full border bg-card px-5 text-[0.92rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50",
};

/**
 * Full-page message for 404s and crashes: logo, the owl, a big code, what happened and the way out. No hooks or
 * client code, so not-found (a Server Component sent with every route), error.tsx and global-error.tsx can share it.
 * `home` is a plain href so global-error, which renders outside the i18n providers, can use it too.
 */
export function ErrorScreen(props: {
  home: string;
  code: string;
  title: string;
  body: string;
  actions: React.ReactNode;
  note?: React.ReactNode;
}) {
  return (
    <main id="main" className="flex min-h-dvh flex-1 flex-col px-4 py-6 sm:px-8 sm:py-8">
      <a href={props.home} className="w-fit rounded-md outline-none focus-visible:ring-4 focus-visible:ring-ring/50">
        <Logo className="h-7 w-auto" />
      </a>
      <div className="mx-auto grid w-full max-w-[34rem] flex-1 content-center justify-items-center gap-6 py-12 text-center">
        <div className="relative">
          {/* The code sits behind the owl, like it's peeking over it. */}
          <p
            aria-hidden
            className="font-mono text-[7rem] leading-none font-semibold tracking-[-0.06em] text-primary/12 select-none sm:text-[9rem]"
          >
            {props.code}
          </p>
          <Owl className="absolute inset-x-0 -bottom-3 mx-auto size-28 drop-shadow-sm sm:size-32" />
        </div>
        <div className="grid gap-2.5">
          <h1 className="text-[1.8rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.1rem]">
            {props.title}
          </h1>
          <p className="leading-relaxed text-pretty text-muted-foreground">{props.body}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">{props.actions}</div>
        {props.note}
      </div>
    </main>
  );
}
