import { TECH_STACK } from '../data/portfolioData';
import { Reveal } from './reveal';
import { SpotlightCard } from './spotlightcard';

export default function TechStack() {
  return (
    <section id="stack" className="scroll-mt-24 py-20">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
          Toolbox
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Tech Stack &amp; Capabilities
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {TECH_STACK.map((group, index) => (
          <Reveal key={group.title} delay={index * 0.08}>
            <SpotlightCard className="h-full">
              <h3 className="text-lg font-bold text-white">{group.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {group.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {group.items.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-slate-800 bg-[#090b10]/80 px-3 py-1.5 font-mono text-xs text-slate-200"
                  >
                    {tech}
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
