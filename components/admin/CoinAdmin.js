"use client";

import { useEffect, useRef, useState } from "react";
import Coin from "@/components/games/Coin";
import CoinResult from "@/components/games/CoinResult";
import GameRules from "@/components/games/GameRules";
import JoinQr from "./JoinQr";
import { BigScreenButton, useBigScreen } from "./useBigScreen";
import { OtherGameNotice, useOtherGameRunning } from "./LiveSwitch";
import { coinAdmin, fetchCoin } from "@/lib/store";
import { usePolling, useServerNow } from "@/lib/hooks";

export default function CoinAdmin() {
  const { data: coin, setData } = usePolling(fetchCoin, () => 3000);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const big = useBigScreen();
  const otherGame = useOtherGameRunning("coin");
  const now = useServerNow(200, Boolean(coin?.revealAt));
  const flying = coin?.revealAt && now < coin.revealAt;

  async function act(action) {
    if (action === "reset" && !confirm("Start Heads or Tails again from flip 1?")) return;
    setBusy(true);
    setError("");
    try {
      setData(await coinAdmin(action));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Space / → flips (presenter clicker friendly).
  const flipRef = useRef(null);
  flipRef.current = !busy && !flying && !otherGame ? () => act(coin?.ready ? "flip" : "ready") : null;
  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if ((e.key === " " || e.key === "ArrowRight") && flipRef.current) {
        e.preventDefault();
        document.activeElement?.blur?.(); // so Space doesn't also press a focused button
        flipRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!coin) return <section className="panel">Loading…</section>;

  const flipButton = (
    <button className="btn primary big" onClick={() => act("flip")} disabled={busy || flying || Boolean(otherGame)}>
      🪙 {flying ? "Flipping…" : coin.flips ? "Flip again!" : "Flip!"}
    </button>
  );

  return (
    <section className="panel host-screen" ref={big.outerRef}>
      <div {...big.innerProps}>
        <div className="panel-head">
          <h2 className="panel-title">🪙 Heads or Tails</h2>
          <div className="actions">
            <BigScreenButton big={big} />
            {coin.ready && (
              <button className="btn small ghost screen-hide" onClick={() => act("reset")} disabled={busy || flying}>
                ↺ Start again
              </button>
            )}
          </div>
        </div>

        {!coin.ready ? (
          <div className="host-rules">
            <GameRules game="coin" big />
            <div className="host-rules-side">
              <JoinQr path="/games" label="Scan to play" />
              <OtherGameNotice name={otherGame} />
              <button className="btn primary big" onClick={() => act("ready")} disabled={busy || Boolean(otherGame)}>
                🪙 Show the coin
              </button>
            </div>
          </div>
        ) : coin.flips === 0 ? (
          <div className="coin-play">
            <div className="host-play">
              <Coin flip={null} big />
              <p className="coin-waiting">Everyone stand up — hands on your head for Heads, or on your hips for Tails!</p>
              <OtherGameNotice name={otherGame} />
              {flipButton}
            </div>
            <div className="coin-play-qr">
              <JoinQr path="/games" label="Scan to play" />
            </div>
          </div>
        ) : (
          <div className="coin-play">
            <div className="host-play">
              <Coin flip={coin} big />
              <CoinResult coin={coin} now={now} />
              <OtherGameNotice name={otherGame} />
              {flipButton}
            </div>
            <div className="coin-play-qr">
              <JoinQr path="/games" label="Scan to play" />
            </div>
          </div>
        )}
        {error && <p className="note error-text center">{error}</p>}
      </div>
    </section>
  );
}
