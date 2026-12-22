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
          padding: "76px 88px",
          backgroundColor: "#161513",
          color: "#efe9de",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2.75L5.75 13.25L8.25 19.25H15.75L18.25 13.25L12 2.75Z"
              stroke="#efe9de"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M12 2.75V11.25" stroke="#efe9de" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="12.5" r="1.4" fill="#d99a3e" />
            <path d="M8 21.25H16" stroke="#efe9de" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: 32, fontWeight: 500, letterSpacing: "-0.02em" }}>
            Picasso
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 940 }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 500,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#efe9de",
            }}
          >
            Write branching stories from your own premise
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.4,
              color: "#aaa398",
            }}
          >
            Multi-chapter interactive fiction studio powered by Google Gemini, with story
            remixes and Markdown or PDF export.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(239,233,222,0.12)",
            paddingTop: 26,
            fontSize: 20,
            color: "#8a847a",
          }}
        >
          <span>Premise · Cast · World · Branching chapters</span>
          <span style={{ color: "#d99a3e", fontWeight: 500 }}>picasso.zeap.lol</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
