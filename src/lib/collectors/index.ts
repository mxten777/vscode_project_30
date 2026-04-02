/**
 * Grant Collector — 수집기 통합 모듈
 * 모든 소스 수집 후 Supabase에 upsert
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { collectNtisGrants } from "./ntis";
import { collectBizInfoGrants } from "./bizinfo";
import { collectIrisGrants } from "./iris";
import type { RawGrantData, GrantStatus } from "@/types";

function determineStatus(
  startDate: string | undefined,
  endDate: string | undefined
): GrantStatus {
  const now = new Date();
  if (endDate && new Date(endDate) < now) return "closed";
  if (startDate && new Date(startDate) > now) return "upcoming";
  return "open";
}

async function upsertGrants(grants: RawGrantData[]): Promise<{
  new_grants: number;
  updated_grants: number;
}> {
  const supabase = createAdminClient();

  const rows = grants.map((g) => ({
    source: g.source,
    source_id: g.source_id || null,
    title: g.title,
    agency: g.agency,
    description: g.description || null,
    budget: g.budget || null,
    budget_text: g.budget_text || null,
    category: g.category || null,
    region: g.region || null,
    target: g.target || null,
    start_date: g.start_date || null,
    end_date: g.end_date || null,
    url: g.url || null,
    status: determineStatus(g.start_date, g.end_date),
    raw_data: { ...g } as Record<string, unknown>,
  }));

  // Fetch existing source_ids to calculate new vs updated
  const sourceIds = rows
    .filter((r) => r.source_id)
    .map((r) => r.source_id as string);

  const { data: existing } = await supabase
    .from("grants")
    .select("source_id")
    .in("source_id", sourceIds);

  const existingIds = new Set((existing ?? []).map((e) => e.source_id));
  const new_grants = rows.filter((r) => !existingIds.has(r.source_id ?? "")).length;
  const updated_grants = rows.filter(
    (r) => r.source_id && existingIds.has(r.source_id)
  ).length;

  const { error } = await supabase
    .from("grants")
    .upsert(rows, { onConflict: "source,source_id", ignoreDuplicates: false });

  if (error) {
    throw new Error(`Upsert failed: ${error.message}`);
  }

  return { new_grants, updated_grants };
}

export async function runAllCollectors(): Promise<{
  total_fetched: number;
  new_grants: number;
  updated_grants: number;
  sources: Record<string, { fetched: number; error?: string }>;
}> {
  const results: Record<string, { fetched: number; error?: string }> = {};
  let allGrants: RawGrantData[] = [];

  // NTIS
  try {
    const ntis = await collectNtisGrants();
    results.ntis = { fetched: ntis.length };
    allGrants = allGrants.concat(ntis);
  } catch (e) {
    results.ntis = { fetched: 0, error: String(e) };
  }

  // BizInfo
  try {
    const biz = await collectBizInfoGrants();
    results.bizinfo = { fetched: biz.length };
    allGrants = allGrants.concat(biz);
  } catch (e) {
    results.bizinfo = { fetched: 0, error: String(e) };
  }

  // IRIS
  try {
    const iris = await collectIrisGrants();
    results.iris = { fetched: iris.length };
    allGrants = allGrants.concat(iris);
  } catch (e) {
    results.iris = { fetched: 0, error: String(e) };
  }

  const { new_grants, updated_grants } = await upsertGrants(allGrants);

  return {
    total_fetched: allGrants.length,
    new_grants,
    updated_grants,
    sources: results,
  };
}
