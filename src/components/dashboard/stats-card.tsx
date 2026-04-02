import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  accentColor?: string;   // Tailwind bg class for icon bg  e.g. "bg-indigo-500"
  iconColor?: string;     // icon text color class
  borderColor?: string;   // left border hex or CSS color
  delay?: string;
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  accentColor = "bg-indigo-500",
  iconColor = "text-white",
  borderColor = "#6366f1",
  delay,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        "card-premium relative overflow-hidden py-5 pl-5 pr-4 animate-fade-up",
        delay
      )}
      style={{ borderLeft: `3px solid ${borderColor}` }}
    >
      {/* Subtle bg gradient */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          background: `radial-gradient(ellipse at top left, ${borderColor} 0%, transparent 70%)`,
        }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{title}</p>
          <p className="stats-value mt-1 text-[26px] font-bold tracking-tight leading-none text-gray-900">
            {value}
          </p>
          {description && (
            <p className="mt-1 text-[11px] text-gray-400 truncate">{description}</p>
          )}
          {trend && (
            <p
              className={cn(
                "mt-1.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
                trend.value >= 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600"
              )}
            >
              {trend.value >= 0 ? "▲" : "▼"}
              {Math.abs(trend.value)} {trend.label}
            </p>
          )}
        </div>
        <div className={cn("flex-shrink-0 rounded-xl p-2.5", accentColor)}>
          <Icon className={cn("h-4 w-4", iconColor)} />
        </div>
      </div>
    </div>
  );
}
