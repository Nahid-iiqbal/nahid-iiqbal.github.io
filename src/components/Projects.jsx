import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpFromLine,
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Pause,
  Play,
  Terminal,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { Reveal } from './reveal';
import { SpotlightCard } from './spotlightcard';

const SLOT_COUNT = 4;
const SCATTERED_CELL_POSITIONS = [
  { top: '12%', right: '6%' },
  { top: '36%', left: '2.5%' },
  { top: '58%', right: '3.5%' },
  { top: '24%', right: '11%' },
  { bottom: '18%', left: '3%' },
  { bottom: '10%', right: '9%' },
  { top: '18%', left: '4%' },
  { top: '48%', left: '2%' },
  { bottom: '28%', right: '4%' },
  { top: '8%', right: '14%' },
  { bottom: '8%', left: '7%' },
];
const TIMING = {
  smooth: { pop: 820, shift: 700, push: 760, shiftSpring: { stiffness: 220, damping: 28 }, pushSpring: { stiffness: 190, damping: 24 } },
  snappy: { pop: 320, shift: 260, push: 340, shiftSpring: { stiffness: 440, damping: 30 }, pushSpring: { stiffness: 380, damping: 26 } },
};
const IDLE_MS = 2400;

function Projects({ selectedProject, onSelectProject }) {
  const prefersReducedMotion = useReducedMotion();
  const [queue, setQueue] = useState(() => PROJECTS.slice(0, SLOT_COUNT));
  const [phase, setPhase] = useState('idle'); // 'idle' | 'popping' | 'shifting' | 'pushing'
  const [speedMode, setSpeedMode] = useState('smooth'); // 'smooth' | 'snappy'
  const [autoPlay, setAutoPlay] = useState(true);
  const [connector, setConnector] = useState(null);
  const [lastOp, setLastOp] = useState({
    action: 'init',
    target: PROJECTS[0].title,
    seq: 0,
  });

  const sectionRef = useRef(null);
  const cellRefs = useRef({});
  const [litCellId, setLitCellId] = useState(null);

  const nextIdxRef = useRef(SLOT_COUNT);
  const timersRef = useRef([]);
  const refillTimerRef = useRef(null);
  const phaseRef = useRef(phase);
  const queueRef = useRef(queue);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    clearTimeout(refillTimerRef.current);
  };

  useEffect(() => () => clearTimers(), []);

  // Rapidly refill empty slots after manual dequeue clicks
  const scheduleFastRefill = useCallback(() => {
    const queueNextRefill = () => {
      clearTimeout(refillTimerRef.current);
      refillTimerRef.current = setTimeout(() => {
        if (phaseRef.current !== 'idle') {
          queueNextRefill();
          return;
        }
        const current = queueRef.current;
        if (current.length >= SLOT_COUNT) return;

        const t = TIMING.snappy;
        let candidate = PROJECTS[nextIdxRef.current % PROJECTS.length];
        let guard = 0;
        while (current.some((q) => q.id === candidate.id) && guard < PROJECTS.length) {
          nextIdxRef.current += 1;
          candidate = PROJECTS[nextIdxRef.current % PROJECTS.length];
          guard += 1;
        }
        nextIdxRef.current += 1;

        setSpeedMode('snappy');
        setQueue((prev) => [...prev, candidate]);
        setPhase('pushing');
        setLastOp((op) => ({ action: 'push', target: candidate.title, seq: op.seq + 1 }));

        const tDone = setTimeout(() => {
          setPhase('idle');
          if (queueRef.current.length < SLOT_COUNT) {
            queueNextRefill();
          }
        }, t.push);
        timersRef.current.push(tDone);
      }, 450);
    };

    queueNextRefill();
  }, []);

  // Manual Dequeue (Pop): Snappy pop & shift, then fast refill when user stops clicking
  const dequeue = useCallback(() => {
    if (phaseRef.current !== 'idle' || queueRef.current.length === 0) return;
    clearTimeout(refillTimerRef.current);
    const popped = queueRef.current[0];
    const t = TIMING.snappy;

    setSpeedMode('snappy');
    setPhase('popping');
    setLastOp((op) => ({ action: 'pop', target: popped.title, seq: op.seq + 1 }));

    const t1 = setTimeout(() => {
      setQueue((prev) => prev.slice(1));
      setPhase('shifting');

      const t2 = setTimeout(() => {
        setPhase('idle');
        scheduleFastRefill();
      }, t.shift);
      timersRef.current.push(t2);
    }, t.pop);

    timersRef.current.push(t1);
  }, [scheduleFastRefill]);

  // Auto-Play cycle: Smooth 3-step animation (Pop -> Shift -> Push into empty slot)
  const runAutoCycle = useCallback(() => {
    if (phaseRef.current !== 'idle') return;
    const current = queueRef.current;

    if (current.length < SLOT_COUNT) {
      const t = TIMING.snappy;
      let candidate = PROJECTS[nextIdxRef.current % PROJECTS.length];
      let guard = 0;
      while (current.some((q) => q.id === candidate.id) && guard < PROJECTS.length) {
        nextIdxRef.current += 1;
        candidate = PROJECTS[nextIdxRef.current % PROJECTS.length];
        guard += 1;
      }
      nextIdxRef.current += 1;

      setSpeedMode('snappy');
      setQueue((prev) => [...prev, candidate]);
      setPhase('pushing');
      setLastOp((op) => ({ action: 'push', target: candidate.title, seq: op.seq + 1 }));

      const tPush = setTimeout(() => {
        setPhase('idle');
      }, t.push);
      timersRef.current.push(tPush);
      return;
    }

    const t = TIMING.smooth;
    const popped = current[0];
    setSpeedMode('smooth');
    setPhase('popping');
    setLastOp((op) => ({ action: 'pop', target: popped.title, seq: op.seq + 1 }));

    const t1 = setTimeout(() => {
      setQueue((prev) => prev.slice(1));
      setPhase('shifting');

      const t2 = setTimeout(() => {
        const afterShift = queueRef.current;
        let candidate = PROJECTS[nextIdxRef.current % PROJECTS.length];
        let guard = 0;
        while (afterShift.some((q) => q.id === candidate.id) && guard < PROJECTS.length) {
          nextIdxRef.current += 1;
          candidate = PROJECTS[nextIdxRef.current % PROJECTS.length];
          guard += 1;
        }
        nextIdxRef.current += 1;

        setQueue((prev) => [...prev, candidate]);
        setPhase('pushing');
        setLastOp((op) => ({ action: 'push', target: candidate.title, seq: op.seq + 1 }));

        const t3 = setTimeout(() => {
          setPhase('idle');
        }, t.push);
        timersRef.current.push(t3);
      }, t.shift);

      timersRef.current.push(t2);
    }, t.pop);

    timersRef.current.push(t1);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !autoPlay) return undefined;
    const smoothTotal = TIMING.smooth.pop + TIMING.smooth.shift + TIMING.smooth.push + IDLE_MS;
    const interval = setInterval(runAutoCycle, smoothTotal);
    return () => clearInterval(interval);
  }, [autoPlay, prefersReducedMotion, runAutoCycle]);

  const activeTiming = TIMING[speedMode];

  const slots = Array.from({ length: SLOT_COUNT }, (_, idx) => queue[idx] ?? null);

  const handleInspectFromCard = useCallback(
    (project, buttonEl) => {
      const targetCell = cellRefs.current[project.id];
      const cellRect = targetCell ? targetCell.getBoundingClientRect() : null;

      if (prefersReducedMotion || !sectionRef.current || !buttonEl || !targetCell || !cellRect) {
        setLitCellId(project.id);
        onSelectProject(project, cellRect);
        return;
      }

      const secRect = sectionRef.current.getBoundingClientRect();
      const btnRect = buttonEl.getBoundingClientRect();

      setConnector({
        id: `${project.id}-${Date.now()}`,
        x1: btnRect.left + btnRect.width / 2 - secRect.left,
        y1: btnRect.bottom - secRect.top,
        x2: cellRect.left + cellRect.width / 2 - secRect.left,
        y2: cellRect.top + cellRect.height / 2 - secRect.top,
      });

      // Light up target cell as pointer arrives, then emerge detail window from it
      const tLight = setTimeout(() => {
        setLitCellId(project.id);
      }, 220);

      const tOpen = setTimeout(() => {
        onSelectProject(project, targetCell.getBoundingClientRect());
        setConnector(null);
        setLitCellId(null);
      }, 460);

      timersRef.current.push(tLight, tOpen);
    },
    [onSelectProject, prefersReducedMotion],
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative flex min-h-[100svh] flex-col justify-center border-t border-[#1e293b]/50 py-8 md:h-[100svh] md:py-10"
    >
      {/* Animated SVG pointer connector from clicked Case Study button to target cell */}
      {connector && !prefersReducedMotion && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
        >
          <motion.path
            key={connector.id}
            d={`M ${connector.x1} ${connector.y1} C ${connector.x1} ${(connector.y1 + connector.y2) / 2}, ${connector.x2} ${(connector.y1 + connector.y2) / 2}, ${connector.x2} ${connector.y2}`}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeDasharray="6 4"
            initial={{ pathLength: 0, opacity: 0.9 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx={connector.x2}
            cy={connector.y2}
            r="5"
            fill="#22d3ee"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: [0, 1.4, 0], opacity: [1, 1, 0] }}
            transition={{ duration: 0.85, times: [0, 0.5, 1] }}
          />
        </svg>
      )}
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              std::queue&lt;Project&gt; Showcase
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#f8fafc] sm:text-3xl">
              Selected Engineering
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={dequeue}
              disabled={phase !== 'idle' || queue.length === 0}
              className="inline-flex items-center gap-1.5 rounded-none bg-cyan-400 px-3.5 py-2 font-mono text-xs font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] transition-colors hover:bg-cyan-300 disabled:opacity-40"
            >
              <ArrowUpFromLine className="h-3.5 w-3.5" />
              Dequeue (Pop)
            </button>

            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              aria-pressed={autoPlay}
              className={`inline-flex items-center gap-1.5 rounded-none border px-3 py-2 font-mono text-xs backdrop-blur-md transition-colors ${
                autoPlay
                  ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-300'
                  : 'border-[#1e293b] bg-[#0f131c]/45 text-slate-400 hover:text-slate-200'
              }`}
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              Auto-Play
            </button>
          </div>
        </div>
      </Reveal>

      {/* Fixed 4-Slot Horizontal Queue */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 py-2 sm:grid-cols-2 lg:grid-cols-4">
        {slots.map((project, idx) => {
          if (!project) {
            return (
              <div
                key={`empty-slot-${idx}`}
                className="flex h-[185px] flex-col items-center justify-center gap-1.5 rounded-none border border-dashed border-[#1e293b] bg-[#090b10]/30 font-mono text-xs text-slate-600 backdrop-blur-sm"
              >
                <span>[{idx}]</span>
                <span>empty slot</span>
              </div>
            );
          }

          const isHead = idx === 0;
          const isTail = idx === queue.length - 1;
          const isPoppingCard = phase === 'popping' && isHead;
          const isPushingCard = phase === 'pushing' && isTail;

          return (
            <motion.div
              key={project.id}
              layout
              initial={isPushingCard ? { opacity: 0, y: -28, scale: 0.9 } : false}
              animate={
                isPoppingCard
                  ? {
                      y: [0, -56, 36],
                      x: [0, -18, -42],
                      opacity: [1, 1, 0],
                      scale: [1, 1.06, 0.85],
                      rotate: [0, -6, -16],
                    }
                  : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
              }
              transition={
                isPoppingCard
                  ? {
                      duration: activeTiming.pop / 1000,
                      times: [0, 0.42, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : isPushingCard
                    ? {
                        type: 'spring',
                        ...activeTiming.pushSpring,
                        mass: 1,
                      }
                    : {
                        layout: { type: 'spring', ...activeTiming.shiftSpring },
                      }
              }
              className="h-[185px]"
            >
              <SpotlightCard
                className={`flex h-full flex-col justify-between p-4 ${
                  isHead
                    ? 'border-cyan-400 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]'
                    : ''
                } ${
                  isPushingCard
                    ? 'border-emerald-400/70 shadow-[0_0_24px_-8px_rgba(52,211,153,0.4)]'
                    : ''
                }`}
              >
                <div>
                  <div className="flex h-5 items-center justify-between gap-1.5 font-mono text-[10px]">
                    <div className="flex items-center gap-1.5">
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
                  </div>

                  <h3 className="mt-2.5 truncate text-sm font-bold text-[#f8fafc] sm:text-base">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 min-h-[2.4em] text-xs leading-relaxed text-slate-400">
                    {project.summary}
                  </p>
                </div>

                <div className="border-t border-[#1e293b] pt-2.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2 font-mono">
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium text-slate-300 transition-colors hover:text-cyan-400"
                        >
                          <FolderGit2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Code</span>
                        </a>
                      )}
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium text-cyan-400 transition-colors hover:text-cyan-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          <span>Demo</span>
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleInspectFromCard(project, e.currentTarget)}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-none border border-[#1e293b] bg-[#090b10]/50 px-2 py-1 font-mono text-[10px] text-cyan-300 transition-colors hover:border-cyan-400/60 hover:bg-cyan-400/10"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Invisible, non-clickable background grid cells scattered in empty side areas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-screen -translate-x-1/2 md:block"
      >
        {PROJECTS.map((project, idx) => {
          const isLit =
            selectedProject?.id === project.id || litCellId === project.id;
          const pos = SCATTERED_CELL_POSITIONS[idx % SCATTERED_CELL_POSITIONS.length];

          return (
            <motion.div
              key={project.id}
              ref={(el) => {
                cellRefs.current[project.id] = el;
              }}
              data-project-id={project.id}
              style={pos}
              animate={
                isLit
                  ? {
                      opacity: 1,
                      scale: prefersReducedMotion ? 1 : [1, 1.15, 1],
                    }
                  : { opacity: 0, scale: 0.9 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
              className="absolute h-12 w-12 rounded-sm border border-cyan-400 bg-cyan-400/20 shadow-[0_0_24px_rgba(34,211,238,0.65)]"
            />
          );
        })}
      </div>

      {/* Full-width Live C++ std::queue Execution Trace with Active Line Highlight */}
      <div className="mt-4 rounded-none border border-[#1e293b]/80 bg-[#0f131c]/45 px-3 py-3 font-mono text-xs backdrop-blur-md">
        <div className="mb-1.5 flex items-center justify-between px-2 text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-3 w-3 text-cyan-400" />
            queue_showcase.cpp
          </span>
          <span>C++20 • FIFO (4-Slot Ring)</span>
        </div>
        <div className="space-y-0.5 overflow-x-auto leading-relaxed">
          <p
            className={`rounded-r-md border-l-2 px-2 py-0.5 transition-colors duration-300 ${
              phase === 'idle'
                ? 'border-cyan-400 bg-cyan-400/10 text-[#f8fafc]'
                : 'border-transparent text-slate-500'
            }`}
          >
            <span className="text-indigo-400">Project</span> head = q.
            <span className="text-cyan-300">front</span>();{' '}
            <span className="text-slate-500">{`// "${queue[0]?.title}"`}</span>
          </p>

          <p
            className={`rounded-r-md border-l-2 px-2 py-0.5 transition-colors duration-300 ${
              phase === 'popping'
                ? 'border-cyan-400 bg-cyan-400/15 text-[#f8fafc]'
                : 'border-transparent text-slate-500'
            }`}
          >
            q.<span className="text-cyan-400">pop</span>();{' '}
            <span className="text-slate-500">
              {phase === 'popping'
                ? `// popping "${lastOp.target}" from [0]`
                : `// dequeue front element`}
            </span>
          </p>

          <p
            className={`rounded-r-md border-l-2 px-2 py-0.5 transition-colors duration-300 ${
              phase === 'shifting'
                ? 'border-sky-400 bg-sky-400/15 text-[#f8fafc]'
                : 'border-transparent text-slate-500'
            }`}
          >
            <span className="text-sky-300">shift_left</span>(q);{' '}
            <span className="text-slate-500">
              {`// slide remaining elements toward [0]`}
            </span>
          </p>

          <p
            className={`rounded-r-md border-l-2 px-2 py-0.5 transition-colors duration-300 ${
              phase === 'pushing'
                ? 'border-emerald-400 bg-emerald-400/15 text-[#f8fafc]'
                : 'border-transparent text-slate-500'
            }`}
          >
            q.<span className="text-emerald-400">push</span>(
            <span className="text-amber-300">
              &quot;{phase === 'pushing' ? lastOp.target : 'next_project'}&quot;
            </span>
            );{' '}
            <span className="text-slate-500">{`// insert at empty tail slot`}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Projects;
