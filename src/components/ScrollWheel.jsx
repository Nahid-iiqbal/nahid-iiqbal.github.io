import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

const SECTIONS = [
  { id: 'hero', label: 'Intro', num: '01' },
  { id: 'about', label: 'At a Glance', num: '02' },
  { id: 'projects', label: 'Projects', num: '03' },
  { id: 'experience', label: 'Experience', num: '04' },
  { id: 'contact', label: 'Contact', num: '05' },
];

const TICK_COUNT = 41;
const GEAR_TEETH = 12;

export default function ScrollWheel({ activeIndex = 0, onSelectSection }) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const gearRotate = useTransform(scrollYProgress, [0, 1], [0, 360]);
  // In a 5-row grid, row centers sit at exactly 10%, 30%, 50%, 70%, 90%
  const needleTop = useTransform(scrollYProgress, [0, 1], ['10%', '90%']);
  const activeSection = SECTIONS[activeIndex] ?? SECTIONS[0];

  const handleTrackJump = (clientY) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const targetIdx = Math.min(
      SECTIONS.length - 1,
      Math.round(ratio * (SECTIONS.length - 1)),
    );
    onSelectSection(targetIdx);
  };

  return (
    <aside
      aria-label="Mechanical watch scroll wheel"
      className="fixed top-1/2 right-0 z-40 hidden -translate-y-1/2 select-none flex-col items-end gap-4 md:flex"
    >
      {/* Top Chronograph Readout + Rotating Watch Crown / Balance Gear */}
      <div className="flex items-center gap-2.5 pr-3">
        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-400">
          <span className="text-cyan-400">{activeSection.num}</span>
          <span className="text-slate-600">/</span>
          <span>0{SECTIONS.length}</span>
        </div>

        {/* Mechanical Balance Wheel / Escapement Gear */}
        <motion.svg
          style={prefersReducedMotion ? undefined : { rotate: gearRotate }}
          viewBox="0 0 36 36"
          className="h-7 w-7 text-slate-400 will-change-transform"
          aria-hidden="true"
        >
          {Array.from({ length: GEAR_TEETH }).map((_, i) => (
            <rect
              key={i}
              x="17"
              y="1"
              width="2"
              height="4"
              fill="currentColor"
              opacity="0.7"
              transform={`rotate(${(i * 360) / GEAR_TEETH} 18 18)`}
            />
          ))}
          <circle cx="18" cy="18" r="12" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
          <line x1="18" y1="6" x2="18" y2="30" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <line x1="6" y1="18" x2="30" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <line x1="18" y1="18" x2="18" y2="7" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="18" cy="18" r="2.4" fill="#f43f5e" stroke="#090b10" strokeWidth="0.8" />
        </motion.svg>
      </div>

      {/* Tall Borderless Right-Edge Chronograph Ruler + 5 Section Stops */}
      <div className="relative flex h-[56svh] items-stretch gap-3">
        {/* 5 equal-height rows so centers are exactly 10%, 30%, 50%, 70%, 90% */}
        <div className="grid grid-rows-5">
          {SECTIONS.map((sec, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(idx)}
                aria-label={`Jump to ${sec.label}`}
                className="group flex items-center justify-end gap-2.5 text-right focus:outline-none"
              >
                <motion.span
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : {
                          scale: isActive ? 1.24 : 0.85,
                          opacity: isActive ? 1 : 0.55,
                        }
                  }
                  transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                  className={`origin-right font-mono text-[10px] uppercase tracking-wider transition-colors duration-200 ${
                    isActive
                      ? 'font-semibold text-cyan-300'
                      : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                >
                  {sec.label}
                </motion.span>
                <span
                  className={`block rotate-45 transition-all duration-200 ${
                    isActive
                      ? 'h-2 w-2 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.95)]'
                      : 'h-1.5 w-1.5 bg-slate-600 group-hover:bg-slate-300'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Interactive Clickable Watch-Scale Tick Track with Movable Needle */}
        <div
          ref={trackRef}
          onClick={(e) => handleTrackJump(e.clientY)}
          role="slider"
          aria-label="Scroll dial"
          aria-valuemin={1}
          aria-valuemax={SECTIONS.length}
          aria-valuenow={activeIndex + 1}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              onSelectSection(Math.min(SECTIONS.length - 1, activeIndex + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              onSelectSection(Math.max(0, activeIndex - 1));
            }
          }}
          className="relative flex w-9 cursor-pointer flex-col items-end justify-between py-[calc(10%-1px)] focus:outline-none"
        >
          {/* Movable tapered watch-hand needle + ruby jewel */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? { top: `${10 + activeIndex * 20}%` }
                : { top: needleTop }
            }
            className="pointer-events-none absolute right-0 z-10 flex -translate-y-1/2 items-center will-change-transform"
          >
            <span className="h-1.5 w-1.5 rotate-45 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)]" />
            <span className="h-[2px] w-7 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.95)]" />
          </motion.div>

          {Array.from({ length: TICK_COUNT }).map((_, i) => {
            const isMajor = i % 10 === 0;
            return (
              <div key={i} className="flex items-center gap-1.5">
                {isMajor && (
                  <span className="font-mono text-[8px] text-slate-600">
                    {String(i).padStart(2, '0')}
                  </span>
                )}
                <span
                  className={`block ${
                    isMajor
                      ? 'h-[1.5px] w-4 bg-slate-300/80'
                      : 'h-px w-2 bg-slate-600/55'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Calibre Tag */}
      <span className="pr-3 font-mono text-[10px] tracking-widest text-slate-500">
        {activeSection.id.toUpperCase()}
      </span>
    </aside>
  );
}
