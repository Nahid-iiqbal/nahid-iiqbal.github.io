import { motion } from 'motion/react';
import { ArrowDownRight, Download } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import HeroCanvas from './HeroCanvas';
import MagneticButton from './MagneticButton';
import TypewriterText from './TypewriterText';

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center py-10 md:h-[100svh] md:py-12">
      <div className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
        <HeroCanvas />
      </div>

      <div className="relative z-10 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#f8fafc] sm:text-6xl">
            <span className="block min-h-[1.2em]">
              <TypewriterText words={PROFILE.typingTitles} />
            </span>
          </h1>

          <p className="mt-4 font-mono text-sm text-cyan-400 sm:text-base">
            {PROFILE.role}
          </p>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            {PROFILE.tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton
              as="a"
              href="#projects"
              className="inline-flex items-center gap-2 rounded-none bg-cyan-400 px-6 py-3 font-mono text-sm font-semibold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.25)] transition-colors hover:bg-cyan-300"
            >
              Explore Projects
              <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              as="a"
              href={PROFILE.links.resume}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-none border border-[#1e293b] bg-[#0f131c]/45 px-6 py-3 font-mono text-sm font-medium text-[#f8fafc] backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <Download className="h-4 w-4 text-cyan-400" />
              Download Resume
            </MagneticButton>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 font-mono text-xs text-slate-400">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#f8fafc]"
            >
              <svg className="h-4 w-4 text-[#f8fafc]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              GitHub
            </a>
            <a
              href={PROFILE.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#f8fafc]"
            >
              <svg className="h-4 w-4 text-[#0A66C2]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              LinkedIn
            </a>
            <a
              href={PROFILE.links.codeforces}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#f8fafc]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2.5" y="8" width="4.5" height="13" rx="1" fill="#facc15" />
                <rect x="9.75" y="3" width="4.5" height="18" rx="1" fill="#38bdf8" />
                <rect x="17" y="11" width="4.5" height="10" rx="1" fill="#f43f5e" />
              </svg>
              Codeforces (@{PROFILE.handle})
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
