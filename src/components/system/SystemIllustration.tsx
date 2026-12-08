import { MapPinOff, Radar, ShieldCheck, TriangleAlert, WifiOff, type LucideIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type SystemStateVariant = 'not-found' | 'offline' | 'error';

interface SystemIllustrationProps {
  variant: SystemStateVariant;
  className?: string;
}

const VISUAL_CONFIG: Record<
  SystemStateVariant,
  { icon: LucideIcon; code: string; tone: string; glow: string }
> = {
  'not-found': {
    icon: MapPinOff,
    code: '404',
    tone: '#3DDC84',
    glow: 'rgba(61, 220, 132, 0.32)',
  },
  offline: {
    icon: WifiOff,
    code: 'OFFLINE',
    tone: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.28)',
  },
  error: {
    icon: TriangleAlert,
    code: 'SYSTEM',
    tone: '#FB7185',
    glow: 'rgba(251, 113, 133, 0.26)',
  },
};

const GRAPH_NODES = [
  { cx: 78, cy: 76, delay: 0 },
  { cx: 170, cy: 50, delay: 0.4 },
  { cx: 356, cy: 58, delay: 0.8 },
  { cx: 446, cy: 104, delay: 1.2 },
  { cx: 84, cy: 244, delay: 1.6 },
  { cx: 176, cy: 286, delay: 2 },
  { cx: 362, cy: 288, delay: 2.4 },
  { cx: 452, cy: 236, delay: 2.8 },
];

const GRAPH_LINKS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [3, 7],
] as const;

const SIGNAL_HEIGHTS = [24, 40, 18, 52, 34, 64, 45, 28, 58, 38, 68, 48];

export function SystemIllustration({ variant, className }: SystemIllustrationProps) {
  const config = VISUAL_CONFIG[variant];
  const Icon = config.icon;
  const centerX = 260;
  const centerY = 180;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'system-visual relative isolate min-h-[340px] overflow-hidden rounded-[30px] border border-white/10 bg-[#0B2A1F] text-white shadow-[0_38px_100px_-54px_rgba(6,32,23,0.95)] sm:min-h-[420px]',
        className
      )}
    >
      <div className="system-visual-grid absolute inset-0 opacity-70" />
      <div
        className="absolute -right-24 -top-28 h-72 w-72 rounded-full blur-3xl"
        style={{ background: config.glow }}
      />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0B2A1F] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#071F16] via-[#071F16]/80 to-transparent" />

      <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70 backdrop-blur sm:left-6 sm:top-6">
        <ShieldCheck className="h-3.5 w-3.5 text-[#86EFAC]" />
        YETF Digital Services
      </div>

      <svg
        viewBox="0 0 520 360"
        className="absolute inset-0 h-full w-full"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="system-link-gradient" x1="0" y1="0" x2="520" y2="360">
            <stop stopColor={config.tone} stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#86EFAC" stopOpacity="0.22" />
            <stop offset="1" stopColor={config.tone} stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="system-core-glow">
            <stop stopColor={config.tone} stopOpacity="0.25" />
            <stop offset="1" stopColor={config.tone} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={centerX} cy={centerY} r="150" fill="url(#system-core-glow)" />
        <circle
          cx={centerX}
          cy={centerY}
          r="118"
          stroke={config.tone}
          strokeOpacity="0.18"
          strokeDasharray="3 9"
          className="system-orbit"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r="88"
          stroke="#86EFAC"
          strokeOpacity="0.12"
          strokeDasharray="2 7"
          className="system-orbit-reverse"
        />

        <g stroke="url(#system-link-gradient)" strokeWidth="1.4" strokeLinecap="round">
          {GRAPH_LINKS.map(([from, to], index) => {
            const start = GRAPH_NODES[from];
            const end = GRAPH_NODES[to];
            return (
              <line
                key={`${from}-${to}`}
                x1={start.cx}
                y1={start.cy}
                x2={end.cx}
                y2={end.cy}
                className="system-link"
                style={{ animationDelay: `${index * 160}ms` }}
              />
            );
          })}
          {GRAPH_NODES.map((node, index) => (
            <line
              key={`core-${index}`}
              x1={node.cx}
              y1={node.cy}
              x2={centerX}
              y2={centerY}
              strokeOpacity="0.16"
              strokeDasharray="2 8"
            />
          ))}
        </g>

        <g>
          {GRAPH_NODES.map((node, index) => (
            <g
              key={`${node.cx}-${node.cy}`}
              className="system-node"
              style={{ animationDelay: `${node.delay}s` }}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r="12"
                fill="#0B2A1F"
                stroke={config.tone}
                strokeOpacity="0.35"
              />
              <circle cx={node.cx} cy={node.cy} r="4" fill={config.tone} />
              <circle
                cx={node.cx}
                cy={node.cy}
                r="19"
                stroke={config.tone}
                strokeOpacity="0.12"
              />
            </g>
          ))}
        </g>
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-[30px] border border-white/15 bg-[#0E3628]/95 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)] backdrop-blur sm:h-32 sm:w-32">
          <span
            className="absolute inset-2 rounded-[24px] border opacity-40"
            style={{ borderColor: config.tone }}
          />
          <Icon className="relative h-11 w-11 sm:h-12 sm:w-12" style={{ color: config.tone }} />
          <span
            className="absolute -bottom-3 rounded-full border border-white/15 bg-[#F6F8F5] px-3 py-1 font-display text-[10px] font-extrabold tracking-[0.14em] text-[#0B100D] shadow-lg"
            style={{ boxShadow: `0 0 0 4px ${config.glow}` }}
          >
            {config.code}
          </span>
        </div>
      </div>

      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-[#061C14]/80 p-4 backdrop-blur-md sm:inset-x-6 sm:bottom-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60">
            <Radar className="h-3.5 w-3.5" style={{ color: config.tone }} />
            Network signal
          </span>
          <span className="font-mono text-[10px] tracking-[0.16em] text-white/45">
            YETF / {config.code}
          </span>
        </div>
        <div className="mt-3 flex h-9 items-end gap-1.5">
          {SIGNAL_HEIGHTS.map((height, index) => (
            <span
              key={`${height}-${index}`}
              className="system-signal-bar flex-1 rounded-full"
              style={{
                height: `${height}%`,
                backgroundColor: index % 4 === 0 ? config.tone : 'rgba(134, 239, 172, 0.3)',
                animationDelay: `${index * 70}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
