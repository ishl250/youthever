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
  const targetRoute = DESK_ROUTES[unit.key] || '/contact';

  return (
    <article
      className={`rounded-2xl border border-[#D8E2DC] p-7 sm:p-8 flex flex-col justify-between transition-colors hover:border-[#174B3A] ${
        surface === 'white' ? 'bg-white' : 'bg-[#F7F8F4]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5 pt-1">
            <span className="font-display text-sm font-extrabold tracking-[0.14em] tabular-nums text-[#D97716]">
              0{index + 1}
            </span>
            <span aria-hidden="true" className="text-[#C5D2CA]">
              ·
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#174B3A]">
              {unit.role}
            </span>
          </div>

          <div
            className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
              isDarkAccent
                ? 'bg-[#174B3A] text-white'
                : 'bg-[#F28C28] text-[#222C29]'
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <h3 className="font-display text-xl sm:text-[1.35rem] font-extrabold text-[#222C29] leading-snug mb-3">
          {unit.title}
        </h3>
        <p className="text-sm sm:text-base text-[#4D5B56] leading-relaxed max-w-[56ch]">
          {unit.description}
        </p>
      </div>

      <div className="mt-7 pt-5 border-t border-[#D8E2DC] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[#174B3A]">{unit.focus}</span>
        <Link
          to={targetRoute}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D97716] hover:text-[#174B3A] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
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
      className={`rounded-2xl border border-[#D8E2DC] p-6 flex items-start gap-4 ${
        surface === 'white' ? 'bg-white' : 'bg-[#F7F8F4]'
      }`}
    >
      <div
        aria-hidden="true"
        className="h-11 w-11 rounded-xl bg-[#174B3A] text-white font-display text-sm font-extrabold flex items-center justify-center shrink-0"
      >
        {getInitials(member.fullName)}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D97716]">
          {member.role} · {member.district}
        </p>
        <h4 className="mt-1 font-display text-base font-extrabold text-[#222C29] truncate">
          {member.fullName}
        </h4>
        <p className="mt-1 text-xs sm:text-sm text-[#4D5B56] leading-relaxed">
          {member.headline}
        </p>
      </div>
    </div>
  );
}
