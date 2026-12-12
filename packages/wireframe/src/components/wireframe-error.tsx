"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSketchPage, Wobble } from "./wireframe-sketch";

/** Sketchbook 500 error boundary page matching the wireframe design system. */
export function WireframeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  useSketchPage(rootRef);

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
            500
            <svg viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3,8 L52,3 L104,11 L158,3 L217,8" />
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
          Something went wrong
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
          An unexpected error interrupted this page. Try reloading the view, or head back home.
        </p>

        <div style={{ display: "flex", gap: 14, marginTop: 30, flexWrap: "wrap" }}>
          <button type="button" onClick={reset} className="wf-sketch wf-btn wf-btn-solid">
            ↻ try again
          </button>
          <Link href="/" className="wf-sketch wf-btn">
            ← back home
          </Link>
        </div>

        {error?.digest && (
          <div
            className="wf-m"
            style={{
              marginTop: 22,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 12px",
              background: "var(--wf-paper-2)",
              border: "1px dashed var(--wf-rule)",
              fontSize: 12,
              color: "var(--wf-ink-soft)",
            }}
          >
            <span>
              id:{" "}
              <code style={{ fontFamily: "ui-monospace, monospace", color: "var(--wf-ink)" }}>
                {error.digest}
              </code>
            </span>
            <button
              type="button"
              onClick={copyDigest}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                color: "var(--wf-accent)",
                fontFamily: "inherit",
                fontSize: 12,
              }}
            >
              {copied ? "copied ✓" : "copy"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
