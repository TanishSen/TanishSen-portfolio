import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement, ReactNode } from "react";
import { KIND_LOOK } from "@/components/flow/kind";
import { placeWide } from "./flow/layout";
import type { EdgeTint, Flow, NodeKind } from "./flow/types";

export const ogSize = { width: 1200, height: 630 };

// These pictures are drawn outside the page and cannot read its CSS. The values are the dark theme's.
const EDGE: Record<EdgeTint, string> = { primary: "#818cf8", blue: "#60a5fa", rose: "#fb7185", emerald: "#34d399", amber: "#fbbf24", zinc: "#71717a" };
const KIND: Record<NodeKind, { back: string; icon: string }> = {
  start: { back: "#272b52", icon: "#a5b4fc" },
  router: { back: "#3a2247", icon: "#c084fc" },
  agent: { back: "#42300f", icon: "#fbbf24" },
  tool: { back: "#152f4d", icon: "#60a5fa" },
  data: { back: "#44202b", icon: "#fb7185" },
  check: { back: "#123a30", icon: "#34d399" },
  human: { back: "#3a2247", icon: "#c084fc" },
  end: { back: "#272b52", icon: "#a5b4fc" },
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

/** For a project: its name, one sentence, and the real graph of its flow on a staff. */
export function projectPicture({ title, text, flow }: { title: string; text: string; flow: Flow }) {
  const placed = placeWide(flow);
  // The graph fills the width, unless a tall one would run into the title.
  const box = { x: 14, y: 14, width: placed.width - 28, height: placed.height - 28 };
  const scale = Math.min(1072 / box.width, 296 / box.height);
  const width = box.width * scale;
  const height = box.height * scale;
  const left = (ogSize.width - width) / 2;
  const top = 222 + (296 - height) / 2;
  const badge = 58;

  return picture(
    <>
      <div style={{ position: "absolute", left: 64, width: 1072, top: 48, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{title}</div>
        <div style={{ fontSize: 36, fontWeight: 500, marginTop: 10, color: "#d4d4d8" }}>{text}</div>
      </div>
      {[-2, -1, 0, 1, 2].map((line) => (
        <div
          key={line}
          style={{ position: "absolute", left: 0, width: ogSize.width, height: 1, top: top + (placed.main - box.y) * scale + line * 13, background: "rgba(165, 180, 252, 0.22)" }}
        />
      ))}
      <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} width={width} height={height} fill="none" style={{ position: "absolute", left, top }}>
        {placed.edges.map(({ key, edge, d }) => (
          <path key={key} d={d} stroke={EDGE[edge.tint ?? "primary"]} strokeWidth={4 / scale} strokeLinecap="round" />
        ))}
      </svg>
      {placed.order.map((node) => {
        const { icon: Icon } = KIND_LOOK[node.kind];
        const { back, icon } = KIND[node.kind];
        return (
          <div
            key={node.id}
            style={{
              position: "absolute",
              left: left + (placed.at[node.id].x - box.x) * scale - badge / 2,
              top: top + (placed.at[node.id].y - box.y) * scale - badge / 2,
              width: badge,
              height: badge,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              background: back,
              border: "4px solid #101229",
            }}
          >
            {plain(<Icon size={28} color={icon} />)}
          </div>
        );
      })}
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
