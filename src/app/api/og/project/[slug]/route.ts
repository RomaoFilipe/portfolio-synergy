import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { createSupabaseServer } from "@/lib/supabase-server";

export const runtime = "edge";
export const alt = "OG Project";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const supabase = await createSupabaseServer();
  const { data: p } = await supabase
    .from("projects")
    .select("title, summary, cover_url")
    .eq("slug", slug)
    .single();

  const title = p?.title ?? "Projeto";
  const summary = p?.summary ?? "";
  const hasCover = Boolean(p?.cover_url);

  return new ImageResponse(
    (
      <div
        style={{
          width: `${size.width}px`,
          height: `${size.height}px`,
          display: "flex",
          flexDirection: "column",
          padding: "48px",
          background: "#0D0D0D",
          color: "white",
          justifyContent: "flex-end",
          backgroundImage: hasCover ? `url(${p!.cover_url})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* overlay para legibilidade */}
        <div
          style={{
            backdropFilter: "blur(6px)",
            background: "rgba(0,0,0,.45)",
            padding: "24px",
            borderRadius: "16px",
          }}
        >
          <div style={{ fontSize: 48, fontWeight: 700 }}>{title}</div>
          {summary && (
            <div style={{ fontSize: 24, opacity: 0.85, marginTop: 8 }}>
              {summary}
            </div>
          )}
        </div>
      </div>
    ),
    { width: size.width, height: size.height }
  );
}
