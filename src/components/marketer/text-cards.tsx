"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { FormMessage } from "@/components/auth/fields";

type Item = { key: string; label: string; text: string };
type Labels = { copy: string; share: string; copied: string; failed: string };

const outline = "h-10 border bg-card px-4 text-[0.88rem] hover:border-foreground/40 focus-visible:ring-ring/50";

function Card({ item, labels, children }: { item: Item; labels: Labels; children: React.ReactNode }) {
  return (
    <li className="grid content-start gap-3 rounded-[22px] border bg-card p-5">
      <h3 className="text-[0.85rem] font-semibold text-muted-foreground">{item.label}</h3>
      <p className="text-[0.95rem] leading-relaxed break-words whitespace-pre-line">{item.text}</p>
      <div className="flex flex-wrap items-start gap-2">
        <CopyButton text={item.text} label={labels.copy} labels={labels} className={outline} />
        {children}
      </div>
    </li>
  );
}

/** Ready-made captions with an ID/EN toggle; "Share" uses the phone's share sheet, else copies. */
export function CaptionCards({
  captions,
  initialLang,
  langLabel,
  labels,
}: {
  captions: { id: Item[]; en: Item[] };
  initialLang: "id" | "en";
  langLabel: string;
  labels: Labels;
}) {
  const [lang, setLang] = useState(initialLang);
  return (
    <div className="grid gap-4">
      <div role="radiogroup" aria-label={langLabel} className="flex w-fit gap-1 rounded-full border bg-card p-1">
        {(["id", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={lang === l}
            onClick={() => setLang(l)}
            className={cn(
              "h-8 rounded-full px-3.5 text-[0.85rem] font-semibold uppercase outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
              lang === l ? "bg-primary/10 text-primary-text" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {captions[lang].map((item) => (
          <Card key={item.key} item={item} labels={labels}>
            <ShareButton text={item.text} labels={labels} />
          </Card>
        ))}
      </ul>
    </div>
  );
}

function ShareButton({ text, labels }: { text: string; labels: Labels }) {
  const [note, setNote] = useState<boolean | null>(null);
  async function share() {
    if (navigator.share) {
      // AbortError = the user closed the sheet: nothing to report.
      await navigator.share({ text }).catch(() => {});
      return;
    }
    const ok = await navigator.clipboard?.writeText(text).then(
      () => true,
      () => false,
    );
    setNote(!!ok);
    setTimeout(() => setNote(null), 2500);
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={share}
        className={cn(
          "inline-flex items-center gap-2 rounded-full font-semibold outline-none focus-visible:ring-4",
          outline,
        )}
      >
        <Share2 className="size-4" aria-hidden /> {labels.share}
      </button>
      {note !== null && (
        <FormMessage tone={note ? "success" : "error"}>{note ? labels.copied : labels.failed}</FormMessage>
      )}
    </span>
  );
}

/** WhatsApp templates: open wa.me with the text, or copy it. */
export function WhatsAppCards({ items, send, labels }: { items: Item[]; send: string; labels: Labels }) {
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {items.map((item) => (
        <Card key={item.key} item={item} labels={labels}>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(item.text)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-[0.88rem] font-semibold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            {send}
          </a>
        </Card>
      ))}
    </ul>
  );
}
