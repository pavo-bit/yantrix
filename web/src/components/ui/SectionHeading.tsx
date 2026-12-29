interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="max-w-2xl space-y-4">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
        {eyebrow}
      </p>
      <h2 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl font-normal tracking-tight text-[#EEF0F4] leading-[1.1]">
        {title}
      </h2>
      {description && (
        <p className="text-base text-[#A9AFB9] leading-relaxed">{description}</p>
      )}
    </div>
  );
}
