import { route, readJson } from "@/lib/route";
import { claimLive, releaseLive, setLive } from "@/lib/live";
import { coinControl, getCoinPublic } from "@/lib/coinGame";

// { action: "ready" | "flip" | "reset" }
export const POST = route(
  async (request) => {
    const { action } = await readJson(request);
    const starting = action === "ready" || action === "flip";
    if (starting) await claimLive("coin"); // only one game at a time
    await coinControl(action);
    if (starting) await setLive("coin"); // shows the coin on guests' phones
    if (action === "reset") await releaseLive("coin");
    return getCoinPublic();
  },
  { admin: true }
);
