import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { Badge } from "@/components/ui/badge";
import {
  formatBudget,
  formatDate,
  formatDeadline,
  getSourceLabel,
  getStatusLabel,
} from "@/lib/utils";
import {
  ExternalLink,
  Calendar,
  MapPin,
  Building2,
  DollarSign,
  Users,
  Clock,
} from "lucide-react";
import type { Grant } from "@/types";

export const revalidate = 300;

async function getGrant(id: string): Promise<Grant | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("grants").select("*").eq("id", id).single();
  return data;
}

interface InfoRowProps {
  icon: React.ElementType;
  label: string;
  value: string;
}
function InfoRow({ icon: Icon, label, value }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default async function GrantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const grant = await getGrant(id);
  if (!grant) notFound();

  const deadline = formatDeadline(grant.end_date);
  const isOpen = grant.status === "open";

  return (
    <div>
      <Header title="과제 상세" />

      <div className="p-6">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            {/* Badges */}
            <div className="mb-4 flex flex-wrap gap-2">
              <Badge variant="default">{getSourceLabel(grant.source)}</Badge>
              <Badge variant={isOpen ? "success" : "secondary"}>
                {getStatusLabel(grant.status)}
              </Badge>
              {grant.category && <Badge variant="secondary">{grant.category}</Badge>}
            </div>

            {/* Title */}
            <h1 className="mb-2 text-2xl font-bold text-gray-900">{grant.title}</h1>
            <p className="mb-6 text-gray-500">{grant.agency}</p>

            {/* Key Info Grid */}
            <div className="mb-6 grid grid-cols-1 gap-1 rounded-lg bg-gray-50 p-4 sm:grid-cols-2">
              <InfoRow
                icon={DollarSign}
                label="지원금"
                value={grant.budget_text ?? formatBudget(grant.budget)}
              />
              <InfoRow
                icon={Clock}
                label="마감일"
                value={deadline}
              />
              {grant.start_date && (
                <InfoRow
                  icon={Calendar}
                  label="접수 시작"
                  value={formatDate(grant.start_date)}
                />
              )}
              {grant.end_date && (
                <InfoRow
                  icon={Calendar}
                  label="접수 마감"
                  value={formatDate(grant.end_date)}
                />
              )}
              {grant.region && (
                <InfoRow icon={MapPin} label="지역" value={grant.region} />
              )}
              {grant.target && (
                <InfoRow icon={Users} label="지원 대상" value={grant.target} />
              )}
              <InfoRow
                icon={Building2}
                label="수집 소스"
                value={getSourceLabel(grant.source)}
              />
              <InfoRow
                icon={Calendar}
                label="등록일"
                value={formatDate(grant.created_at)}
              />
            </div>

            {/* Description */}
            {grant.description && (
              <div className="mb-6">
                <h2 className="mb-2 text-base font-semibold text-gray-900">사업 개요</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {grant.description}
                </p>
              </div>
            )}

            {/* CTA */}
            {grant.url && (
              <a
                href={grant.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
              >
                원문 바로가기
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
