import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 36,
          backgroundColor: "#161513",
          border: "4px solid rgba(239, 233, 222, 0.16)",
        }}
      >
        <svg width="112" height="112" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 8L16 35L22.5 50H41.5L48 35L32 8Z"
            stroke="#efe9de"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M32 8V30"
            stroke="#efe9de"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="33.5" r="3.4" fill="#d99a3e" />
          <path
            d="M21 55H43"
            stroke="#efe9de"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
