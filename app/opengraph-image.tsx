import { ImageResponse } from "next/og";

export const alt = "Tanish Sen, Full Stack and AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when the site is shared on LinkedIn, X or in a chat. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "linear-gradient(135deg, #09090b 0%, #161a45 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 34, color: "#e6a817" }}>tanishsen.com</div>
        <div style={{ fontSize: 104, fontWeight: 700, marginTop: 18 }}>Tanish Sen</div>
        <div style={{ fontSize: 46, marginTop: 10, color: "#d4d4d8" }}>
          Full Stack and AI Engineer at Rezolve Ai
        </div>
        <div style={{ fontSize: 32, marginTop: 44, color: "#a1a1aa" }}>
          AI agents, voice and web apps
        </div>
      </div>
    ),
    size,
  );
}
