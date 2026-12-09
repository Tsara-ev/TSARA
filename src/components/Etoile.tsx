// Étoiles dessinées des affiches TSARA (jamais de caractère unicode).
type Props = { className?: string; branches?: number; creux?: number; title?: string };

export function Etoile({ className, branches = 5, creux = 0.45, title }: Props) {
  const pts: string[] = [];
  for (let i = 0; i < branches * 2; i++) {
    const r = i % 2 === 0 ? 50 : 50 * creux;
    const a = (Math.PI * i) / branches - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <polygon points={pts.join(" ")} fill="currentColor" />
    </svg>
  );
}

// L'étoile éclatée irrégulière des affiches (branches de longueurs différentes).
export function Eclat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <polygon
        fill="currentColor"
        points="100,0 118,70 196,38 132,96 200,140 120,124 104,200 86,128 12,170 66,104 0,52 80,72"
      />
    </svg>
  );
}
