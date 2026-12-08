import { Activity, BarChart3, TrendingUp } from 'lucide-react';
import type { Language } from '@/src/types/foundation';
import { formatNumber } from '@/src/utils/format';

export interface RegistryChartDatum {
  label: string;
  count: number;
  color: string;
}

interface RegistryBarChartProps {
  data: RegistryChartDatum[];
  language: Language;
  title: string;
  subtitle: string;
  liveLabel: string;
  totalLabel: string;
  shareLabel: string;
}

function normalizeCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function RegistryBarChart({
  data,
  language,
  title,
  subtitle,
  liveLabel,
  totalLabel,
  shareLabel,
}: RegistryBarChartProps) {
  const safeData = data.map((item) => ({
    ...item,
    count: normalizeCount(item.count),
  }));
  const total = safeData.reduce((sum, item) => sum + item.count, 0);
  const maximum = Math.max(1, ...safeData.map((item) => item.count));
  const summary = safeData
    .map((item) => `${item.label}: ${formatNumber(item.count, language)}`)
    .join('. ');

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#DDE7E0] bg-white p-6 text-[#0B100D] shadow-[0_28px_80px_-60px_rgba(23,75,58,0.6)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#3DDC84]/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 border-b border-[#E6EDE8] pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#174B3A] text-[#3DDC84] shadow-[0_14px_30px_-18px_rgba(23,75,58,0.9)]">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8F6ED] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#15803D]">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2BC46F] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#15803D]" />
              </span>
              {liveLabel}
            </span>
            <h3 className="mt-3 font-display text-xl font-extrabold leading-tight text-[#0B100D] sm:text-2xl">
              {title}
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-6 text-[#4B5A52] sm:text-sm">{subtitle}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[#DDE7E0] bg-[#F7FBF8] px-4 py-3 sm:flex-col sm:items-end">
          <div>
            <div className="font-display text-3xl font-extrabold leading-none tabular-nums text-[#174B3A] sm:text-4xl">
              {formatNumber(total, language)}
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.13em] text-[#5C6B63]">
              {totalLabel}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#174B3A] px-2.5 py-1 text-[10px] font-bold text-[#86EFAC]">
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
            {shareLabel}
          </span>
        </div>
      </div>

      <div
        role="img"
        aria-label={`${title}. ${summary}`}
        className="relative mt-7 space-y-5"
      >
        {safeData.map((item, index) => {
          const share = total > 0 ? Math.round((item.count / total) * 100) : 0;
          const width = item.count > 0 ? Math.max((item.count / maximum) * 100, 5) : 0;
          return (
            <div key={item.label} className="group">
              <div className="flex items-end justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-white"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-xs font-bold text-[#0B100D] sm:text-sm">
                    {item.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2">
                  <span className="font-display text-base font-extrabold tabular-nums text-[#174B3A]">
                    {formatNumber(item.count, language)}
                  </span>
                  <span className="w-9 text-right text-[10px] font-bold tabular-nums text-[#718078]">
                    {share}%
                  </span>
                </div>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#EEF4F0]">
                <div
                  className="registry-bar-fill h-full rounded-full"
                  style={{
                    width: `${width}%`,
                    backgroundColor: item.color,
                    animationDelay: `${index * 90}ms`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EDE8] pt-5 text-[11px] font-semibold text-[#5C6B63]">
        <span className="inline-flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
          {subtitle}
        </span>
        <span className="tabular-nums text-[#174B3A]">{formatNumber(total, language)}</span>
      </div>
    </div>
  );
}
