/**
 * GET /api/grants — 과제 목록 검색
 * Query params: keyword, agency, budget_min, budget_max, category,
 *               region, status, end_before, page, per_page, sort, order
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { GrantSearchParams } from "@/types";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const params: GrantSearchParams = {
    keyword: sp.get("keyword") ?? undefined,
    agency: sp.get("agency") ?? undefined,
    budget_min: sp.get("budget_min") ? Number(sp.get("budget_min")) : undefined,
    budget_max: sp.get("budget_max") ? Number(sp.get("budget_max")) : undefined,
    category: sp.get("category") ?? undefined,
    region: sp.get("region") ?? undefined,
    status: (sp.get("status") as GrantSearchParams["status"]) ?? undefined,
    end_before: sp.get("end_before") ?? undefined,
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    per_page: Math.min(Number(sp.get("per_page") ?? 20), 100),
    sort: (sp.get("sort") as GrantSearchParams["sort"]) ?? "created_at",
    order: (sp.get("order") as GrantSearchParams["order"]) ?? "desc",
  };

  let query = supabase.from("grants").select("*", { count: "exact" });

  if (params.keyword) {
    query = query.or(
      `title.ilike.%${params.keyword}%,description.ilike.%${params.keyword}%,agency.ilike.%${params.keyword}%`
    );
  }

  if (params.agency) {
    query = query.ilike("agency", `%${params.agency}%`);
  }

  if (params.budget_min) {
    query = query.gte("budget", params.budget_min);
  }

  if (params.budget_max) {
    query = query.lte("budget", params.budget_max);
  }

  if (params.category) {
    query = query.ilike("category", `%${params.category}%`);
  }

  if (params.region) {
    query = query.or(`region.eq.전국,region.ilike.%${params.region}%`);
  }

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (params.end_before) {
    query = query.lte("end_date", params.end_before);
  }

  const page = params.page ?? 1;
  const perPage = params.per_page ?? 20;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  query = query
    .order(params.sort ?? "created_at", {
      ascending: params.order === "asc",
    })
    .range(from, to);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data: data ?? [],
    total: count ?? 0,
    page,
    per_page: perPage,
    total_pages: Math.ceil((count ?? 0) / perPage),
  });
}
