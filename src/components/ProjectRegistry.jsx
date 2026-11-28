import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Cpu,
  Database,
  ExternalLink,
  FolderGit2,
  Layers,
  X,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';

export default function ProjectRegistry({
  activeProjectId,
  onSelectProject,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();
  const cellRefs = useRef({});
  const activeProject = PROJECTS.find((p) => p.id === activeProjectId) ?? null;

  useEffect(() => {
    if (!activeProjectId) return;
    const cellEl = cellRefs.current[activeProjectId];
    if (cellEl) {
      cellEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }, [activeProjectId, prefersReducedMotion]);

  return (
    <div className="mt-4 rounded-2xl border border-[#1e293b] bg-[#0f131c]/80 p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cyan-400">
          <Database className="h-3.5 w-3.5" />
          <span>Project Registry / Index Grid</span>
        </div>
        <span className="font-mono text-[10px] text-slate-500">
          {activeProjectId
            ? `ptr -> *0x0${PROJECTS.findIndex((p) => p.id === activeProjectId)}`
            : 'click "Case Study" or any cell to inspect'}
        </span>
      </div>

      {/* Memory-Style Index Grid */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((project, idx) => {
          const isActive = project.id === activeProjectId;
          const addr = `0x0${idx}`;

          return (
            <motion.button
              key={project.id}
              ref={(el) => {
                cellRefs.current[project.id] = el;
              }}
              type="button"
              data-project-id={project.id}
              onClick={() => onSelectProject(isActive ? null : project)}
              animate={
                isActive && !prefersReducedMotion
                  ? { scale: [1, 1.03, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`relative flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                isActive
                  ? 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)]'
                  : 'border-[#1e293b] bg-[#090b10]/80 hover:border-slate-700 hover:bg-[#090b10]'
              }`}
            >
              {/* Animated pointer badge gliding to active cell */}
              {isActive && (
                <motion.div
                  layoutId="case-study-pointer"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 30 }
                  }
                  className="flex shrink-0 items-center gap-1 rounded bg-cyan-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                >
                  <span>PTR</span>
                  <span aria-hidden="true">→</span>
                </motion.div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span className={isActive ? 'text-cyan-300' : 'text-slate-500'}>
                    {addr}
                  </span>
                  <span className="truncate font-sans text-xs font-semibold text-[#f8fafc]">
                    {project.title}
                  </span>
                </div>
                <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                  {project.tech.slice(0, 3).join(' • ')}
                </p>
              </div>

              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                  isActive
                    ? 'bg-cyan-400/20 text-cyan-300'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {isActive ? 'Active' : project.featured ? 'Flagship' : 'Inspect'}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Docked Cell Inspector */}
      <AnimatePresence mode="wait">
        {activeProject && (
          <motion.div
            key={activeProject.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            className="mt-3 rounded-xl border border-cyan-400/40 bg-[#090b10] p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                  <span className="rounded bg-cyan-400/15 px-2 py-0.5 text-cyan-300">
                    CELL INSPECTOR
                  </span>
                  <span className="text-slate-400">{activeProject.category}</span>
                </div>
                <h4 className="mt-1.5 text-base font-bold text-[#f8fafc]">
                  {activeProject.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close cell inspector"
                className="rounded-lg border border-[#1e293b] p-1.5 text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {activeProject.caseStudy?.overview ?? activeProject.summary}
            </p>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border-l-2 border-cyan-400 bg-[#0f131c] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Engineering Challenge
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeProject.problem}
                </p>
                {activeProject.caseStudy?.impact && (
                  <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
                    <Cpu className="h-3.5 w-3.5 shrink-0" />
                    <span>{activeProject.caseStudy.impact}</span>
                  </p>
                )}
              </div>

              {activeProject.caseStudy?.architecture && (
                <div className="rounded-lg border border-[#1e293b] bg-[#0f131c] p-3">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                    <Layers className="h-3 w-3" />
                    <span>Architecture Notes</span>
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {activeProject.caseStudy.architecture.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-300"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#1e293b] pt-3">
              <div className="flex flex-wrap gap-1.5">
                {activeProject.tech.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-[#1e293b] bg-[#0f131c] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {activeProject.github && (
                  <a
                    href={activeProject.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" />
                    Repository
                  </a>
                )}
                {activeProject.live && (
                  <a
                    href={activeProject.live}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 transition-colors hover:text-cyan-300"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live Demo
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
