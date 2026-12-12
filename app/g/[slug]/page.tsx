import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import {
  getUnlockTimestampMs,
  isGlobeUnlocked,
  sanitizeWishForClient,
} from "@/lib/timelock";
import type { CharmType, GlobeRecord, WishPublicDTO } from "@/lib/types";
import { PublicGlobeClient } from "@/components/globe/PublicGlobeClient";

export const dynamic = "force-dynamic";

interface GlobePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: GlobePageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: globe } = await supabase
    .from("globes")
    .select("title")
    .eq("slug", slug)
    .maybeSingle();

  if (!globe) {
    return { title: "Không tìm thấy cầu tuyết — Cầu Tuyết Nguyện Ước" };
  }

  return {
    title: `${globe.title} — Cầu Tuyết Nguyện Ước`,
    description: `Gửi điều ước Giáng Sinh bí mật vào "${globe.title}". Lời chúc sẽ mở khóa lúc 00:00 ngày 25/12!`,
  };
}

export default async function PublicGlobePage({ params }: GlobePageProps) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: globeData } = await supabase
    .from("globes")
    .select("id, owner_id, slug, title, scene, aurora_color, created_at")
    .eq("slug", slug)
    .maybeSingle();

  if (!globeData) {
    notFound();
  }

  const globe = globeData as GlobeRecord;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = Boolean(user && user.id === globe.owner_id);

  // Kiểm tra Time-lock phía Server (00:00 ngày 25/12 GMT+7 hoặc NEXT_PUBLIC_UNLOCK_OVERRIDE=true)
  const unlockTimestampMs = getUnlockTimestampMs(globe.created_at);
  const unlocked = isGlobeUnlocked(globe.created_at);

  let safeWishes: WishPublicDTO[] = [];

  if (unlocked) {
    const adminSupabase = createSupabaseAdminClient();
    const { data: rows } = await adminSupabase
      .from("wishes")
      .select("id, globe_id, sender_name, charm_type, created_at, message")
      .eq("globe_id", globe.id)
      .order("created_at", { ascending: false });

    safeWishes = (rows ?? []).map((row) =>
      sanitizeWishForClient(
        {
          id: row.id as string,
          globe_id: row.globe_id as string,
          sender_name: row.sender_name as string,
          charm_type: row.charm_type as CharmType,
          created_at: row.created_at as string,
          message: row.message as string,
        },
        true
      )
    );
  } else {
    // Tuyệt đối KHÔNG truy vấn cột `message` khi chưa đến 00:00 ngày 25/12 (GMT+7)
    const { data: rows } = await supabase
      .from("wishes")
      .select("id, globe_id, sender_name, charm_type, created_at")
      .eq("globe_id", globe.id)
      .order("created_at", { ascending: false });

    safeWishes = (rows ?? []).map((row) =>
      sanitizeWishForClient(
        {
          id: row.id as string,
          globe_id: row.globe_id as string,
          sender_name: row.sender_name as string,
          charm_type: row.charm_type as CharmType,
          created_at: row.created_at as string,
        },
        false
      )
    );
  }

  return (
    <PublicGlobeClient
      globe={globe}
      initialWishes={safeWishes}
      isOwner={isOwner}
      isUnlocked={unlocked}
      unlockTimestampMs={unlockTimestampMs}
    />
  );
}
