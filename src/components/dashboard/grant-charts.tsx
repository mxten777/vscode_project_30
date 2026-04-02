"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { formatBudget } from "@/lib/utils";

const BAR_COLORS = [
  "#6366f1", "#8b5cf6", "#06b6d4", "#10b981",
  "#f59e0b", "#ef4444", "#ec4899", "#3b82f6",
];

const PIE_COLORS: Record<string, string> = {
  ntis: "#6366f1",
  bizinfo: "#10b981",
  iris: "#8b5cf6",
};

const TOOLTIP_STYLE = {
  borderRadius: "10px",
  border: "1px solid #e5e7eb",
  backgroundColor: "#ffffff",
  boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
  fontSize: "12px",
  padding: "8px 12px",
};

const SOURCE_LABELS: Record<string, string> = {
  ntis: "NTIS",
  bizinfo: "기업마당",
  iris: "IRIS",
};

interface CategoryData  { category: string; count: number; }
interface MonthlyData   { month: string; count: number; avg_budget: number; }
interface SourceData    { source: string; count: number; }

export function CategoryBarChart({ data }: { data: CategoryData[] }) {
  if (!data.length) {
    return (
      <div className="flex h-52 items-center justify-center text-[13px] text-gray-300">
        데이터 없음
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ left: -8, right: 8, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
        <XAxis
          dataKey="category"
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={false}
          width={28}
        />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(99,102,241,0.04)" }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} name="과제 수" maxBarSize={40}>
          {data.map((_, index) => (
            <Cell key={index} fill={BAR_COLORS[index % BAR_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MonthlyLineChart({ data }: { data: MonthlyData[] }) {
  const formatted = data.map((d) => ({
    ...d,
    month: d.month?.slice(0, 7) ?? d.month,
  }));

  if (!formatted.length) {
    return (
      <div className="flex h-52 items-center justify-center text-[13px] text-gray-300">
        데이터 없음
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={formatted} margin={{ left: -8, right: 8, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={false}
          width={28}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: "rgba(99,102,241,0.04)" }}
          formatter={(value: number, name: string) => {
            if (name === "avg_budget") return [formatBudget(value), "평균 지원금"];
            return [value, "과제 수"];
          }}
        />
        <Bar dataKey="count" fill="#818cf8" radius={[6, 6, 0, 0]} name="과제 수" maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const RADIAN = Math.PI / 180;
function CustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }: {
  cx: number; cy: number; midAngle: number;
  innerRadius: number; outerRadius: number; percent: number;
}) {
  if (percent < 0.08) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

export function SourcePieChart({ data }: { data: SourceData[] }) {
  if (!data.length) {
    return (
      <div className="flex h-52 items-center justify-center text-[13px] text-gray-300">
        데이터 없음
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          outerRadius={80}
          innerRadius={44}
          dataKey="count"
          nameKey="source"
          labelLine={false}
          label={CustomLabel as never}
        >
          {data.map((entry, index) => (
            <Cell
              key={entry.source}
              fill={PIE_COLORS[entry.source] ?? BAR_COLORS[index % BAR_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(value: number, name: string) => [value.toLocaleString(), SOURCE_LABELS[name] ?? name]}
        />
        <Legend
          formatter={(value) => SOURCE_LABELS[value] ?? value}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
