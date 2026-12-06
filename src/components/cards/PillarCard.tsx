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
      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6EDE8] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#174B3A] hover:shadow-lg ${className}`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E3EFE7]">
        <ResponsiveImage
          src={imageSrc}
          alt={title}
          fallbackTitle={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[#3DDC84] px-2 font-display text-[11px] font-semibold tabular-nums text-[#0B100D]">
          0{index + 1}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <h3 className="font-display text-lg font-semibold leading-snug text-[#0B100D] transition-colors group-hover:text-[#174B3A]">
          {title}
        </h3>

        <div className="flex items-end justify-between gap-4">
          <p className="line-clamp-2 text-sm leading-relaxed text-[#4B5A52]">{summary}</p>
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors duration-200 group-hover:bg-[#174B3A] group-hover:text-[#3DDC84]"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
