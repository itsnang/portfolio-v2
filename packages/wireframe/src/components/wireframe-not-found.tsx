"use client";

import Link from "next/link";
import { useRef } from "react";
import { useSketchPage, Wobble } from "./wireframe-sketch";

export interface WireframeNotFoundProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

/** Sketchbook 404 page matching the wireframe design system. */
export function WireframeNotFound({
  title = "Page not found",
  description = "Couldn't find this page — it may have moved, been removed, or doesn't exist.",
  backHref = "/",
  backLabel = "← back home",
}: WireframeNotFoundProps = {}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useSketchPage(rootRef);

  return (
    <div
      ref={rootRef}
      className="sketch-page"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "64px 28px",
      }}
    >
      <Wobble />
      <main style={{ width: "100%", maxWidth: 520 }}>
        <h1
          className="wf-h"
          style={{
            fontSize: "clamp(78px, 18vw, 136px)",
            lineHeight: 0.86,
            color: "var(--wf-ink)",
            margin: 0,
          }}
        >
          <span className="wf-uline">
            404
            <svg viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3,9 C68,2 156,12 217,5" />
            </svg>
          </span>
        </h1>

        <h2
          className="wf-h"
          style={{
            fontSize: "clamp(28px, 5vw, 40px)",
            lineHeight: 1.1,
            color: "var(--wf-ink)",
            marginTop: 28,
            marginBottom: 0,
          }}
        >
          {title}
        </h2>

        <p
          className="wf-m"
          style={{
            fontSize: 16,
            color: "var(--wf-ink-soft)",
            lineHeight: 1.65,
            marginTop: 12,
            maxWidth: 440,
          }}
        >
          {description}
        </p>

        <div style={{ display: "flex", gap: 14, marginTop: 30, flexWrap: "wrap" }}>
          <Link href={backHref} className="wf-sketch wf-btn wf-btn-solid">
            {backLabel}
          </Link>
        </div>
      </main>
    </div>
  );
}
