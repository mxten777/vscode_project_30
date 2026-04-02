/**
 * GET /api/grants/[id] — 과제 상세
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const { data, error } = await supabase
    .from("grants")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Grant not found" }, { status: 404 });
  }

  // 즐겨찾기 여부 포함
  const { data: fav } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("grant_id", id)
    .maybeSingle();

  return NextResponse.json({ data: { ...data, is_favorite: !!fav } });
}
