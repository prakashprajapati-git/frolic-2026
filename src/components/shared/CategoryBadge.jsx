export default function CategoryBadge({ categories = [], category, className = '' }) {
  const normalized = category
    ? [category]
    : Array.isArray(categories)
      ? categories
      : [];

  const hasBoys = normalized.some((c) => c.toLowerCase() === 'boys');
  const hasGirls = normalized.some((c) => c.toLowerCase() === 'girls');

  let label = 'OPEN DIVISION';
  let toneClasses =
    'border-[#fbeee0]/25 bg-[#fbeee0]/10 text-[#fbeee0]';

  if (hasBoys && hasGirls) {
    label = 'BOYS & GIRLS (SEPARATE)';
    toneClasses =
      'border-[#db1f17]/55 bg-[#db1f17]/15 text-[#ffecd8]';
  } else if (hasBoys) {
    label = 'BOYS';
    toneClasses =
      'border-[#fbeee0]/30 bg-[#fbeee0]/10 text-[#ffecd8]';
  } else if (hasGirls) {
    label = 'GIRLS';
    toneClasses =
      'border-[#e0341f]/50 bg-[#e0341f]/15 text-[#ffecd8]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-condensed text-xs font-bold uppercase tracking-[0.12em] leading-none ${toneClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          hasGirls ? 'bg-[#e0341f]' : 'bg-[#ffecd8]'
        }`}
      />
      <span>{label}</span>
    </span>
  );
}
