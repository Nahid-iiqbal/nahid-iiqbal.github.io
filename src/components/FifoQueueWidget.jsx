import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Pause, Play, Plus, ArrowUpFromLine } from 'lucide-react';

const MAX_ITEMS = 6;
const MIN_ITEMS = 1;

const PACKET_LABELS = ['CHUNK', 'FRAME', 'TASK', 'STREAM', 'BLOCK', 'SYNC'];

function makeItem(seq) {
  const tag = PACKET_LABELS[(seq - 1) % PACKET_LABELS.length];
  return {
    id: `pkt-${seq}`,
    code: `${tag}-${String(seq).padStart(2, '0')}`,
    size: `${16 + ((seq * 13) % 48)}KB`,
  };
}

export default function FifoQueueWidget() {
  const prefersReducedMotion = useReducedMotion();
  const nextSeqRef = useRef(6);
  const [queue, setQueue] = useState(() => [
    makeItem(1),
    makeItem(2),
    makeItem(3),
    makeItem(4),
    makeItem(5),
  ]);
  const [autoPlay, setAutoPlay] = useState(true);

  const enqueue = useCallback(() => {
    setQueue((prev) => {
      if (prev.length >= MAX_ITEMS) return prev;
      const item = makeItem(nextSeqRef.current);
      nextSeqRef.current += 1;
      return [...prev, item];
    });
  }, []);

  const dequeue = useCallback(() => {
    setQueue((prev) => {
      if (prev.length <= MIN_ITEMS) return prev;
      return prev.slice(1);
    });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !autoPlay) return undefined;

    const timer = setInterval(() => {
      setQueue((prev) => {
        if (prev.length <= 2) {
          const item = makeItem(nextSeqRef.current);
          nextSeqRef.current += 1;
          return [...prev, item];
        }
        // Alternate dequeue & enqueue to keep queue between 4-6 items
        if (prev.length >= MAX_ITEMS) {
          return prev.slice(1);
        }
        const [, ...rest] = prev;
        const item = makeItem(nextSeqRef.current);
        nextSeqRef.current += 1;
        return [...rest, item];
      });
    }, 2400);

    return () => clearInterval(timer);
  }, [autoPlay, prefersReducedMotion]);

  return (
    <div className="mt-4 rounded-2xl border border-[#1e293b] bg-[#0f131c] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-[#f8fafc]">
            std::queue&lt;Packet&gt;
          </span>
          <span className="rounded border border-[#1e293b] bg-[#090b10] px-2 py-0.5 font-mono text-[10px] text-slate-400">
            size: {queue.length}/{MAX_ITEMS}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={enqueue}
            disabled={queue.length >= MAX_ITEMS}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1e293b] bg-[#090b10] px-3 py-1.5 font-mono text-[11px] text-emerald-300 transition-colors hover:border-emerald-400/50 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Enqueue (+)
          </button>

          <button
            type="button"
            onClick={dequeue}
            disabled={queue.length <= MIN_ITEMS}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-950 transition-colors hover:bg-cyan-300 disabled:opacity-40"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" />
            Dequeue (Pop)
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            aria-pressed={autoPlay}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              autoPlay
                ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-300'
                : 'border-[#1e293b] bg-[#090b10] text-slate-400 hover:text-slate-200'
            }`}
          >
            {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            Auto-Play
          </button>
        </div>
      </div>

      {/* Horizontal FIFO Queue Track */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
        <AnimatePresence initial={false} mode="popLayout">
          {queue.map((item, idx) => {
            const isHead = idx === 0;
            const isTail = idx === queue.length - 1;

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  y: [0, -56, 36],
                  x: [0, -18, -42],
                  opacity: [1, 1, 0],
                  scale: [1, 1.06, 0.85],
                  rotate: [0, -6, -16],
                  transition: {
                    duration: 0.45,
                    times: [0, 0.42, 1],
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                transition={{
                  layout: { type: 'spring', stiffness: 380, damping: 28 },
                  duration: 0.25,
                }}
                className={`relative flex min-w-[112px] flex-1 flex-col justify-between rounded-xl border px-3 py-2.5 ${
                  isHead
                    ? 'border-cyan-400 bg-[#090b10] shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)]'
                    : 'border-[#1e293b] bg-[#090b10]/80'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                  <span className="text-slate-500">[{idx}]</span>
                  {isHead && (
                    <span className="rounded bg-cyan-400/15 px-1.5 py-0.5 font-semibold text-cyan-300">
                      HEAD / FRONT
                    </span>
                  )}
                  {!isHead && isTail && (
                    <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 font-semibold text-emerald-300">
                      TAIL / REAR
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#f8fafc]">
                    {item.code}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {item.size}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
