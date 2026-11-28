import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Copy,
  FileText,
  FolderGit2,
  Hash,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolioData';

export default function CommandPalette({
  open,
  onClose,
  onNavigateSection,
  onSelectProject,
  onCopyEmail,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const closeAndReset = useCallback(() => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  const actions = useMemo(() => {
    const navItems = [
      { id: 'nav-hero', label: 'Go to Intro', group: 'Navigation', icon: Hash, run: () => onNavigateSection(0) },
      { id: 'nav-about', label: 'Go to About (At a Glance)', group: 'Navigation', icon: Hash, run: () => onNavigateSection(1) },
      { id: 'nav-projects', label: 'Go to Projects', group: 'Navigation', icon: Hash, run: () => onNavigateSection(2) },
      { id: 'nav-experience', label: 'Go to Experience & Milestones', group: 'Navigation', icon: Hash, run: () => onNavigateSection(3) },
      { id: 'nav-contact', label: 'Go to Contact', group: 'Navigation', icon: Hash, run: () => onNavigateSection(4) },
    ];

    const projectItems = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      label: `Case Study: ${p.title}`,
      group: 'Projects',
      icon: FolderGit2,
      run: () => onSelectProject(p),
    }));

    const quickItems = [
      { id: 'act-email', label: `Copy Email (${PROFILE.email})`, group: 'Actions', icon: Copy, run: () => onCopyEmail() },
      { id: 'act-resume', label: 'Download Resume (PDF)', group: 'Actions', icon: FileText, run: () => window.open(PROFILE.links.resume, '_blank', 'noreferrer') },
      { id: 'act-github', label: 'Open GitHub Profile', group: 'Links', icon: Terminal, run: () => window.open(PROFILE.links.github, '_blank', 'noreferrer') },
      { id: 'act-cf', label: 'Open Codeforces (@Ch4Os)', group: 'Links', icon: Terminal, run: () => window.open(PROFILE.links.codeforces, '_blank', 'noreferrer') },
    ];

    return [...navItems, ...projectItems, ...quickItems];
  }, [onCopyEmail, onNavigateSection, onSelectProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[safeActiveIndex]) {
        e.preventDefault();
        filtered[safeActiveIndex].run();
        closeAndReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filtered, safeActiveIndex, onClose, closeAndReset]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            className="w-full max-w-xl overflow-hidden rounded-none border border-[#1e293b] bg-[#0f131c]/85 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 border-b border-[#1e293b] px-4 py-3.5">
              <Search className="h-4 w-4 text-cyan-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Type a command, section, or project..."
                className="w-full bg-transparent text-sm text-[#f8fafc] placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="custom-scrollbar max-h-80 overflow-y-auto overscroll-contain p-2"
            >
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center font-mono text-xs text-slate-500">
                  No matching commands found.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = idx === safeActiveIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.run();
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-cyan-400/10 text-cyan-300'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                        <span>{item.label}</span>
                      </span>
                      <span className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
                        {item.group}
                        {isActive && <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#1e293b] bg-[#090b10]/60 px-4 py-2 font-mono text-[11px] text-slate-500">
              <span>↑↓ Navigate • ↵ Select</span>
              <span>ESC Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
