import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Cpu, ExternalLink, FolderGit2, Layers, X } from 'lucide-react';

export default function ProjectModal({ project, originRect, onClose }) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  let initialDelta = { x: 0, y: 16, scale: 0.94, opacity: 0 };
  if (originRect && typeof window !== 'undefined' && !prefersReducedMotion) {
    const cx = originRect.left + originRect.width / 2;
    const cy = originRect.top + originRect.height / 2;
    initialDelta = {
      x: cx - window.innerWidth / 2,
      y: cy - window.innerHeight / 2,
      scale: 0.14,
      opacity: 0,
    };
  }

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : initialDelta}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : initialDelta}
            transition={{
              type: 'spring',
              stiffness: 290,
              damping: 26,
              mass: 0.85,
            }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            className="custom-scrollbar max-h-[85vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-none border border-cyan-400/40 bg-[#0f131c]/85 p-6 shadow-[0_0_60px_-15px_rgba(34,211,238,0.3)] backdrop-blur-xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs text-cyan-300">
                  {project.category}
                </span>
                <h3 className="mt-3 text-2xl font-bold text-[#f8fafc]">{project.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="rounded-lg border border-[#1e293b] p-2 text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {project.caseStudy?.overview ?? project.summary}
            </p>

            <div className="mt-6 border-l-2 border-cyan-400 bg-[#090b10]/70 p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                Core Architecture Challenge
              </p>
              <p className="mt-1.5 text-sm text-slate-200">{project.problem}</p>
            </div>

            {project.caseStudy?.architecture && (
              <div className="mt-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-400">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Implementation Highlights</span>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {project.caseStudy.architecture.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.caseStudy?.impact && (
              <div className="mt-6 flex items-center gap-3 border border-[#1e293b] bg-[#090b10]/70 px-4 py-3">
                <Cpu className="h-4 w-4 shrink-0 text-cyan-400" />
                <p className="text-xs text-slate-300">
                  <span className="font-mono font-semibold text-slate-100">Outcome: </span>
                  {project.caseStudy.impact}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-1.5">
              {project.tech.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-[#1e293b] bg-[#090b10] px-2.5 py-1 font-mono text-xs text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#1e293b] pt-5">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-[#1e293b] bg-[#090b10]/70 px-4 py-2.5 font-mono text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  <FolderGit2 className="h-4 w-4" />
                  View Source
                </a>
              )}
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-cyan-400 px-4 py-2.5 font-mono text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
