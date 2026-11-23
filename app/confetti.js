"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

// Carrega react-confetti em um chunk separado, fora do bundle inicial.
const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToResize(callback) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function subscribeToReducedMotion(callback) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

const getWidth = () => window.innerWidth;
const getHeight = () => window.innerHeight;
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerSnapshot = () => null;

export default function Confetti() {
  const width = useSyncExternalStore(
    subscribeToResize,
    getWidth,
    getServerSnapshot,
  );
  const height = useSyncExternalStore(
    subscribeToResize,
    getHeight,
    getServerSnapshot,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotion,
    getServerSnapshot,
  );
  const [done, setDone] = useState(false);

  // No servidor (snapshot null), com movimento reduzido ou após a animação
  // terminar, não renderiza nada.
  if (done || reducedMotion !== false || width === null) return null;

  return (
    <ReactConfetti
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={400}
      onConfettiComplete={() => setDone(true)}
    />
  );
}
