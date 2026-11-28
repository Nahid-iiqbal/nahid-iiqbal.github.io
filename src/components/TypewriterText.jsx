import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const HEX = '0123456789abcdef';

function getCrackOrder(length, seed) {
  const indices = Array.from({ length }, (_, i) => i);
  // Deterministic Fisher-Yates shuffle seeded by wordIndex
  let s = (seed + 1) * 2654435761;
  for (let i = indices.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

export default function TypewriterText({
  words = [],
  intervalMs = 3600,
  stepMs = 36,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [crackedCount, setCrackedCount] = useState(() => (words[0] ?? '').length);
  const [tick, setTick] = useState(0);

  const target = words[wordIndex % words.length] ?? '';

  const crackOrder = useMemo(
    () => getCrackOrder(target.length, wordIndex),
    [target.length, wordIndex],
  );

  const crackedSet = useMemo(
    () => new Set(crackOrder.slice(0, crackedCount)),
    [crackOrder, crackedCount],
  );

  const justCrackedIndex = crackedCount > 0 ? crackOrder[crackedCount - 1] : -1;

  useEffect(() => {
    if (prefersReducedMotion || words.length <= 1) return undefined;

    const cycleTimer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
      setCrackedCount(0);
      setTick(0);
    }, intervalMs);

    return () => clearInterval(cycleTimer);
  }, [words.length, intervalMs, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || crackedCount >= target.length) return undefined;

    const frameTimer = setTimeout(() => {
      setTick((prev) => prev + 1);
      if (tick % 2 === 1) {
        setCrackedCount((prev) => prev + 1);
      }
    }, stepMs);

    return () => clearTimeout(frameTimer);
  }, [crackedCount, tick, target.length, stepMs, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <span className={className}>{words[0] ?? ''}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap items-baseline ${className}`} aria-label={target}>
      {target.split('').map((char, idx) => {
        const isCracked = crackedSet.has(idx);
        const isJustCracked =
          crackedCount < target.length && idx === justCrackedIndex;

        if (char === ' ' && isCracked) {
          return (
            <span key={`${wordIndex}-${idx}`} className="inline-block w-[0.28em]">
              {' '}
            </span>
          );
        }

        const displayChar = isCracked
          ? char
          : HEX[(idx * 13 + tick * 7 + wordIndex * 3) % HEX.length];

        return (
          <span
            key={`${wordIndex}-${idx}`}
            className={`inline-block transition-colors duration-150 ${
              isJustCracked
                ? 'text-emerald-300'
                : isCracked
                  ? 'text-[#f8fafc]'
                  : 'font-mono text-cyan-400/90'
            }`}
          >
            {displayChar}
          </span>
        );
      })}
    </span>
  );
}
