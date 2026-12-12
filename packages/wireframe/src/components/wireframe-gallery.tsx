"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

interface Props {
  images: string[];
}

// Until a photo loads its shape is unknown; square stays close to both portrait and landscape.
const FALLBACK_RATIO = 1;
// Very tall or very wide photos are cropped a little so no row turns into a sliver.
const MIN_RATIO = 0.6;
const MAX_RATIO = 2;
// A row with only a few photos stops growing at this multiple of the target height.
const MAX_ROW_STRETCH = 1.5;
const RATIOS_STORAGE_KEY = "wf-gallery-ratios";

function readCachedRatios(): Record<string, number> {
  try {
    const raw = localStorage.getItem(RATIOS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function writeCachedRatios(ratios: Record<string, number>) {
  try {
    localStorage.setItem(RATIOS_STORAGE_KEY, JSON.stringify(ratios));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

interface Box {
  width: number;
  /** The row height to aim for, from --wf-row. */
  rowHeight: number;
  gap: number;
}

// The server doesn't know the width; this is the desktop column, corrected on mount.
const INITIAL_BOX: Box = { width: 970, rowHeight: 340, gap: 16 };

/**
 * Splits photos, in order, into `rows` rows whose total widths (sum of width ÷ height)
 * are as even as possible, so every row fills the width at a similar height.
 */
function balanceRows(ratios: number[], rows: number): number[][] {
  const n = ratios.length;
  const prefix = [0];
  for (const ratio of ratios) prefix.push(prefix[prefix.length - 1] + ratio);
  const ideal = prefix[n] / rows;
  const cost = (from: number, to: number) => (prefix[to] - prefix[from] - ideal) ** 2;

  // best[k][j]: the cheapest way to put the first j photos into k rows; cut[k][j]: where its last row starts.
  const best = Array.from({ length: rows + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut = Array.from({ length: rows + 1 }, () => new Array<number>(n + 1).fill(0));
  best[0][0] = 0;
  for (let k = 1; k <= rows; k++) {
    for (let j = k; j <= n; j++) {
      for (let i = k - 1; i < j; i++) {
        const total = best[k - 1][i] + cost(i, j);
        if (total < best[k][j]) {
          best[k][j] = total;
          cut[k][j] = i;
        }
      }
    }
  }

  const result: number[][] = [];
  for (let k = rows, end = n; k > 0; k--) {
    const start = cut[k][end];
    result.unshift(Array.from({ length: end - start }, (_, i) => start + i));
    end = start;
  }
  return result;
}

/**
 * Balanced justified rows: each photo keeps its own shape, photos in a row share one
 * height, and every row (the last one too) fills the width. The number of rows comes
 * from the gallery's width and the target row height in CSS (--wf-row). Photos are
 * stored as URLs only, so each one's shape is read from the image once it loads.
 */
export function WireframeGallery({ images }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const lastWidthRef = useRef<number>(0);
  const ratiosRef = useRef<Record<string, number>>({});
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [box, setBox] = useState<Box>(INITIAL_BOX);
  const [measured, setMeasured] = useState(false);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [ratiosReady, setRatiosReady] = useState(false);
  const [nearView, setNearView] = useState(false);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    // Restore cached photo ratios synchronously before paint so refreshes never jump.
    const cached = readCachedRatios();
    if (Object.keys(cached).length > 0) {
      ratiosRef.current = { ...cached, ...ratiosRef.current };
      setRatios({ ...ratiosRef.current });
      if (images.every((url) => ratiosRef.current[url] !== undefined)) {
        setRatiosReady(true);
      }
    }

    const measure = () => {
      const width = grid.clientWidth;
      // Ignore height-only resizes so loading photos never triggers a style/layout flush.
      if (width === lastWidthRef.current) return;
      lastWidthRef.current = width;
      const style = getComputedStyle(grid);
      const next: Box = {
        width,
        rowHeight: parseFloat(style.getPropertyValue("--wf-row")) || INITIAL_BOX.rowHeight,
        gap: parseFloat(style.rowGap) || 0,
      };
      setBox((prev) =>
        prev.width === next.width && prev.rowHeight === next.rowHeight && prev.gap === next.gap
          ? prev
          : next
      );
      setMeasured(true);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [images]);

  // Start loading all gallery images well before the user scrolls into the section
  // so rows are already balanced and decoded before they enter the viewport.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || nearView) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNearView(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );
    io.observe(grid);
    return () => io.disconnect();
  }, [nearView]);

  useEffect(() => {
    return () => {
      if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    };
  }, []);

  if (images.length === 0) return null;

  const commitRatio = (src: string, ratio: number) => {
    if (ratiosRef.current[src] === ratio) return;
    ratiosRef.current[src] = ratio;
    writeCachedRatios(ratiosRef.current);

    const allLoaded = images.every((url) => ratiosRef.current[url] !== undefined);
    if (allLoaded) {
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      setRatios({ ...ratiosRef.current });
      setRatiosReady(true);
      return;
    }

    // Batch layout updates into one shift if a slow network delays the last photo.
    if (!flushTimerRef.current) {
      flushTimerRef.current = setTimeout(() => {
        flushTimerRef.current = null;
        setRatios({ ...ratiosRef.current });
        setRatiosReady(true);
      }, 1200);
    }
  };

  const record = (src: string, img: HTMLImageElement) => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = Math.min(MAX_RATIO, Math.max(MIN_RATIO, img.naturalWidth / img.naturalHeight));
    commitRatio(src, ratio);
  };

  const ready = measured && ratiosReady;
  const shapes = images.map((src) => ratios[src] ?? FALLBACK_RATIO);
  const totalWidth =
    shapes.reduce((sum, ratio) => sum + ratio, 0) * box.rowHeight +
    Math.max(0, images.length - 1) * box.gap;
  const rowCount = Math.min(images.length, Math.max(1, Math.round(totalWidth / box.width)));
  const rows = balanceRows(shapes, rowCount);

  return (
    <section className="wf-section" id="gallery">
      <div
        className="wf-reveal wf-section-head"
        style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 38 }}
      >
        <span className="wf-m" style={{ fontSize: 14, color: "var(--wf-accent)" }}>
          07
        </span>
        <h2 className="wf-h" style={{ fontSize: "clamp(26px, 5vw, 40px)" }}>
          Gallery
        </h2>
        <span
          className="wf-m wf-section-hint"
          style={{ fontSize: 14, color: "var(--wf-ink-soft)" }}
        >
          // moments
        </span>
      </div>
      <div
        ref={gridRef}
        className="wf-gallery-grid"
        style={{ opacity: ready ? 1 : 0, transition: "opacity 0.2s ease" }}
      >
        {rows.map((row) => {
          const rowRatio = row.reduce((sum, i) => sum + shapes[i], 0);
          const gaps = (row.length - 1) * box.gap;
          // Stops a short row (one or two photos) from growing taller than MAX_ROW_STRETCH allows
          // on wide screens; on narrow screens a single photo fills the column cleanly.
          const maxWidth =
            box.width > 540 ? rowRatio * box.rowHeight * MAX_ROW_STRETCH + gaps : undefined;
          return (
            <div key={row[0]} className="wf-gallery-row" style={{ maxWidth }}>
              {row.map((i) => (
                <div
                  key={images[i]}
                  className="wf-sketch wf-photo wf-gallery-item"
                  style={{ "--wf-ratio": shapes[i] } as CSSProperties}
                >
                  <Image
                    src={images[i]}
                    alt={`Gallery ${i + 1}`}
                    fill
                    loading={nearView ? "eager" : "lazy"}
                    sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 450px"
                    // Next fires this for a photo already loaded before hydration too.
                    onLoad={(event) => record(images[i], event.currentTarget)}
                    onError={() => commitRatio(images[i], FALLBACK_RATIO)}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
