"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function jumlahBelumDibaca(): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase.from("notifikasi").select("id", { count: "exact", head: true }).eq("dibaca", false);
  return count ?? 0;
}

export async function tandaiSemuaDibaca() {
  const supabase = await createClient();
  await supabase.from("notifikasi").update({ dibaca: true }).eq("dibaca", false);
  revalidatePath("/dashboard", "layout");
}
