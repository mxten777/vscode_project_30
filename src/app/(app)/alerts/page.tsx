"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { AlertRuleForm } from "@/components/alerts/alert-rule-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Plus,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  X,
} from "lucide-react";
import { formatDate, getStatusLabel } from "@/lib/utils";
import type { AlertRule } from "@/types";

async function fetchAlerts(): Promise<AlertRule[]> {
  const res = await fetch("/api/alerts");
  if (!res.ok) return [];
  const { data } = await res.json();
  return data;
}

export default function AlertsPage() {
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editRule, setEditRule] = useState<AlertRule | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    fetchAlerts().then(setRules).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (data: Record<string, unknown>) => {
    setFormError(null);
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const { data: rule } = await res.json();
      setRules((prev) => [rule, ...prev]);
      setShowForm(false);
    } else {
      const err = await res.json();
      setFormError(err.error ?? "오류가 발생했습니다.");
    }
  };

  const handleUpdate = async (data: Record<string, unknown>) => {
    if (!editRule) return;
    const res = await fetch(`/api/alerts/${editRule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const { data: updated } = await res.json();
      setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditRule(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("알림 규칙을 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/alerts/${id}`, { method: "DELETE" });
    if (res.ok) setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleToggle = async (rule: AlertRule) => {
    const res = await fetch(`/api/alerts/${rule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_enabled: !rule.is_enabled }),
    });
    if (res.ok) {
      const { data: updated } = await res.json();
      setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    }
  };

  return (
    <div>
      <Header title="알림 설정" description="원하는 조건의 과제 알림을 설정하세요" />

      <div className="p-4 sm:p-6 space-y-5">
        {/* Add / Edit Form */}
        {(showForm || editRule) && (
          <div className="rounded-xl border border-indigo-200 bg-white p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">
                {editRule ? "알림 규칙 수정" : "새 알림 규칙 추가"}
              </h2>
              <button
                onClick={() => { setShowForm(false); setEditRule(null); setFormError(null); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}
            <AlertRuleForm
              initial={editRule ?? undefined}
              onSubmit={editRule ? handleUpdate : handleCreate}
              onCancel={() => { setShowForm(false); setEditRule(null); setFormError(null); }}
              submitLabel={editRule ? "수정 저장" : "알림 추가"}
            />
          </div>
        )}

        {/* Header Row */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            총 <strong>{rules.length}</strong>개의 알림 규칙
          </p>
          {!showForm && !editRule && (
            <Button onClick={() => setShowForm(true)} size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              알림 추가
            </Button>
          )}
        </div>

        {/* Rules List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : rules.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-20 text-center text-gray-400">
            <Bell className="mb-3 h-10 w-10 opacity-30" />
            <p className="font-medium">설정된 알림이 없습니다</p>
            <p className="text-sm mt-1 opacity-70">+ 알림 추가 버튼으로 첫 번째 알림을 만들어보세요</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className={`rounded-xl border bg-white p-5 transition-opacity ${
                  rule.is_enabled ? "border-gray-200 opacity-100" : "border-gray-100 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="mb-2 flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{rule.name}</span>
                      {rule.is_enabled ? (
                        <Badge variant="success">활성</Badge>
                      ) : (
                        <Badge variant="secondary">비활성</Badge>
                      )}
                      {rule.notify_email && <Badge variant="default">이메일</Badge>}
                      {rule.notify_kakao && <Badge variant="default">카카오톡</Badge>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                      {rule.keyword && <span>키워드: <strong>{rule.keyword}</strong></span>}
                      {rule.agency && <span>기관: <strong>{rule.agency}</strong></span>}
                      {rule.category && <span>분야: <strong>{rule.category}</strong></span>}
                      {rule.region && <span>지역: <strong>{rule.region}</strong></span>}
                      {rule.budget_min && (
                        <span>최소: <strong>{(rule.budget_min / 100_000_000).toFixed(1)}억원+</strong></span>
                      )}
                    </div>
                    {rule.last_run_at && (
                      <p className="mt-1.5 text-xs text-gray-400">
                        마지막 실행: {formatDate(rule.last_run_at)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleToggle(rule)}
                      title={rule.is_enabled ? "비활성화" : "활성화"}
                      className="text-gray-400 hover:text-indigo-500 transition-colors"
                    >
                      {rule.is_enabled ? (
                        <ToggleRight className="h-6 w-6 text-indigo-500" />
                      ) : (
                        <ToggleLeft className="h-6 w-6" />
                      )}
                    </button>
                    <button
                      onClick={() => setEditRule(rule)}
                      className="text-gray-400 hover:text-blue-500 transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(rule.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
