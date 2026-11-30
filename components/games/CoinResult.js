"use client";

import { COIN_FACES } from "@/lib/rules";

// "Heads — First Mile!" once the coin has landed; "Flipping…" while it's in the air.
export default function CoinResult({ coin, now }) {
  if (!coin?.flippedAt) return <p className="coin-waiting">{coin?.ready ? "Hands on your head for Heads, or on your hips for Tails!" : "Waiting for the first flip…"}</p>;
  if (now < coin.revealAt) return <p className="coin-waiting">Flipping…</p>;
  const heads = coin.result === "heads";
  return (
    <p className="coin-result" key={coin.flippedAt}>
      {heads ? "Heads" : "Tails"} — {COIN_FACES[coin.result]}!
      <small>
        Flip {coin.flips} · {heads ? "hands on head" : "hands on hips"} stay standing
      </small>
    </p>
  );
}
