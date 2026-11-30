// Heads or Tails — the host flips a golden coin as many times as they like. The
// result is picked on the server so the big screen and every phone agree.
import "server-only";
import { kv, httpError } from "./kv";
import { randomIndex } from "./db";
import { COIN_FLIP_MS } from "./rules";

const KEY = "wl26:coin";
const EMPTY = { ready: false, flips: 0, result: null, flippedAt: null, revealAt: null };

const getState = async () => ({ ...EMPTY, ...((await kv.get(KEY)) || {}) });

export async function coinControl(action) {
  const state = await getState();
  const now = Date.now();
  let next;
  if (action === "ready") {
    // Before the first flip: put just the coin on every screen.
    next = { ...state, ready: true };
  } else if (action === "flip") {
    if (state.revealAt && now < state.revealAt) throw httpError("The coin is still in the air!", 409);
    next = { ready: true, flips: state.flips + 1, result: randomIndex(2) ? "heads" : "tails", flippedAt: now, revealAt: now + COIN_FLIP_MS };
  } else if (action === "reset") {
    next = EMPTY;
  } else {
    throw httpError("Unknown action", 400);
  }
  await kv.set(KEY, next);
  return next;
}

export async function getCoinPublic() {
  return { ...(await getState()), now: Date.now() };
}

// Heads or Tails never blocks other games: the host just moves on when it's done.
export const coinInProgress = async () => false;
