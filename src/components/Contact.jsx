import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import MagneticButton from './MagneticButton';
import { Reveal } from './reveal';
import { SpotlightCard } from './spotlightcard';

export default function Contact() {
  const socialCards = [
    {
      label: 'GitHub',
      value: 'Source & Projects',
      href: PROFILE.links.github,
      icon: (
        <svg className="h-4 w-4 text-[#f8fafc]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
      ),
    },
    {
      label: 'LinkedIn',
      value: 'Professional Profile',
      href: PROFILE.links.linkedin,
      icon: (
        <svg className="h-4 w-4 text-[#0A66C2]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      label: 'Codeforces',
      value: `@${PROFILE.handle}`,
      href: PROFILE.links.codeforces,
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2.5" y="8" width="4.5" height="13" rx="1" fill="#facc15" />
          <rect x="9.75" y="3" width="4.5" height="18" rx="1" fill="#38bdf8" />
          <rect x="17" y="11" width="4.5" height="10" rx="1" fill="#f43f5e" />
        </svg>
      ),
    },
    {
      label: 'Resume',
      value: 'Download PDF',
      href: PROFILE.links.resume,
      icon: <FileText className="h-4 w-4 text-rose-400" />,
    },
  ];

  return (
    <section
      id="contact"
      className="flex min-h-[100svh] flex-col justify-between border-t border-[#1e293b]/50 py-10 md:h-[100svh] md:py-12"
    >
      <div className="flex flex-1 items-center">
        <Reveal className="w-full">
          <SpotlightCard className="p-8 sm:p-10">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
                  Get in Touch
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#f8fafc] sm:text-4xl">
                  Open for remote SWE internships.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-400">
                  Interested in collaborating on full-stack products, systems tooling, or
                  local AI pipelines? Reach out directly by email or any channel below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton
                  as="a"
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-none bg-cyan-400 px-5 py-3 font-mono text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                >
                  <Mail className="h-4 w-4" />
                  Email Me
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>

            {/* All Contact & Profile Links */}
            <div className="mt-8 grid divide-y divide-[#1e293b] border-t border-[#1e293b] pt-4 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {socialCards.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between px-3 py-3 transition-colors hover:bg-cyan-400/5"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 transition-colors group-hover:text-cyan-400">
                      {item.icon}
                    </span>
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#f8fafc]">{item.label}</p>
                      <p className="font-mono text-[11px] text-slate-400">{item.value}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-400" />
                </a>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>
      </div>

      <footer className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#1e293b] pt-6 text-xs text-slate-500 sm:flex-row">
        <p className="font-mono">
          © {new Date().getFullYear()} {PROFILE.name} ({PROFILE.monogram})
        </p>
        <div className="flex flex-wrap items-center gap-6 font-mono">
          <a href={`mailto:${PROFILE.email}`} className="transition-colors hover:text-slate-300">
            Email
          </a>
          <a
            href={PROFILE.links.github}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-slate-300"
          >
            GitHub
          </a>
          <a
            href={PROFILE.links.linkedin}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-slate-300"
          >
            LinkedIn
          </a>
          <a
            href={PROFILE.links.codeforces}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-slate-300"
          >
            Codeforces
          </a>
          <a
            href={PROFILE.links.resume}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-slate-300"
          >
            Resume
          </a>
        </div>
      </footer>
    </section>
  );
}
