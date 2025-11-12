// app/dashboard/assets/actions.ts
"use server";

import { createSupabaseServer } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";

export async function setCoverAction(formData: FormData) {
  const projectId = formData.get("project_id") as string;
  const assetId = formData.get("asset_id") as string;
  const supabase = await createSupabaseServer();

  await supabase
    .from("projects")
    .update({ cover_asset_id: assetId, cover_url: null }) // normaliza p/ usar asset
    .eq("id", projectId);

  revalidatePath("/dashboard/assets");
  revalidatePath(`/dashboard/projects/${projectId}/edit`);
  revalidatePath("/dashboard"); // KPI/Recentes
}

export async function deleteAssetAction(formData: FormData) {
  const assetId = formData.get("asset_id") as string;
  const path = formData.get("path") as string;

  const supabase = await createSupabaseServer();

  // 1) apaga no Storage (o path público é assets/<project>/<file>)
  const objectPath = path.replace(/^assets\//, ""); // storage expects sem o prefixo do bucket
  await supabase.storage.from("assets").remove([objectPath]);

  // 2) apaga na DB
  await supabase.from("assets").delete().eq("id", assetId);

  revalidatePath("/dashboard/assets");
  revalidatePath("/dashboard");
}
