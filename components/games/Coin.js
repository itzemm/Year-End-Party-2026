"use client";

import { useEffect, useRef, useState } from "react";
import { serverNow } from "@/lib/hooks";

// The GWM COO quarterback otter, struck in gold: front view on heads, back view
// (number 1 jersey) on tails.
const OTTERS = {
  heads: { src: "/coin/otter.webp?v=hd", w: 878, h: 900 },
  tails: { src: "/coin/otter-back.webp?v=1", w: 830, h: 900 },
};
function QuarterbackOtter({ side }) {
  const OTTER = OTTERS[side];
  const h = 124;
  const w = (h * OTTER.w) / OTTER.h;
  return (
    <image href={OTTER.src} x={-w / 2} y={-53} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
  );
}

function CoinFace({ side }) {
  const heads = side === "heads";
  const id = `coin-${side}`;
  return (
    <svg viewBox="-100 -100 200 200" className={`coin-face ${side}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-g`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fff6c8" />
          <stop offset="35%" stopColor="#f6d36b" />
          <stop offset="75%" stopColor="#d9a52c" />
          <stop offset="100%" stopColor="#a8741a" />
        </radialGradient>
        <path id={`${id}-arc`} d="M -70 6 A 70 70 0 0 1 70 6" />
      </defs>
      {/* milled rim */}
      <circle r="98" fill="#b9831f" />
      {Array.from({ length: 72 }, (_, i) => (
        <rect key={i} x="-1.2" y="-98" width="2.4" height="7" fill="#e9c25a" transform={`rotate(${i * 5})`} />
      ))}
      <circle r="89" fill={`url(#${id}-g)`} stroke="#9c6b15" strokeWidth="2" />
      {/* engraved title along the top */}
      <text fontFamily="Georgia, serif" fontWeight="700" fontSize="21" letterSpacing="3" fill="#7a4f0e">
        <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">
          {heads ? "FIRST MILE" : "LAST MILE"}
        </textPath>
      </text>
      <QuarterbackOtter side={side} />
      <text y="82" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="12" letterSpacing="4" fill="#7a4f0e">
        {heads ? "HEADS" : "TAILS"}
      </text>
      {/* shine */}
      <ellipse cx="-34" cy="-46" rx="34" ry="16" fill="#fff" opacity="0.18" transform="rotate(-30 -34 -46)" />
    </svg>
  );
}

// Layers that make up the coin's milled gold edge (seen when it's side-on).
const EDGE_LAYERS = 14;

// The golden coin. When `flip` changes ({ result, flippedAt, revealAt }) it is tossed
// up and tumbles end over end (like a thumb-flipped coin), then lands on the result
// exactly at revealAt (server time).
const TOSS = [
  { offset: 0, transform: "translateY(0) scale(1)", easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
  { offset: 0.42, transform: "translateY(-32%) scale(1.06)", easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
  { offset: 0.84, transform: "translateY(0) scale(1)", easing: "ease-out" },
  { offset: 0.91, transform: "translateY(-5%) scale(1.01)", easing: "ease-in" },
  { offset: 1, transform: "translateY(0) scale(1)" },
];
const SHADOW = [
  { offset: 0, transform: "scale(1)", opacity: 1 },
  { offset: 0.42, transform: "scale(0.45)", opacity: 0.35 },
  { offset: 0.84, transform: "scale(1)", opacity: 1 },
  { offset: 0.91, transform: "scale(0.92)", opacity: 0.9 },
  { offset: 1, transform: "scale(1)", opacity: 1 },
];

export default function Coin({ flip, big = false, phone = false }) {
  const rotation = useRef(flip?.result === "tails" ? 180 : 0);
  const [, setLanded] = useState(0);
  const last = useRef(flip?.flippedAt ?? null);
  const tossRef = useRef(null);
  const coinRef = useRef(null);
  const shadowRef = useRef(null);

  useEffect(() => {
    if (!flip?.flippedAt || flip.flippedAt === last.current) return;
    last.current = flip.flippedAt;
    const remaining = flip.revealAt - serverNow();
    const face = flip.result === "tails" ? 180 : 0;
    const from = rotation.current;
    const to = Math.ceil(from / 360) * 360 + Math.max(4, Math.round(remaining / 380)) * 360 + face;
    rotation.current = remaining < 300 ? face : to;
    if (remaining < 300 || !coinRef.current?.animate) {
      // Arrived after it landed (or no animation support): just show the result.
      setLanded((n) => n + 1);
      return;
    }
    // Tumble end over end at a steady rate, easing off just as it lands (~84%).
    const spin = coinRef.current.animate([{ transform: `rotateX(${from}deg)` }, { transform: `rotateX(${to}deg)` }], {
      duration: remaining * 0.86,
      easing: "cubic-bezier(0.25, 0.35, 0.35, 1)",
      fill: "forwards",
    });
    const toss = tossRef.current.animate(TOSS, { duration: remaining });
    const shadow = shadowRef.current.animate(SHADOW, { duration: remaining });
    spin.onfinish = () => {
      setLanded((n) => n + 1); // commit the final angle to the style…
      requestAnimationFrame(() => spin.cancel()); // …then drop the animation
    };
    return () => {
      spin.cancel();
      toss.cancel();
      shadow.cancel();
    };
  }, [flip?.flippedAt, flip?.revealAt, flip?.result]);

  return (
    <div className={`coin-stage ${big ? "big" : ""} ${phone ? "phone" : ""}`}>
      <div className="coin-toss" ref={tossRef}>
        <div className="coin3d" ref={coinRef} style={{ transform: `rotateX(${rotation.current}deg)` }}>
          {Array.from({ length: EDGE_LAYERS }, (_, i) => (
            <span key={i} className="coin-edge" style={{ "--z": i / (EDGE_LAYERS - 1) - 0.5 }} />
          ))}
          <CoinFace side="heads" />
          <CoinFace side="tails" />
        </div>
      </div>
      <div className="coin-shadow" ref={shadowRef} />
    </div>
  );
}
