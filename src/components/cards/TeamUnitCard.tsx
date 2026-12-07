import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  Database,
  Shield,
  Users,
} from 'lucide-react';

export interface TeamUnitItem {
  key: string;
  role: string;
  title: string;
  description: string;
  focus: string;
  targetRoute?: string;
}

const TEAM_ICONS = [Shield, Users, Database, BriefcaseBusiness] as const;

const DESK_ROUTES: Record<string, string> = {
  executive: '/contact?type=partnership',
  programs: '/get-involved?track=mentor',
  registry: '/member',
  ventures: '/contact?type=mentorship',
};

export function TeamUnitCard({
  unit,
  index,
  surface = 'white',
  actionLabel,
}: {
  unit: TeamUnitItem;
  index: number;
  surface?: 'white' | 'ivory';
  actionLabel: string;
}) {
  const Icon = TEAM_ICONS[index % TEAM_ICONS.length];
  const isDarkAccent = index % 2 === 0;
  const targetRoute = unit.targetRoute || DESK_ROUTES[unit.key] || '/contact';

  return (
    <article
      style={{ animationDelay: `${index * 100}ms` }}
      className={`team-unit-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6EDE8] p-7 hover:-translate-y-1.5 hover:border-[#3DDC84] hover:shadow-[0_28px_70px_-45px_rgba(23,75,58,0.65)] focus-within:border-[#3DDC84] focus-within:shadow-[0_28px_70px_-45px_rgba(23,75,58,0.65)] sm:p-8 ${
        surface === 'white' ? 'bg-white' : 'bg-[#F6F8F5]'
      }`}
    >
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5 pt-1">
              <span className="font-display text-sm font-semibold tabular-nums text-[#15803D]">
                0{index + 1}
              </span>
              <span aria-hidden="true" className="text-[#C5D2CA]">
                ·
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#174B3A]">
                {unit.role}
              </span>
            </div>

            <div
              className={`team-unit-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                isDarkAccent
                  ? 'bg-[#174B3A] text-[#3DDC84]'
                  : 'bg-[#E8F6ED] text-[#174B3A]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <h3 className="mb-3 font-display text-xl font-bold leading-snug text-[#0B100D]">
            {unit.title}
          </h3>
          <p className="max-w-[56ch] text-sm leading-relaxed text-[#4B5A52] sm:text-base">
            {unit.description}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EDE8] pt-5">
          <span className="max-w-full rounded-full bg-[#E8F6ED] px-3 py-1.5 text-xs font-bold text-[#174B3A]">
            {unit.focus}
          </span>
          <Link
            to={targetRoute}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#15803D] transition-all hover:gap-2.5 hover:text-[#174B3A]"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'YT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function OptedInMemberCard({
  member,
  surface = 'white',
}: {
  member: {
    id: string;
    fullName: string;
    role: string;
    district: string;
    headline: string;
  };
  surface?: 'white' | 'ivory';
}) {
  return (
    <div
      className={`opted-member-card flex items-start gap-4 rounded-2xl border border-[#E6EDE8] p-6 ${
        surface === 'white' ? 'bg-white' : 'bg-[#F6F8F5]'
      }`}
    >
      <div
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#174B3A] font-display text-sm font-semibold text-[#3DDC84]"
      >
        {getInitials(member.fullName)}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#15803D]">
          {member.role} · {member.district}
        </p>
        <h4 className="mt-1 truncate font-display text-base font-semibold text-[#0B100D]">
          {member.fullName}
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-[#4B5A52] sm:text-sm">
          {member.headline}
        </p>
      </div>
    </div>
  );
}
