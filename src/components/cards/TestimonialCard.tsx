interface TestimonialCardProps {
  quote: string;
  name: string;
  role: string;
  context?: string;
}

export function TestimonialCard({ quote, name, role, context }: TestimonialCardProps) {
  return (
    <figure className="flex flex-col justify-between rounded-lg border border-[#D8E2DC] bg-white p-6 sm:p-8">
      <blockquote className="text-base text-[#222C29] leading-relaxed mb-6">
        “{quote}”
      </blockquote>
      <figcaption className="pt-4 border-t border-[#EEF2EE]">
        <div className="font-display text-sm font-bold text-[#174B3A]">{name}</div>
        <div className="text-xs text-[#4D5B56] mt-0.5">{role}</div>
        {context && <div className="text-[11px] text-[#6B7A74] mt-1">{context}</div>}
      </figcaption>
    </figure>
  );
}
