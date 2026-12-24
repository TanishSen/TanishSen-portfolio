import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement, ReactNode } from "react";
import { STEP_ICON } from "./flow/icons";
import { CANVAS_WIDTH, HEAD_HEIGHT, placeWide, wordsOf } from "./flow/layout";
import type { Flow, NodeKind } from "./flow/types";

export const ogSize = { width: 1200, height: 630 };

// These pictures are drawn outside the page and cannot read its CSS. The values are the dark theme's.
const LINE = "#52525b";
const PERSON = { back: "#2a2440", text: "#c4b5fd" };
const AGENT = { back: "#1a2a44", text: "#93c5fd" };
const DECISION = { back: "#352a12", text: "#fcd34d" };
const CODE = { back: "#2c2c30", text: "#d4d4d8" };
const RESULT = { back: "#123226", text: "#6ee7b7" };
const KIND: Record<NodeKind, typeof PERSON> = {
  start: PERSON,
  human: PERSON,
  agent: AGENT,
  router: DECISION,
  check: DECISION,
  tool: CODE,
  data: CODE,
  end: RESULT,
};
const AMBER = "#e6a817";

/** The image renderer skips forwardRef components, which every lucide icon is, so they are opened up to their svg here. */
function plain(element: ReactElement): ReactElement {
  const type = element.type as { render?: (props: unknown, ref: null) => ReactElement };
  return type.render ? plain(type.render(element.props, null)) : element;
}

const asset = (path: string) => readFile(join(process.cwd(), path));

/** The frame every share picture has: the night sky ground, Geist, and the name at the bottom. */
async function picture(children: ReactNode) {
  const [medium, bold] = await Promise.all([asset("assets/fonts/geist-latin-medium.ttf"), asset("assets/fonts/geist-latin-bold.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #09090b 0%, #161a45 100%)",
          color: "#fff",
          fontFamily: "Geist",
        }}
      >
        {children}
        <div style={{ position: "absolute", left: 64, right: 64, bottom: 44, display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontWeight: 700 }}>
            Tanish Sen
            <div style={{ display: "flex", alignItems: "flex-end", marginLeft: 14, marginBottom: 9 }}>
              {[16, 26, 20, 13].map((height) => (
                <div key={height} style={{ width: 4, height, marginRight: 4, borderRadius: 2, background: "#818cf8" }} />
              ))}
            </div>
          </div>
          <div style={{ color: AMBER }}>tanishsen.com</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: medium, weight: 500 },
        { name: "Geist", data: bold, weight: 700 },
      ],
    },
  );
}

