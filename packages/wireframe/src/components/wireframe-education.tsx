import Image from "next/image";
import type { IEducation } from "@portfolio/db/schema";
import type { IRecommendation } from "@portfolio/db/schema";
import { fmt } from "./wireframe-utils";

interface Props {
  education: IEducation[];
  recommendations: IRecommendation[];
}

export function WireframeEducation({ education, recommendations }: Props) {
  return (
    <section className="wf-section" id="edu">
      <div
        className="wf-reveal wf-section-head"
        style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 38 }}
      >
        <span className="wf-m" style={{ fontSize: 14, color: "var(--wf-accent)" }}>
          05
        </span>
        <h2 className="wf-h" style={{ fontSize: "clamp(26px, 5vw, 40px)" }}>
          Education &amp; Kind Words
        </h2>
      </div>

      <div
        className="wf-edu-grid"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, alignItems: "start" }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {education.map((edu, i) => (
            <a
              key={edu.id}
              href={edu.href ?? "#"}
              target={edu.href ? "_blank" : undefined}
              rel="noopener noreferrer"
              className={`wf-sketch wf-edu-card wf-reveal${i > 0 ? " d1" : ""}`}
              style={{
                background: "var(--wf-paper-2)",
                padding: "22px 24px",
                position: "relative",
                textDecoration: "none",
                color: "var(--wf-ink)",
                display: "block",
              }}
            >
              <h3 className="wf-h" style={{ fontSize: 21 }}>
                {edu.school}
              </h3>
              <div
                className="wf-m"
                style={{ fontSize: 14, color: "var(--wf-ink-soft)", marginTop: 4 }}
              >
                {edu.degree}
              </div>
              <div
                className="wf-m"
                style={{ fontSize: 13, color: "var(--wf-accent)", marginTop: 8 }}
              >
                {fmt(edu.startDate)} — {fmt(edu.endDate)}
              </div>
            </a>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {recommendations.map((rec, i) => (
            <div
              key={rec.id}
              className={`wf-sketch wf-quote wf-reveal d${Math.min(i + 2, 3)}`}
              style={{ background: "var(--wf-paper-2)", padding: "30px 34px", position: "relative" }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 32 24"
                width={28}
                height={22}
                style={{
                  color: "var(--wf-accent)",
                  position: "absolute",
                  top: 24,
                  left: 20,
                  opacity: 0.5,
                  pointerEvents: "none",
                }}
              >
                <path
                  fill="currentColor"
                  d="M12.5 2.5C7.2 5.4 3.8 10.6 3.8 15.8c0 3.4 2.4 5.7 5.5 5.7 2.8 0 4.9-2.1 4.9-4.7 0-2.5-1.9-4.3-4.3-4.3-1 0-1.9.3-2.5.8.7-3.4 2.8-6.4 6.2-8.6L12.5 2.5zm14.5 0c-5.3 2.9-8.7 8.1-8.7 13.3 0 3.4 2.4 5.7 5.5 5.7 2.8 0 4.9-2.1 4.9-4.7 0-2.5-1.9-4.3-4.3-4.3-1 0-1.9.3-2.5.8.7-3.4 2.8-6.4 6.2-8.6L27 2.5z"
                />
              </svg>
              <p
                className="wf-m"
                style={{
                  fontSize: 17,
                  lineHeight: 1.6,
                  color: "var(--wf-ink)",
                  margin: "0 0 16px",
                  paddingLeft: 30,
                }}
              >
                {rec.recommendationText}
              </p>
              <div
                style={{ display: "flex", alignItems: "center", gap: 12, paddingLeft: 30 }}
              >
                <div
                  className="wf-sketch wf-badge"
                  style={{
                    width: 42,
                    height: 42,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    background: "var(--wf-paper-2)",
                    overflow: "hidden",
                  }}
                >
                  {rec.profileImageUrl ? (
                    <Image
                      src={rec.profileImageUrl}
                      alt={rec.name}
                      fill
                      sizes="42px"
                      style={{ objectFit: "cover", borderRadius: "inherit" }}
                    />
                  ) : (
                    <span className="wf-h" style={{ fontSize: 16, fontWeight: 700 }}>
                      {rec.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                  )}
                </div>
                <div>
                  <div className="wf-h" style={{ fontSize: 19, fontWeight: 700 }}>
                    {rec.name}
                  </div>
                  <div
                    className="wf-m"
                    style={{ fontSize: 12, color: "var(--wf-ink-soft)", maxWidth: 280, lineHeight: 1.35 }}
                  >
                    {rec.position}
                  </div>
                </div>
              </div>
              {i === 0 && (
                <div
                  className="wf-note"
                  style={{ top: -18, right: 18, transform: "rotate(4deg)" }}
                >
                  real reference ✓
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
