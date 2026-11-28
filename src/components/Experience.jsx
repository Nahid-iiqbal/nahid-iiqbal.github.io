import { EXPERIENCE } from '../data/portfolioData';
import { Reveal } from './reveal';
import { SpotlightCard } from './spotlightcard';

export default function Experience() {
  return (
    <section
      id="experience"
      className="flex min-h-[100svh] flex-col justify-center border-t border-[#1e293b]/50 py-8 md:h-[100svh] md:py-8"
    >
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
          Timeline
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#f8fafc] sm:text-3xl">
          Experience &amp; Milestones
        </h2>
      </Reveal>

      <div className="mt-6 grid gap-3.5 md:grid-cols-2">
        {EXPERIENCE.map((item, index) => (
          <Reveal key={item.title} delay={index * 0.05}>
            <SpotlightCard className="flex h-full flex-col justify-between p-4 sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-cyan-400">{item.period}</span>
                  <span className="rounded-md border border-[#1e293b] bg-[#090b10] px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
                    {item.type}
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-bold text-[#f8fafc]">{item.title}</h3>
                <p className="font-mono text-xs text-slate-400">{item.org}</p>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#1e293b] bg-[#090b10] px-2.5 py-1 font-mono text-xs text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
