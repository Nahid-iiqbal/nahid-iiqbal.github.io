import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check } from 'lucide-react';
import Lenis from 'lenis';
import Hero from './components/Hero';
import BentoAbout from './components/BentoAbout';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Contact from './components/Contact';
import CommandPalette from './components/CommandPalette';
import PageStage from './components/PageStage';
import ProjectModal from './components/ProjectModal';
import ScrollWheel from './components/ScrollWheel';
import { PROFILE } from './data/portfolioData';

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [modalOriginRect, setModalOriginRect] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSelectProject = useCallback((proj, rect = null) => {
    setSelectedProject(proj);
    setModalOriginRect(rect);
  }, []);
  const [activeIndex, setActiveIndex] = useState(0);
  const lenisRef = useRef(null);
  const activeIndexRef = useRef(0);

  const scrollToSectionIndex = useCallback((idx) => {
    const lenis = lenisRef.current;
    const sections = Array.from(document.querySelectorAll('main section'));
    const targetEl = sections[idx];
    if (!lenis || !targetEl) return;

    const top =
      idx === 0
        ? 0
        : Math.max(0, Math.round(targetEl.getBoundingClientRect().top + window.scrollY));

    lenis.scrollTo(top, {
      duration: 0.55,
      lock: true,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: prefersReduced ? 0 : 0.65,
      smoothWheel: !prefersReduced,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
    lenisRef.current = lenis;

    let frameId;
    const raf = (time) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    };
    frameId = requestAnimationFrame(raf);

    const getSectionTop = (el, idx) => {
      if (idx === 0) return 0;
      return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
    };

    const updateActiveSection = () => {
      const y = window.scrollY;
      const sections = Array.from(document.querySelectorAll('main section'));
      let closest = 0;
      let bestDist = Infinity;
      for (let idx = 0; idx < sections.length; idx += 1) {
        const dist = Math.abs(y - getSectionTop(sections[idx], idx));
        if (dist < bestDist) {
          bestDist = dist;
          closest = idx;
        }
      }
      if (closest !== activeIndexRef.current) {
        activeIndexRef.current = closest;
        setActiveIndex(closest);
      }
    };

    lenis.on('scroll', updateActiveSection);
    updateActiveSection();

    // Directional full-page snap on wheel
    let isSnapping = false;
    let wheelCooldown = null;

    const snapToSection = (targetEl, idx) => {
      if (!targetEl) return;
      isSnapping = true;
      lenis.scrollTo(getSectionTop(targetEl, idx), {
        duration: 0.55,
        lock: true,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        onComplete: () => {
          clearTimeout(wheelCooldown);
          wheelCooldown = setTimeout(() => {
            isSnapping = false;
          }, 40);
        },
      });
    };

    const handleWheel = (e) => {
      if (prefersReduced) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (isSnapping) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (Math.abs(e.deltaY) < 12) return;

      const sections = Array.from(document.querySelectorAll('main section'));
      if (sections.length === 0) return;

      const scrollY = window.scrollY;
      const viewH = window.innerHeight;
      const dir = e.deltaY > 0 ? 1 : -1;

      let currentIdx = 0;
      let bestDist = Infinity;
      sections.forEach((sec, idx) => {
        const top = getSectionTop(sec, idx);
        const dist = Math.abs(scrollY - top);
        if (dist < bestDist) {
          bestDist = dist;
          currentIdx = idx;
        }
      });

      const currentSec = sections[currentIdx];
      const secTop = getSectionTop(currentSec, currentIdx);
      const secBottom = secTop + currentSec.offsetHeight;
      const isTall = currentSec.offsetHeight > viewH + 40;

      if (isTall) {
        if (dir > 0 && scrollY + viewH < secBottom - 24) return;
        if (dir < 0 && scrollY > secTop + 24) return;
      }

      const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + dir));
      if (nextIdx !== currentIdx) {
        e.preventDefault();
        e.stopPropagation();
        snapToSection(sections[nextIdx], nextIdx);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });

    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash) return;

      e.preventDefault();
      if (hash === '#') {
        snapToSection(document.querySelector('main > section'), 0);
        return;
      }
      const target = document.querySelector(hash);
      if (target) {
        const sections = Array.from(document.querySelectorAll('main section'));
        const idx = sections.indexOf(target);
        snapToSection(target, idx === -1 ? 1 : idx);
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      clearTimeout(wheelCooldown);
      cancelAnimationFrame(frameId);
      window.removeEventListener('wheel', handleWheel, { capture: true });
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    const modalOpen = Boolean(selectedProject || cmdOpen);

    if (modalOpen) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenis?.start();
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProject, cmdOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-grid-pattern relative min-h-screen overflow-x-clip bg-[#090b10] text-[#f8fafc]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-[520px] w-[960px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[140px]"
        />

        <ScrollWheel
          activeIndex={activeIndex}
          onSelectSection={scrollToSectionIndex}
        />

        <main className="relative z-10 mx-auto max-w-6xl px-6 md:px-14">
          <PageStage>
            <Hero />
          </PageStage>
          <PageStage>
            <BentoAbout />
          </PageStage>
          <PageStage>
            <Projects
              selectedProject={selectedProject}
              onSelectProject={handleSelectProject}
            />
          </PageStage>
          <PageStage>
            <Experience />
          </PageStage>
          <PageStage>
            <Contact />
          </PageStage>
        </main>

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          onNavigateSection={scrollToSectionIndex}
          onSelectProject={(proj) => {
            handleSelectProject(proj, null);
            scrollToSectionIndex(2);
          }}
          onCopyEmail={handleCopyEmail}
        />

        <ProjectModal
          project={selectedProject}
          originRect={modalOriginRect}
          onClose={() => {
            setSelectedProject(null);
            setModalOriginRect(null);
          }}
        />

        <AnimatePresence>
          {copied && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              role="status"
              className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-[#0f131c] px-4 py-2.5 font-mono text-xs text-emerald-300 shadow-xl"
            >
              <Check className="h-4 w-4 text-emerald-400" />
              Copied {PROFILE.email} to clipboard
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
