import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateGlobeForm } from "@/components/create/CreateGlobeForm";

export const dynamic = "force-dynamic";

export default async function CreateGlobePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: existingGlobe } = await supabase
    .from("globes")
    .select("slug")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingGlobe?.slug) {
    redirect(`/g/${existingGlobe.slug}`);
  }

  const emailPrefix = user.email?.split("@")[0]?.replace(/[^a-zA-Z0-9À-ỹ]/g, " ").trim();
  const defaultNameHint = emailPrefix ? emailPrefix.slice(0, 24) : "Bạn";

  return <CreateGlobeForm defaultNameHint={defaultNameHint} />;
}
