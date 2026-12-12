import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "./button";

export interface NotFoundPageProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

/** Shared 404 page across the Main, Blog, and Admin Sites. */
export function NotFoundPage({
  title = "Page not found",
  description = "This page doesn't exist — it may have moved, been removed, or never shipped.",
  backHref = "/",
  backLabel = "Go back home",
}: NotFoundPageProps = {}) {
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
            className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-t-2 border-l-2 border-muted-foreground/40"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-t-2 border-r-2 border-muted-foreground/40"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b-2 border-l-2 border-muted-foreground/40"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 h-2.5 w-2.5 border-r-2 border-b-2 border-muted-foreground/40"
          />

          {/* Status eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3 py-1 font-mono text-xs tracking-wide text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            <span>// 404 · route not found</span>
          </div>

          {/* Oversized 404 numeral with hand-drawn accent underline */}
          <div className="mt-6 flex items-baseline gap-4">
            <div className="relative inline-block">
              <h1 className="font-mono text-[clamp(4.75rem,16vw,7.5rem)] leading-none font-bold tracking-tighter text-foreground select-none">
                404
              </h1>
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                preserveAspectRatio="none"
                className="mt-1 h-3 w-full text-destructive/80"
              >
                <path
                  d="M4 9 C 52 3, 128 12, 216 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <Compass
              className="mb-2 h-7 w-7 shrink-0 text-muted-foreground/50"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="gap-2">
              <Link href={backHref}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {backLabel}
              </Link>
            </Button>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-4 font-mono text-[11px] tracking-wider text-muted-foreground/75 uppercase">
            <span>status: not_found</span>
            <span>http 404</span>
          </div>
        </div>
      </div>
    </main>
  );
}
