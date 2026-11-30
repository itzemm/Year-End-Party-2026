"use client";

import Coin from "./Coin";
import CoinResult from "./CoinResult";
import GameRules from "./GameRules";
import { fetchCoin } from "@/lib/store";
import { usePolling, useServerNow } from "@/lib/hooks";

// Guests watch the coin on their phones; the game itself is played standing up.
export default function CoinPlayer() {
  const { data: coin } = usePolling(fetchCoin, (c) => (c?.revealAt && Date.now() < c.revealAt + 2000 ? 700 : 1200));
  const now = useServerNow(200, Boolean(coin?.revealAt));
  if (coin === undefined) return <p className="muted center">Shaking the snow globe…</p>;
  return (
    <div className="panel-inner coin-player">
      <Coin flip={coin.flippedAt ? coin : null} phone />
      <CoinResult coin={coin} now={now} />
      {!coin.ready && <GameRules game="coin" />}
    </div>
  );
}
