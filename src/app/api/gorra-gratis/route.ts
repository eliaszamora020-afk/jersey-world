import { GIFT_CAP } from "@/lib/giftCap";
import { giftsGiven } from "@/lib/giftCount";

/** Cuántas gorras gratis quedan (de las 30). La página lo pide para mostrar o esconder la promo. */
export async function GET() {
  const left = Math.max(0, GIFT_CAP.limit - (await giftsGiven()));
  return Response.json({ left, limit: GIFT_CAP.limit }, { headers: { "Cache-Control": "no-store" } });
}
