// app/dashboard/assets/AssetCardClient.tsx
"use client";

import Image from "next/image";
import { setCoverAction, deleteAssetAction } from "./actions";

export default function AssetCardClient({
  asset,
  projectTitle,
  publicUrl,
}: {
  asset: { id: string; project_id: string; path: string; kind: string; position: number };
  projectTitle?: string;
  publicUrl?: string | null;
}) {
  const isImg = (publicUrl ?? "").match(/\.(png|jpe?g|webp|gif|avif)$/i);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <div className="aspect-[16/9] w-full bg-black/20">
        {isImg && publicUrl ? (
          <Image src={publicUrl} alt="asset" width={800} height={450} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs opacity-70">
            {asset.kind.toUpperCase()}
          </div>
        )}
      </div>

      <div className="p-4 text-sm">
        <div className="flex items-center justify-between">
          <div className="line-clamp-1 opacity-80">{projectTitle ?? "Sem projeto"}</div>
          <div className="opacity-60">#{asset.position}</div>
        </div>
        <div className="mt-1 truncate text-xs opacity-60">{asset.path}</div>

        <div className="mt-3 flex gap-2">
          <form action={setCoverAction}>
            <input type="hidden" name="project_id" value={asset.project_id} />
            <input type="hidden" name="asset_id" value={asset.id} />
            <button className="rounded-lg bg-emerald-500 px-3 py-1.5 font-semibold text-slate-900 hover:bg-emerald-400">
              Definir como Capa
            </button>
          </form>

          <form action={deleteAssetAction}>
            <input type="hidden" name="asset_id" value={asset.id} />
            <input type="hidden" name="path" value={asset.path} />
            <button className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 hover:bg-white/10">
              Apagar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
