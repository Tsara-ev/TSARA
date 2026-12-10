// Les réseaux de TSARA : @tsara.events sur Instagram et TikTok.
export const RESEAUX = [
  {
    nom: "Instagram",
    href: "https://www.instagram.com/tsara.events/",
    icone: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    nom: "TikTok",
    href: "https://www.tiktok.com/@tsara.events",
    icone: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
        <path d="M16.6 3c.4 2.2 1.8 3.7 4 4v3.1c-1.5 0-2.9-.4-4-1.2v6.3a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.2a2.9 2.9 0 1 0 2 2.7V3h3Z" />
      </svg>
    ),
  },
];

export function Reseaux({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {RESEAUX.map((r) => (
        <li key={r.nom}>
          <a
            href={r.href}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-current px-4 font-semibold transition-transform duration-150 ease-out hover:-rotate-2 active:scale-[0.97]"
          >
            {r.icone}
            {r.nom}
            <span className="opacity-70">@tsara.events</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
