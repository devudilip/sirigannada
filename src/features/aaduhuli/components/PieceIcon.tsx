/** Tiger and goat faces, drawn in the theme's own colours. They differ in shape as well as colour. */
export function PieceIcon({ kind, className = "" }: { kind: "t" | "g"; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`stroke-ink ${className}`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {kind === "t" ? (
        <>
          <circle cx="9" cy="10" r="5" className="fill-gold" />
          <circle cx="31" cy="10" r="5" className="fill-gold" />
          <circle cx="20" cy="21" r="16" className="fill-gold" />
          <path d="M20 6v7M14 8l1.5 5M26 8l-1.5 5M5 19l6 1M5 25l6-1M35 19l-6 1M35 25l-6-1" fill="none" />
          <path d="M17 25h6l-3 3zM20 28v2M20 30q-3 3-5 0M20 30q3 3 5 0" className="fill-ink" />
        </>
      ) : (
        <>
          <path d="M14 12Q12 3 5 4q3 4 4 11M26 12Q28 3 35 4q-3 4-4 11" className="fill-neutral" />
          <path d="M11 16 3 19l8 4M29 16l8 3-8 4" className="fill-elevated" />
          <path d="M11 15q9-7 18 0l-2 13q-7 10-14 0z" className="fill-elevated" />
          <path d="M18 29h4M20 34v4" fill="none" />
        </>
      )}
      <circle cx={kind === "t" ? 14 : 15.5} cy="19.5" r="1.4" className="fill-ink" />
      <circle cx={kind === "t" ? 26 : 24.5} cy="19.5" r="1.4" className="fill-ink" />
    </svg>
  );
}
