"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, Home, RotateCcw, Terminal } from "lucide-react";
import { Button } from "./button";

/** Shared 500 error boundary page across the Main, Blog, and Admin Sites. */
export function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    console.error(error);
  }, [error]);

  const copyDigest = async () => {
    if (!error?.digest) return;
    try {
      await navigator.clipboard.writeText(error.digest);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground">
      {/* Subtle sketchbook graph-paper backdrop with radial fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000_35%,transparent_100%)]"
      />

      <div className="relative z-10 w-full max-w-lg">
        <div className="relative rounded-2xl border border-border/80 bg-card/85 p-8 shadow-sm backdrop-blur-sm sm:p-11">
          {/* Technical corner ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-t-2 border-l-2 border-destructive/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-t-2 border-r-2 border-destructive/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b-2 border-l-2 border-destructive/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 h-2.5 w-2.5 border-r-2 border-b-2 border-destructive/45"
          />

          {/* Status eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 font-mono text-xs tracking-wide text-destructive">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
            </span>
            <span>// 500 · unexpected fault</span>
          </div>

          {/* Oversized 500 numeral with hand-drawn accent underline */}
          <div className="mt-6 flex items-baseline gap-4">
            <div className="relative inline-block">
              <h1 className="font-mono text-[clamp(4.75rem,16vw,7.5rem)] leading-none font-bold tracking-tighter text-foreground select-none">
                500
              </h1>
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                preserveAspectRatio="none"
                className="mt-1 h-3 w-full text-destructive"
              >
                <path
                  d="M4 8 L 48 4 L 96 10 L 146 4 L 216 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <Terminal
              className="mb-2 h-7 w-7 shrink-0 text-muted-foreground/50"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Something broke on our end
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            An unexpected error interrupted this page. Try reloading the view, or head back to the
            home page.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button onClick={reset} size="lg" className="gap-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link href="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                Go back home
              </Link>
            </Button>
          </div>

          {error?.digest && (
            <div className="mt-6 flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-secondary/50 px-3 py-2 font-mono text-xs text-muted-foreground">
              <span className="truncate">
                digest: <code className="text-foreground">{error.digest}</code>
              </span>
              <button
                type="button"
                onClick={copyDigest}
                className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label="Copy error digest"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-4 font-mono text-[11px] tracking-wider text-muted-foreground/75 uppercase">
            <span>status: internal_error</span>
            <span>http 500</span>
          </div>
        </div>
      </div>
    </main>
  );
}
