import { Quote } from 'lucide-react';

interface TestimonialCardProps {
  quote: string;
  name: string;
  role: string;
  context?: string;
}

export function TestimonialCard({ quote, name, role, context }: TestimonialCardProps) {
  return (
    <figure className="flex flex-col justify-between rounded-2xl border border-[#E6EDE8] bg-white p-6 sm:p-8">
      <div>
        <Quote className="mb-4 h-7 w-7 text-[#3DDC84]" aria-hidden="true" />
        <blockquote className="mb-6 text-base leading-relaxed text-[#0B100D]">
          “{quote}”
        </blockquote>
      </div>
      <figcaption className="border-t border-[#EFF4F0] pt-4">
        <div className="font-display text-sm font-semibold text-[#174B3A]">{name}</div>
        <div className="mt-0.5 text-xs text-[#4B5A52]">{role}</div>
        {context && <div className="mt-1 text-[11px] text-[#5C6B63]">{context}</div>}
      </figcaption>
    </figure>
  );
}
