/**
 * Two stacked modules joined along one side. They read as a "B" and as two
 * records that belong together.
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M3 2h13a3 3 0 0 1 3 3v6h2v8a3 3 0 0 1-3 3H3V2Zm4 4v5h8V6H7Zm0 8.5V18h10v-3.5H7Z"
      />
    </svg>
  );
}
