import { Cpu, Layers, ShieldCheck } from 'lucide-react';
import { BENTO_DATA, PROFILE } from '../data/portfolioData';
import { Reveal } from './reveal';
import { SpotlightCard } from './spotlightcard';
import TechIcon from './TechIcon';

export default function BentoAbout() {
  const { focus, competitive, techStack } = BENTO_DATA;

  return (
    <section
      id="about"
      className="flex min-h-[100svh] flex-col justify-center border-t border-[#1e293b]/50 py-8 md:h-[100svh] md:py-8"
    >
      <Reveal>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              At a Glance
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#f8fafc] sm:text-3xl">
              Systems, Web &amp; Local AI
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-500">
            {PROFILE.coords} • {PROFILE.location}
          </p>
        </div>
      </Reveal>

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        {/* Engineering Focus */}
        <Reveal delay={0.05} className="lg:col-span-7">
          <SpotlightCard className="flex h-full flex-col justify-between p-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
                <Cpu className="h-3.5 w-3.5" />
                <span>{focus.subtitle}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-[#f8fafc]">{focus.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {focus.description}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 divide-x divide-[#1e293b] border-t border-[#1e293b] pt-3.5">
              {focus.metrics.map((m, idx) => (
                <div
                  key={m.label}
                  className={idx === 0 ? 'pr-3' : 'pl-3'}
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {m.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[#f8fafc] sm:text-sm">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        {/* Competitive Programming & CTF */}
        <Reveal delay={0.1} className="lg:col-span-5">
          <SpotlightCard className="flex h-full flex-col justify-between p-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{competitive.subtitle}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-[#f8fafc]">{competitive.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {competitive.description}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#1e293b] pt-3.5">
              {competitive.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[#1e293b] bg-[#090b10]/50 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        {/* Categorized Tech Stack as Icon Tiles */}
        <Reveal delay={0.15} className="lg:col-span-12">
          <SpotlightCard className="p-5">
            <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
              <Layers className="h-3.5 w-3.5" />
              <span>Technical Stack</span>
            </div>

            <div className="mt-4 grid gap-4 divide-y divide-[#1e293b] md:grid-cols-3 md:divide-x md:divide-y-0">
              {techStack.map((cat, idx) => (
                <div
                  key={cat.group}
                  className={idx === 0 ? 'pt-0 md:pr-4' : 'pt-4 md:pt-0 md:px-4'}
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {cat.group}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {cat.items.map((item) => (
                      <div
                        key={item}
                        title={item}
                        aria-label={item}
                        className="group relative flex h-10 w-10 items-center justify-center border border-[#1e293b] bg-[#090b10]/45 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-cyan-400/60 hover:shadow-[0_0_16px_-4px_rgba(34,211,238,0.4)]"
                      >
                        <TechIcon name={item} className="h-4.5 w-4.5" />
                        <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap border border-[#1e293b] bg-[#0f131c]/90 px-2 py-0.5 font-mono text-[10px] text-[#f8fafc] opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
