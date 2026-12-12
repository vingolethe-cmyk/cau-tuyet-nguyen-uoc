import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import {
  getUnlockTimestampMs,
  isGlobeUnlocked,
  sanitizeWishForClient,
} from "@/lib/timelock";
import { VALID_CHARMS, type CharmType } from "@/lib/types";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const supabase = await createSupabaseServerClient();

  const { data: globe } = await supabase
    .from("globes")
    .select("id, created_at")
    .eq("slug", slug)
    .maybeSingle();

  if (!globe) {
    return NextResponse.json(
      { error: "Không tìm thấy cầu tuyết." },
      { status: 404 }
    );
  }

  const unlocked = isGlobeUnlocked(globe.created_at);
  const unlockTimestampMs = getUnlockTimestampMs(globe.created_at);

  if (unlocked) {
    const adminSupabase = createSupabaseAdminClient();
    const { data: rows, error } = await adminSupabase
      .from("wishes")
      .select("id, globe_id, sender_name, charm_type, created_at, message")
      .eq("globe_id", globe.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Không thể tải danh sách lời chúc." },
        { status: 500 }
      );
    }

    const wishes = (rows ?? []).map((row) =>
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

    return NextResponse.json({
      wishes,
      isUnlocked: true,
      unlockTimestampMs,
    });
  }

  // Khi chưa mở khóa: KHÔNG truy vấn và KHÔNG trả trường `message`
  const { data: rows, error } = await supabase
    .from("wishes")
    .select("id, globe_id, sender_name, charm_type, created_at")
    .eq("globe_id", globe.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Không thể tải danh sách lời chúc." },
      { status: 500 }
    );
  }

  const wishes = (rows ?? []).map((row) =>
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

  return NextResponse.json({
    wishes,
    isUnlocked: false,
    unlockTimestampMs,
  });
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const supabase = await createSupabaseServerClient();

    const { data: globe } = await supabase
      .from("globes")
      .select("id, created_at")
      .eq("slug", slug)
      .maybeSingle();

    if (!globe) {
      return NextResponse.json(
        { error: "Không tìm thấy quả cầu tuyết này." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const senderName =
      typeof body.sender_name === "string" ? body.sender_name.trim() : "";
    const message =
      typeof body.message === "string" ? body.message.trim() : "";
    const charmType = body.charm_type as CharmType;

    if (!senderName || senderName.length > 20) {
      return NextResponse.json(
        { error: "Tên người gửi cần từ 1 đến 20 ký tự." },
        { status: 400 }
      );
    }
    if (!message || message.length > 300) {
      return NextResponse.json(
        { error: "Lời chúc cần từ 1 đến 300 ký tự." },
        { status: 400 }
      );
    }
    if (!VALID_CHARMS.has(charmType)) {
      return NextResponse.json(
        { error: "Biểu tượng charm không hợp lệ." },
        { status: 400 }
      );
    }

    // Chỉ RETURNING các cột công khai (không select cột `message` vốn đã REVOKE khỏi anon)
    const { data: inserted, error } = await supabase
      .from("wishes")
      .insert({
        globe_id: globe.id,
        sender_name: senderName,
        charm_type: charmType,
        message,
      })
      .select("id, globe_id, sender_name, charm_type, created_at")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: "Không thể gửi điều ước lúc này. Vui lòng thử lại." },
        { status: 500 }
      );
    }

    const unlocked = isGlobeUnlocked(globe.created_at);
    const safeWish = sanitizeWishForClient(
      {
        id: inserted.id as string,
        globe_id: inserted.globe_id as string,
        sender_name: inserted.sender_name as string,
        charm_type: inserted.charm_type as CharmType,
        created_at: inserted.created_at as string,
        message: unlocked ? message : undefined,
      },
      unlocked
    );

    return NextResponse.json({ wish: safeWish }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Yêu cầu gửi điều ước không hợp lệ." },
      { status: 400 }
    );
  }
}
