import { ImageResponse } from "next/og";
export const runtime = "edge";
export function GET() {
  const size = 192;
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#07111f", color: "#16d6a3", fontSize: 300, fontWeight: 800, border: "18px solid #16d6a3", borderRadius: 96 }}>G</div>),
    { width: size, height: size },
  );
}
