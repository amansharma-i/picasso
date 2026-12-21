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
          borderRadius: 40,
          background: "linear-gradient(135deg, #1b152b 0%, #07060b 100%)",
          border: "4px solid rgba(245, 166, 35, 0.55)",
        }}
      >
        <svg width="112" height="112" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 8C32 22.8 24 31 9 32C24 33 32 41.2 32 56C32 41.2 40 33 55 32C40 31 32 22.8 32 8Z"
            fill="#F5A623"
          />
          <circle cx="47" cy="17" r="3.5" fill="#FDE68A" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
