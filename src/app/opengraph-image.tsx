import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const dynamic = "force-static";
export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STAGES = [
  "Documents",
  "Extraction",
  "Validation",
  "PostgreSQL",
  "Insights",
];

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#080d16",
        color: "#f4f7fb",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 96, letterSpacing: -3 }}>{profile.name}</div>
        <div style={{ fontSize: 38, color: "#39d0ba", marginTop: 8 }}>
          {profile.title}
        </div>
        <div
          style={{
            fontSize: 32,
            color: "#a3b1c6",
            marginTop: 32,
            maxWidth: 860,
          }}
        >
          {profile.statement}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        {STAGES.map((stage, index) => (
          <div key={stage} style={{ display: "flex", alignItems: "center" }}>
            {index > 0 ? (
              <div style={{ width: 36, height: 2, background: "#3a4c69" }} />
            ) : null}
            <div
              style={{
                display: "flex",
                padding: "12px 20px",
                fontSize: 24,
                border: "2px solid #3a4c69",
                borderRadius: 8,
                background: "#151f30",
              }}
            >
              {stage}
            </div>
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
