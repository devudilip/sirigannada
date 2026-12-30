/** The four thrown shells: a toothed slit when the mouth is up, a plain back when it is down. */
export function Cowries({ shells }: { shells: readonly boolean[] | null }) {
  return (
    <div aria-hidden="true" className="flex gap-1.5">
      {(shells ?? [false, false, false, false]).map((up, i) => (
        <svg key={i} viewBox="0 0 24 32" className={`h-10 w-7.5 stroke-ink ${shells ? "" : "opacity-40"}`} strokeWidth={1.6} strokeLinecap="round">
          <ellipse cx="12" cy="16" rx="10" ry="14" className={up ? "fill-elevated" : "fill-gold-soft"} />
          {up ? (
            <path d="M12 6v20M9 10h6M9 14h6M9 18h6M9 22h6" fill="none" />
          ) : (
            <path d="M8 9q4-3 8 0" fill="none" />
          )}
        </svg>
      ))}
    </div>
  );
}
