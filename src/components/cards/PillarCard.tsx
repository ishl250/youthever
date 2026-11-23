import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import type { PillarId } from '@/src/types/foundation';

const PILLAR_IMAGES: Record<PillarId, string> = {
  'youth-database': '/src/assets/images/youth_tech_innovation_1795455207660.jpg',
  'youth-development': '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg',
  leadership: '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg',
  investment: '/src/assets/images/youth_entrepreneurs_rwanda_1795455207513.jpg',
  achievements: '/src/assets/images/community_impact_rwanda_1795455207207.jpg',
};

interface PillarCardProps {
  pillarId: PillarId;
  index: number;
  title: string;
  summary: string;
  className?: string;
}

export function PillarCard({ pillarId, index, title, summary, className = '' }: PillarCardProps) {
  const imageSrc = PILLAR_IMAGES[pillarId];

  return (
    <Link
      to={`/what-we-do/${pillarId}`}
      className={`group flex flex-col justify-between rounded-2xl border border-[#D8E2DC] bg-white overflow-hidden transition-all duration-200 hover:border-[#174B3A] ${className}`}
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#DCE9E1] relative">
        <ResponsiveImage
          src={imageSrc}
          alt={title}
          fallbackTitle={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-[0.12em] text-[#D97716] tabular-nums">
            0{index + 1}
          </span>
          <h3 className="mt-1.5 font-display text-lg font-extrabold text-[#222C29] leading-snug group-hover:text-[#174B3A] transition-colors">
            {title}
          </h3>
        </div>

        <div className="flex items-end justify-between gap-4">
          <p className="text-sm text-[#4D5B56] leading-relaxed line-clamp-2">{summary}</p>
          <span
            aria-hidden="true"
            className="h-10 w-10 rounded-full bg-[#174B3A] text-white flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-[#F28C28] group-hover:text-[#222C29]"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
