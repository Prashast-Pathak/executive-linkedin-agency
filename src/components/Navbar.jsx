import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export default function Navbar({ onOpenBooking }) {
  const [activeSection, setActiveSection] = useState('hero');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      const sections = ['hero', 'machine', 'simulator', 'proof', 'tiers'];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'hero', label: '01 Overview' },
    { id: 'machine', label: '02 The Machine' },
    { id: 'simulator', label: '03 Simulator' },
    { id: 'proof', label: '04 Wall of Wins' },
    { id: 'tiers', label: '05 Partnership' },
  ];

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4 md:pt-6 pointer-events-none">
      <nav
        className={`pointer-events-auto flex items-center justify-between gap-3 md:gap-8 px-4 py-2.5 md:px-6 md:py-3 rounded-full transition-all duration-300 border ${
          scrolled
            ? 'bg-cream-50/90 backdrop-blur-md border-obsidian/10 shadow-float'
            : 'bg-cream-100/70 backdrop-blur-sm border-obsidian/5'
        }`}
      >
        {/* Brandmark */}
        <button
          onClick={() => scrollTo('hero')}
          className="flex items-center gap-2 group text-left cursor-pointer"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-cognac group-hover:scale-125 transition-transform duration-300" />
          <span className="font-serif tracking-tight text-lg md:text-xl font-medium text-obsidian">
            SOVEREIGN
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-obsidian/40 border-l border-obsidian/10 pl-2">
            Authority Engine
          </span>
        </button>

        {/* Connected Liquid Pill Links (From Pin 2 reference) */}
        <div className="hidden lg:flex items-center gap-1 bg-cream-200/60 p-1 rounded-full border border-obsidian/5 text-xs font-mono">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`relative px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'text-obsidian font-semibold bg-white shadow-subtle'
                    : 'text-obsidian/60 hover:text-obsidian hover:bg-white/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenBooking}
            className="group flex items-center gap-2 px-4 py-1.5 md:px-5 md:py-2 text-xs md:text-sm font-medium tracking-wide bg-obsidian text-cream-50 rounded-full hover:bg-cognac transition-all duration-300 cursor-pointer shadow-subtle"
          >
            <span>Book Briefing</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </nav>
    </header>
  );
}

