import type { LucideIcon } from 'lucide-react';

interface ImpactStatProps {
  label: string;
  value: number | string;
  context?: string;
  icon?: LucideIcon;
}

export function ImpactStat({ label, value, context, icon: Icon }: ImpactStatProps) {
  return (
    <div className="rounded-lg border border-[#D8E2DC] bg-white p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4D5B56] leading-snug">
          {label}
        </span>
        {Icon && <Icon className="h-4 w-4 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />}
      </div>
      <div>
        <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#174B3A] tabular-nums">
          {value}
        </div>
        {context && <p className="mt-2 text-xs text-[#4D5B56] leading-relaxed">{context}</p>}
      </div>
    </div>
  );
}
