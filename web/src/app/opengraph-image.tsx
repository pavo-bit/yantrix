import { ImageResponse } from "next/og";

export const alt = "Yantrix — ERP, Website and Software Development in Odisha";
export const size = { width: 1200, height: 630 };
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
          padding: "72px",
          backgroundColor: "#05070D",
          color: "#F1F4F8",
          border: "2px solid rgba(214, 222, 236, 0.25)",
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: "0.18em", color: "#D6DEEC" }}>
          YANTRIX · ODISHA
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.05 }}>
            Software that runs your business.
          </div>
          <div style={{ fontSize: 28, color: "#A3ACBB" }}>
            ERP systems, search-ready websites, and custom software.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#D6DEEC" }}>
          Book a free consultation
        </div>
      </div>
    ),
    { ...size }
  );
}
