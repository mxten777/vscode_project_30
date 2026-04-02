"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CATEGORIES, REGIONS } from "@/lib/utils";
import type { AlertRule } from "@/types";

const schema = z.object({
  name: z.string().min(1, "알림 이름을 입력하세요").max(100),
  keyword: z.string().optional(),
  agency: z.string().optional(),
  budget_min: z.coerce.number().positive().optional().or(z.literal("")),
  budget_max: z.coerce.number().positive().optional().or(z.literal("")),
  category: z.string().optional(),
  region: z.string().optional(),
  notify_email: z.boolean().default(true),
  notify_kakao: z.boolean().default(false),
});

type FormData = z.infer<typeof schema>;

interface AlertRuleFormProps {
  initial?: Partial<AlertRule>;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function AlertRuleForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "저장",
}: AlertRuleFormProps) {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? "",
      keyword: initial?.keyword ?? "",
      agency: initial?.agency ?? "",
      budget_min: initial?.budget_min ?? ("" as unknown as number),
      budget_max: initial?.budget_max ?? ("" as unknown as number),
      category: initial?.category ?? "",
      region: initial?.region ?? "",
      notify_email: initial?.notify_email ?? true,
      notify_kakao: initial?.notify_kakao ?? false,
    },
  });

  const handleFormSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* 알림 이름 */}
      <div className="space-y-1.5">
        <Label htmlFor="name">알림 이름 *</Label>
        <Input
          id="name"
          placeholder="예: AI 스마트팩토리 알림"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-xs text-red-500">{errors.name.message}</p>
        )}
      </div>

      {/* 키워드 */}
      <div className="space-y-1.5">
        <Label htmlFor="keyword">키워드</Label>
        <Input
          id="keyword"
          placeholder="예: AI, 스마트팩토리, 바이오"
          {...register("keyword")}
        />
        <p className="text-xs text-gray-500">과제명, 설명, 분야에서 검색됩니다.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* 기관 */}
        <div className="space-y-1.5">
          <Label htmlFor="agency">기관</Label>
          <Input id="agency" placeholder="예: 산업통상자원부" {...register("agency")} />
        </div>

        {/* 기술분야 */}
        <div className="space-y-1.5">
          <Label htmlFor="category">기술분야</Label>
          <Select id="category" {...register("category")}>
            <option value="">전체</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>

        {/* 지역 */}
        <div className="space-y-1.5">
          <Label htmlFor="region">지역</Label>
          <Select id="region" {...register("region")}>
            <option value="">전체</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </Select>
        </div>

        {/* 지원금 최소 */}
        <div className="space-y-1.5">
          <Label htmlFor="budget_min">지원금 최소 (원)</Label>
          <Input
            id="budget_min"
            type="number"
            placeholder="예: 50000000"
            {...register("budget_min")}
          />
        </div>

        {/* 지원금 최대 */}
        <div className="space-y-1.5">
          <Label htmlFor="budget_max">지원금 최대 (원)</Label>
          <Input
            id="budget_max"
            type="number"
            placeholder="예: 1000000000"
            {...register("budget_max")}
          />
        </div>
      </div>

      {/* 알림 채널 */}
      <div>
        <Label className="mb-2 block">알림 채널</Label>
        <div className="flex gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" {...register("notify_email")} className="rounded" />
            이메일
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" {...register("notify_kakao")} className="rounded" />
            카카오톡 (옵션)
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "저장 중..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            취소
          </Button>
        )}
      </div>
    </form>
  );
}
