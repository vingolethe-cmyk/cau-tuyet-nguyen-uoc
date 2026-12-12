import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  VALID_AURORAS,
  VALID_SCENES,
  type AuroraColor,
  type SceneType,
} from "@/lib/types";

const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function generateShortSlug(length = 8): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SLUG_ALPHABET[bytes[i] % SLUG_ALPHABET.length];
  }
  return out;
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bạn cần đăng nhập để tạo cầu tuyết." },
        { status: 401 }
      );
    }

    // Nếu user đã có cầu tuyết rồi thì trả về cầu hiện có
    const { data: existing } = await supabase
      .from("globes")
      .select("id, owner_id, slug, title, scene, aurora_color, created_at")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ globe: existing }, { status: 200 });
    }

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const scene = body.scene as SceneType;
    const auroraColor = body.aurora_color as AuroraColor;

    if (!title || title.length > 80) {
      return NextResponse.json(
        { error: "Tên cầu tuyết phải từ 1 đến 80 ký tự." },
        { status: 400 }
      );
    }
    if (!VALID_SCENES.has(scene)) {
      return NextResponse.json(
        { error: "Phong cảnh đã chọn không hợp lệ." },
        { status: 400 }
      );
    }
    if (!VALID_AURORAS.has(auroraColor)) {
      return NextResponse.json(
        { error: "Màu cực quang đã chọn không hợp lệ." },
        { status: 400 }
      );
    }

    for (let attempt = 0; attempt < 6; attempt++) {
      const slug = generateShortSlug(8);
      const { data: created, error } = await supabase
        .from("globes")
        .insert({
          owner_id: user.id,
          slug,
          title,
          scene,
          aurora_color: auroraColor,
        })
        .select("id, owner_id, slug, title, scene, aurora_color, created_at")
        .single();

      if (!error && created) {
        return NextResponse.json({ globe: created }, { status: 201 });
      }

      // Thử sinh lại nếu trùng mã slug (Postgres unique_violation = 23505)
      if (error && error.code !== "23505") {
        return NextResponse.json(
          { error: "Không thể lưu cầu tuyết. Vui lòng thử lại." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: "Không thể sinh mã link duy nhất, vui lòng thử lại." },
      { status: 500 }
    );
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }
}
