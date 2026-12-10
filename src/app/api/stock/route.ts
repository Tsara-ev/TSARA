import { getStock } from "@/lib/stock";

export async function GET() {
  try {
    return Response.json({ stock: await getStock() }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Stock indisponible." }, { status: 503 });
  }
}
