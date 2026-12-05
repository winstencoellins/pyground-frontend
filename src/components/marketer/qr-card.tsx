"use client";

import { Download } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

// Workbench Teal on white with a 4-module quiet zone: scans reliably and matches the brand.
const OPTIONS = { color: { dark: "#0f766e", light: "#ffffff" }, margin: 4, errorCorrectionLevel: "M" } as const;

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

/** QR code for the marketer's link, generated in the browser; PNG (1024px) and SVG downloads. */
export function QrCard({
  url,
  fileName,
  labels,
}: {
  url: string;
  fileName: string;
  labels: { alt: string; png: string; svg: string };
}) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toString(url, { ...OPTIONS, type: "svg" }).then(setSvg, () => setSvg(null));
  }, [url]);

  const button =
    "inline-flex h-11 items-center gap-2 rounded-full border bg-card px-5 text-[0.92rem] font-semibold outline-none hover:border-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/50 disabled:opacity-60";
  return (
    <div className="grid justify-items-start gap-4">
      <div className="size-56 overflow-hidden rounded-[18px] border bg-white sm:size-64">
        {svg ? (
          // eslint-disable-next-line @next/next/no-img-element -- a generated data: URL, nothing to optimise
          <img
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
            alt={labels.alt}
            className="size-full"
          />
        ) : (
          <div aria-hidden className="size-full animate-pulse bg-muted motion-reduce:animate-none" />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!svg}
          className={button}
          onClick={async () => download(await QRCode.toDataURL(url, { ...OPTIONS, width: 1024 }), `${fileName}.png`)}
        >
          <Download className="size-4" aria-hidden /> {labels.png}
        </button>
        <button
          type="button"
          disabled={!svg}
          className={button}
          onClick={() => {
            const href = URL.createObjectURL(new Blob([svg!], { type: "image/svg+xml" }));
            download(href, `${fileName}.svg`);
            setTimeout(() => URL.revokeObjectURL(href), 1000);
          }}
        >
          <Download className="size-4" aria-hidden /> {labels.svg}
        </button>
      </div>
    </div>
  );
}
