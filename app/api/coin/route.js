import { route, POLL_HEADERS } from "@/lib/route";
import { getCoinPublic } from "@/lib/coinGame";

export const dynamic = "force-dynamic";
export const GET = route(() => getCoinPublic(), { headers: POLL_HEADERS });
