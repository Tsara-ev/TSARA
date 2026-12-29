// Un crédit : le pseudo Instagram (sans @), en lien.
export function Compte({ nom }: { nom: string }) {
  return (
    <a href={`https://www.instagram.com/${nom}/`} target="_blank" rel="noopener" className="font-semibold underline hover:no-underline">
      @{nom}
    </a>
  );
}
