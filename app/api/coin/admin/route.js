import { route, readJson } from "@/lib/route";
import { claimLive, releaseLive, setLive } from "@/lib/live";
import { coinControl, getCoinPublic } from "@/lib/coinGame";

// { action: "flip" | "reset" }
export const POST = route(
  async (request) => {
    const { action } = await readJson(request);
    if (action === "flip") await claimLive("coin"); // only one game at a time
    await coinControl(action);
    if (action === "flip") await setLive("coin"); // flipping shows the coin on guests' phones
    if (action === "reset") await releaseLive("coin");
    return getCoinPublic();
  },
  { admin: true }
);
