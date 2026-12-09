import { Suspense } from "react";
import { Merci } from "./Merci";

type Props = { searchParams: Promise<{ apercu?: string }> };

async function Contenu({ searchParams }: Props) {
  const { apercu } = await searchParams;
  return <Merci apercu={apercu === "1"} />;
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-jaune" />}>
      <Contenu {...props} />
    </Suspense>
  );
}