/** For a project: its name, one sentence, and a window onto the real graph of its flow. */
export function projectPicture({ title, text, flow }: { title: string; text: string; flow: Flow }) {
  const placed = placeWide(flow);
  const window = { left: 600, top: 48, width: 552, height: 460 };
  const scale = 1.12;
  const left = window.width / 2 - (CANVAS_WIDTH * scale) / 2;

  return picture(
    <>
      <div style={{ position: "absolute", left: 64, width: 496, top: 48, height: 460, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontSize: title.length > 16 ? 64 : 80, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{title}</div>
        <div style={{ fontSize: 36, fontWeight: 500, marginTop: 20, lineHeight: 1.3, color: "#d4d4d8" }}>{text}</div>
      </div>
      <div style={{ position: "absolute", ...window, display: "flex", overflow: "hidden", borderRadius: 24, border: "1px solid #3f3f46", background: "#0c0c0e" }}>
        <svg
          viewBox={`0 0 ${CANVAS_WIDTH} ${placed.height}`}
          width={CANVAS_WIDTH * scale}
          height={placed.height * scale}
          fill="none"
          style={{ position: "absolute", left, top: 0 }}
        >
          {placed.edges.map(({ key, d }) => (
            <path key={key} d={d} stroke={LINE} strokeWidth={1.75} />
          ))}
        </svg>
        {placed.cards.map(({ node, shape, at, width, height, lines }) => {
          const Icon = STEP_ICON[node.icon];
          const { back, text: color } = KIND[node.kind];
          const place = { position: "absolute", left: left + (at.x - width / 2) * scale, top: at.y * scale, width: width * scale } as const;
          if (lines > 0) {
            const isRequest = shape === "request";
            return (
              <div
                key={node.id}
                style={{
                  ...place,
                  height: height * scale,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  padding: "0 28px",
                  borderRadius: isRequest ? "32px 32px 32px 7px" : "32px 32px 7px 32px",
                  background: isRequest ? "#f4f4f5" : "#3a479e",
                  color: isRequest ? "#18181b" : "#ffffff",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", fontSize: 16, fontWeight: 500, opacity: 0.75 }}>
                  <div style={{ display: "flex", marginRight: 9 }}>{plain(<Icon size={18} strokeWidth={1.75} color={isRequest ? "#18181b" : "#ffffff"} />)}</div>
                  {node.label}
                </div>
                <div style={{ fontSize: 21, fontWeight: 500, lineHeight: 1.45, marginTop: 5 }}>{isRequest ? `“${flow.example}”` : wordsOf(flow, node)}</div>
              </div>
            );
          }
          const isSlim = height < 60;
          return (
            <div
              key={node.id}
              style={{
                ...place,
                height: height * scale,
                display: "flex",
                justifyContent: shape === "switch" ? "center" : "flex-start",
                alignItems: "flex-start",
                padding: `0 ${shape === "pill" ? 22 : 15}px`,
                borderRadius: shape === "pill" || shape === "person" ? 60 : shape === "gate" ? 10 : 18,
                background: shape === "pill" ? "#27272a" : "#18181b",
                border: `1.5px solid ${shape === "pill" ? "#27272a" : shape === "gate" ? "#fbbf24" : "#3f3f46"}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", height: Math.min(height, HEAD_HEIGHT) * scale - 3 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSlim ? 20 : 45,
                    height: 45,
                    flexShrink: 0,
                    borderRadius: shape === "person" ? 45 : 12,
                    background: isSlim ? "transparent" : back,
                  }}
                >
                  {plain(<Icon size={isSlim ? 20 : 23} strokeWidth={1.75} color={isSlim ? "#e4e4e7" : color} />)}
                </div>
                <div style={{ display: "flex", flexDirection: "column", marginLeft: 13 }}>
                  <div style={{ fontSize: isSlim ? 16 : 18, fontWeight: 700, lineHeight: 1.3, whiteSpace: "nowrap" }}>{node.label}</div>
                  {!isSlim && <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.35, whiteSpace: "nowrap", color: "#a1a1aa" }}>{node.does}</div>}
                </div>
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, bottom: 0, width: window.width, height: 48, background: "linear-gradient(to top, #0c0c0e, rgba(12, 12, 14, 0))" }} />
      </div>
    </>,
  );
}

/** For the home page: the name, the role and the photo on the record, as in the hero. */
export async function homePicture({ title, text, more }: { title: string; text: string; more: string }) {
  const photo = `data:image/jpeg;base64,${(await asset("public/photo.jpeg")).toString("base64")}`;
  return picture(
    <>
      <div style={{ position: "absolute", left: 64, top: 0, bottom: 60, width: 660, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontSize: 112, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.04em" }}>{title}</div>
        <div style={{ maxWidth: 550, fontSize: 42, fontWeight: 500, marginTop: 24, lineHeight: 1.25, color: "#e4e4e7" }}>{text}</div>
        <div style={{ fontSize: 32, fontWeight: 500, marginTop: 20, color: "#a1a1aa" }}>{more}</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 720,
          top: 76,
          width: 408,
          height: 408,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 999,
          background: "#d4d4d8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 326, height: 326, borderRadius: 999, background: "#27272a" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={photo} width={292} height={292} style={{ borderRadius: 999, objectFit: "cover" }} />
        </div>
      </div>
    </>,
  );
}
