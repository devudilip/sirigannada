const MAX_DRAWN = 14;
const GOLDEN_ANGLE = 2.39996;

/** Tamarind seeds heaped in a pit. Above fourteen the number beside the pit does the counting. */
export function Seeds({ count, className = "" }: { count: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`fill-accent-text ${className}`}>
      {Array.from({ length: Math.min(count, MAX_DRAWN) }, (_, i) => {
        const radius = count === 1 ? 0 : 4.3 * Math.sqrt(i + 0.6);
        const x = (20 + radius * Math.cos(i * GOLDEN_ANGLE)).toFixed(1);
        const y = (20 + radius * Math.sin(i * GOLDEN_ANGLE)).toFixed(1);
        return <ellipse key={i} cx={x} cy={y} rx="3.4" ry="2.6" transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />;
      })}
    </svg>
  );
}
