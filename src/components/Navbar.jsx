import { useState } from 'react';
import { ArrowUpRight, Command, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onOpenCommand }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1e293b]/80 bg-[#090b10]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a
          href="#"
          className="group flex items-center gap-2.5 font-mono text-sm font-semibold tracking-tight text-[#f8fafc]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1e293b] bg-[#0f131c] text-xs font-bold text-cyan-400 transition-colors group-hover:border-cyan-400/60">
            {PROFILE.monogram}
          </span>
          <span className="hidden text-xs text-slate-500 sm:inline">~/nahid</span>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-cyan-400"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            className="inline-flex items-center gap-2 rounded-lg border border-[#1e293b] bg-[#0f131c] px-3 py-1.5 font-mono text-xs text-slate-400 transition-colors hover:border-slate-700 hover:text-[#f8fafc]"
          >
            <Command className="h-3.5 w-3.5 text-cyan-400" />
            <span>Cmd+K</span>
          </button>

          <a
            href={PROFILE.links.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1e293b] bg-[#0f131c] px-3.5 py-1.5 text-sm font-medium text-[#f8fafc] transition-all hover:border-cyan-400/60 hover:text-cyan-300"
          >
            Resume
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            className="rounded-lg border border-[#1e293b] bg-[#0f131c] p-2 text-slate-300"
          >
            <Command className="h-4 w-4 text-cyan-400" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-[#1e293b] bg-[#0f131c] p-2 text-slate-300"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#1e293b] bg-[#090b10]/95 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-cyan-400"
              >
                {link.label}
              </a>
            ))}
            <a
              href={PROFILE.links.resume}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#1e293b] bg-[#0f131c] px-4 py-1.5 text-sm font-medium text-[#f8fafc]"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
