import type { LucideIcon } from 'lucide-react';

interface ImpactStatProps {
  label: string;
  value: number | string;
  context?: string;
  icon?: LucideIcon;
}

export function ImpactStat({ label, value, context, icon: Icon }: ImpactStatProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#D8E2DC] bg-white p-3 sm:p-6">
      <div className="mb-2 flex items-start justify-between gap-2 sm:mb-4">
        <span className="text-[10px] font-semibold uppercase leading-snug tracking-wider text-[#4D5B56] sm:text-xs">
          {label}
        </span>
        {Icon && (
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#174B3A]" aria-hidden="true" />
        )}
      </div>
      <div>
        <div className="font-display text-2xl font-extrabold tabular-nums text-[#174B3A] sm:text-4xl">
          {value}
        </div>
        {context && <p className="mt-2 text-xs text-[#4D5B56] leading-relaxed">{context}</p>}
      </div>
    </div>
  );
}
