import { ImageResponse } from "next/og";
import { createSupabaseServer } from "@/lib/supabase-server";

export const runtime = "edge";
export const alt = "OG Project";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const supabase = await createSupabaseServer();
  const { data: p } = await supabase.from("projects")
    .select("title,summary,cover_url").eq("slug", params.slug).single();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          padding: "48px",
          background: "#0D0D0D",
          color: "white",
          justifyContent: "flex-end",
          backgroundImage: p?.cover_url ? `url(${p.cover_url})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div style={{ backdropFilter: "blur(6px)", background: "rgba(0,0,0,.45)", padding: "24px", borderRadius: "16px" }}>
          <div style={{ fontSize: 48, fontWeight: 700 }}>{p?.title || "Projeto"}</div>
          {p?.summary && <div style={{ fontSize: 24, opacity: .85, marginTop: 8 }}>{p.summary}</div>}
        </div>
      </div>
    ),
    { ...size }
  );
}
