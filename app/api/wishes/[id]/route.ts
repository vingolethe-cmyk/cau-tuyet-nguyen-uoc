import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Bạn cần đăng nhập để xóa lời chúc." },
      { status: 401 }
    );
  }

  // Kiểm tra quyền chủ sở hữu quả cầu trước khi xóa (cộng thêm RLS ở tầng PostgreSQL)
  const { data: wish } = await supabase
    .from("wishes")
    .select("id, globe_id")
    .eq("id", id)
    .maybeSingle();

  if (!wish) {
    return NextResponse.json(
      { error: "Không tìm thấy lời chúc cần xóa." },
      { status: 404 }
    );
  }

  const { data: globe } = await supabase
    .from("globes")
    .select("owner_id")
    .eq("id", wish.globe_id)
    .maybeSingle();

  if (!globe || globe.owner_id !== user.id) {
    return NextResponse.json(
      { error: "Chỉ chủ nhân quả cầu mới có quyền xóa lời chúc." },
      { status: 403 }
    );
  }

  const { error } = await supabase.from("wishes").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Không thể xóa lời chúc lúc này." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
