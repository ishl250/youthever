import type { LucideIcon } from 'lucide-react';

interface ImpactStatProps {
  label: string;
  value: number | string;
  context?: string;
  icon?: LucideIcon;
}

export function ImpactStat({ label, value, context, icon: Icon }: ImpactStatProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#E6EDE8] bg-white p-3 sm:p-6">
      <div className="mb-2 flex items-start justify-between gap-2 sm:mb-4">
        <span className="text-[10px] font-semibold uppercase leading-snug tracking-wider text-[#4B5A52] sm:text-xs">
          {label}
        </span>
        {Icon && (
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
        )}
      </div>
      <div>
        <div className="font-display text-2xl font-semibold tabular-nums text-[#174B3A] sm:text-4xl">
          {value}
        </div>
        {context && <p className="mt-2 text-xs leading-relaxed text-[#4B5A52]">{context}</p>}
      </div>
    </div>
  );
}
