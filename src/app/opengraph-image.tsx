import { ImageResponse } from "next/og";

export const alt = "Picasso — AI Story Generator & Interactive Narrative Studio";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 12% 14%, rgba(245,166,35,0.28) 0%, transparent 45%), radial-gradient(circle at 88% 22%, rgba(139,92,246,0.34) 0%, transparent 48%), #07060b",
          color: "#f6f2ea",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand mark */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(245, 166, 35, 0.14)",
              border: "2px solid rgba(245, 166, 35, 0.65)",
            }}
          >
            <svg width="34" height="34" viewBox="0 0 64 64" fill="none">
              <path
                d="M32 8C32 22.8 24 31 9 32C24 33 32 41.2 32 56C32 41.2 40 33 55 32C40 31 32 22.8 32 8Z"
                fill="#F5A623"
              />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
              Picasso
            </span>
            <span
              style={{
                fontSize: 13,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: "#fbd38d",
              }}
            >
              Narrative Studio
            </span>
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 940 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#faf7f2",
            }}
          >
            <span style={{ marginRight: 16 }}>Paint worlds with</span>
            <span style={{ color: "#f5a623", marginRight: 16 }}>words, choices,</span>
            <span>and living ink.</span>
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#c8bfd6",
            }}
          >
            AI-powered multi-chapter story generator with branching paths, one-click remixes,
            and Markdown / PDF export.
          </div>
        </div>

        {/* Footer badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 26,
          }}
        >
          <div style={{ display: "flex", gap: 14 }}>
            {["Interactive Branching", "Google Gemini AI", "Markdown & PDF Export"].map(
              (label) => (
                <div
                  key={label}
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    fontSize: 18,
                    color: "#e9e3d9",
                  }}
                >
                  {label}
                </div>
              )
            )}
          </div>
          <span style={{ fontSize: 22, fontWeight: 600, color: "#f5a623" }}>
            picasso.zeap.lol
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
