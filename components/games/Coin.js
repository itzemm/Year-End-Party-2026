"use client";

import { useEffect, useRef, useState } from "react";
import { serverNow } from "@/lib/hooks";

// Engraved quarterback in a throwing pose (drawn twice: light highlight + dark cut).
function Quarterback({ mirror = false }) {
  const shape = (
    <>
      {/* helmet + face mask */}
      <circle cx="50" cy="20" r="9.5" />
      <path d="M57 19 h7 M57 24 h6" strokeWidth="2.4" fill="none" />
      {/* torso with shoulder pads */}
      <path d="M36 33 Q50 27 64 33 L60 62 L41 62 Z" />
      {/* throwing arm raised back, holding the ball */}
      <path d="M61 35 L71 25 L74 11" strokeWidth="7" fill="none" />
      <ellipse cx="75" cy="7" rx="7.5" ry="4.6" transform="rotate(-35 75 7)" />
      {/* other arm pointing forward */}
      <path d="M40 37 L28 45 L20 43" strokeWidth="7" fill="none" />
      {/* legs in stride */}
      <path d="M45 61 L39 76 L33 90" strokeWidth="8" fill="none" />
      <path d="M56 61 L63 74 L67 90" strokeWidth="8" fill="none" />
    </>
  );
  const flip = mirror ? "translate(100 0) scale(-1 1)" : undefined;
  return (
    <g transform="translate(-50 -52)">
      <g transform={flip} strokeLinecap="round" strokeLinejoin="round">
        <g fill="#fff2b8" stroke="#fff2b8" opacity="0.55" transform="translate(-1.2 -1.2)">
          {shape}
        </g>
        <g fill="#8a5a12" stroke="#8a5a12">
          {shape}
        </g>
      </g>
    </g>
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
      <circle r="80" fill="none" stroke="#a8741a" strokeWidth="1.6" strokeDasharray="2 3" />
      {/* engraved title along the top */}
      <text fontFamily="Georgia, serif" fontWeight="700" fontSize="21" letterSpacing="3" fill="#7a4f0e">
        <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">
          {heads ? "FIRST MILE" : "LAST MILE"}
        </textPath>
      </text>
      <g transform="translate(0 12) scale(0.78)">
        <Quarterback mirror={!heads} />
      </g>
      <text y="80" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="12" letterSpacing="4" fill="#7a4f0e">
        {heads ? "HEADS" : "TAILS"}
      </text>
      {/* shine */}
      <ellipse cx="-34" cy="-46" rx="34" ry="16" fill="#fff" opacity="0.18" transform="rotate(-30 -34 -46)" />
    </svg>
  );
}

// The golden coin. When `flip` changes ({ result, flippedAt, revealAt }) it is tossed
// up, spins and lands on the result exactly at revealAt (server time).
export default function Coin({ flip, big = false, phone = false }) {
  const [rotation, setRotation] = useState(flip?.result === "tails" ? 180 : 0);
  const [anim, setAnim] = useState(null); // { ms } while tossing
  const last = useRef(flip?.flippedAt ?? null);

  useEffect(() => {
    if (!flip?.flippedAt || flip.flippedAt === last.current) return;
    last.current = flip.flippedAt;
    const remaining = flip.revealAt - serverNow();
    const face = flip.result === "tails" ? 180 : 0;
    if (remaining < 300) {
      // Arrived after it landed: just show the result.
      setAnim(null);
      setRotation(face);
      return;
    }
    const spins = Math.max(3, Math.round(remaining / 450));
    setAnim({ ms: remaining, key: flip.flippedAt });
    setRotation((r) => Math.ceil(r / 360) * 360 + spins * 360 + face);
    const t = setTimeout(() => setAnim(null), remaining);
    return () => clearTimeout(t);
  }, [flip?.flippedAt, flip?.revealAt, flip?.result]);

  return (
    <div className={`coin-stage ${big ? "big" : ""} ${phone ? "phone" : ""}`}>
      <div className={`coin-toss ${anim ? "tossing" : ""}`} key={anim?.key} style={anim ? { animationDuration: `${anim.ms}ms` } : undefined}>
        <div
          className="coin3d"
          style={{ transform: `rotateY(${rotation}deg)`, transition: anim ? `transform ${anim.ms}ms cubic-bezier(0.15, 0.55, 0.25, 1)` : "none" }}
        >
          <CoinFace side="heads" />
          <CoinFace side="tails" />
        </div>
      </div>
      <div className={`coin-shadow ${anim ? "tossing" : ""}`} style={anim ? { animationDuration: `${anim.ms}ms` } : undefined} />
    </div>
  );
}
