import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, Check, ChevronRight, X } from 'lucide-react';
import Navbar from './components/Navbar';
import LivingKoiCanvas from './components/LivingKoiCanvas';
import './index.css';

const proof = [
  ['+312%', 'qualified profile views', 'in 90 days'],
  ['$1.8M', 'pipeline influenced', 'across one quarter'],
  ['11.4x', 'average content ROI', 'on founder-led programs'],
];

const tiers = [
  { name: 'Signal', note: 'For founders ready to become visible.', price: '$3,500', features: ['Positioning intensive', 'Weekly authority post', 'Monthly signal review'] },
  { name: 'Sovereign', note: 'For category leaders building demand.', price: '$6,500', features: ['Full authority engine', 'Daily engagement system', 'Inbound pipeline reporting'] },
  { name: 'Collective', note: 'For teams scaling executive voice.', price: 'Custom', features: ['Multi-executive program', 'Campaign creative direction', 'Revenue attribution layer'] },
];

function App() {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream-100 text-obsidian">
      <Navbar onOpenBooking={() => setBookingOpen(true)} />

      <main>
        <section id="hero" className="relative min-h-[780px] overflow-hidden border-b border-obsidian/10 px-6 pt-36 md:px-12 lg:px-20">
          <LivingKoiCanvas />
          <div className="relative z-10 mx-auto max-w-7xl">
            <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.28em] text-cognac-dark">Executive authority, engineered</p>
            <h1 className="max-w-5xl font-serif text-6xl leading-[0.9] tracking-tight md:text-8xl lg:text-[9.5rem]">
              Become the<br /><em className="text-cognac">obvious</em> choice.
            </h1>
            <div className="mt-12 flex max-w-xl flex-col gap-6 md:ml-[38%] md:flex-row md:items-end">
              <p className="text-base leading-7 text-obsidian/65">We turn quiet B2B founders into category authorities with a LinkedIn presence that compounds trust, demand, and revenue.</p>
              <button onClick={() => setBookingOpen(true)} className="group flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-widest text-cognac-dark">
                Start a briefing <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
            </div>
          </div>
          <div className="absolute bottom-8 left-6 font-mono text-[10px] uppercase tracking-widest text-obsidian/35 md:left-12">Scroll to enter the machine ↓</div>
        </section>

        <section id="machine" className="border-b border-obsidian/10 px-6 py-28 md:px-12 lg:px-20">
          <div className="mx-auto grid max-w-7xl gap-16 md:grid-cols-[0.8fr_1.2fr]">
            <div><p className="font-mono text-[11px] uppercase tracking-[0.28em] text-cognac-dark">02 / The machine</p><h2 className="mt-6 max-w-md font-serif text-5xl leading-none md:text-7xl">Quiet systems.<br /><em>Visible</em> authority.</h2></div>
            <div className="grid gap-10 md:grid-cols-2">
              {[['01', 'Position', 'A point of view sharp enough to make the right people stop scrolling.'], ['02', 'Publish', 'A living editorial system that sounds like you, on your best day.'], ['03', 'Engage', 'High-context conversations that turn attention into trust.'], ['04', 'Compound', 'A measurable inbound loop that gets stronger every week.']].map(([n, title, copy]) => <article key={n} className="border-t border-obsidian/15 pt-4"><span className="font-mono text-xs text-cognac-dark">{n}</span><h3 className="mt-10 font-serif text-3xl">{title}</h3><p className="mt-3 text-sm leading-6 text-obsidian/60">{copy}</p></article>)}
            </div>
          </div>
        </section>

        <section id="simulator" className="bg-obsidian px-6 py-28 text-cream-100 md:px-12 lg:px-20">
          <div className="mx-auto max-w-7xl"><p className="font-mono text-[11px] uppercase tracking-[0.28em] text-cognac-light">03 / The simulator</p><div className="mt-10 grid gap-12 md:grid-cols-2"><h2 className="font-serif text-5xl leading-none md:text-7xl">What would<br /><em className="text-cognac-light">being known</em> unlock?</h2><div className="space-y-8 text-cream-100/65"><p className="max-w-md text-lg leading-8">Every post is a small piece of market infrastructure. The goal is not virality. It is becoming the person your next best customer already trusts.</p><button onClick={() => setBookingOpen(true)} className="flex items-center gap-3 border-b border-cognac-light/50 pb-2 font-mono text-xs uppercase tracking-widest text-cognac-light">Model your authority engine <ChevronRight className="h-4 w-4" /></button></div></div></div>
        </section>

        <section id="proof" className="border-b border-obsidian/10 px-6 py-28 md:px-12 lg:px-20"><div className="mx-auto max-w-7xl"><p className="font-mono text-[11px] uppercase tracking-[0.28em] text-cognac-dark">04 / Wall of wins</p><div className="mt-12 grid gap-6 md:grid-cols-3">{proof.map(([metric, label, detail]) => <div key={metric} className="border-t border-obsidian/15 pt-5"><div className="font-serif text-6xl">{metric}</div><p className="mt-5 text-sm text-obsidian/70">{label}</p><p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-obsidian/35">{detail}</p></div>)}</div></div></section>

        <section id="tiers" className="px-6 py-28 md:px-12 lg:px-20"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="font-mono text-[11px] uppercase tracking-[0.28em] text-cognac-dark">05 / Partnership</p><h2 className="mt-6 font-serif text-5xl md:text-7xl">Choose your<br /><em>level of signal.</em></h2></div><p className="max-w-xs text-sm leading-6 text-obsidian/55">A focused partnership, built around your voice, your market, and the next level of your business.</p></div><div className="mt-16 grid gap-4 lg:grid-cols-3">{tiers.map((tier, index) => <article key={tier.name} className={`flex flex-col border p-6 ${index === 1 ? 'border-cognac bg-cognac-soft/40' : 'border-obsidian/15'}`}><span className="font-mono text-[10px] uppercase tracking-widest text-cognac-dark">0{index + 1}</span><h3 className="mt-16 font-serif text-4xl">{tier.name}</h3><p className="mt-2 min-h-12 text-sm text-obsidian/55">{tier.note}</p><div className="mt-8 border-t border-obsidian/15 pt-5 font-mono text-xl">{tier.price}<span className="text-xs text-obsidian/40"> / month</span></div><ul className="mt-8 space-y-3 text-sm text-obsidian/70">{tier.features.map(feature => <li key={feature} className="flex items-center gap-2"><Check className="h-4 w-4 text-cognac-dark" />{feature}</li>)}</ul><button onClick={() => setBookingOpen(true)} className="mt-10 flex items-center justify-between border-t border-obsidian/15 pt-4 font-mono text-[10px] uppercase tracking-widest">Explore partnership <ArrowUpRight className="h-4 w-4" /></button></article>)}</div></div></section>
      </main>

      <footer className="border-t border-obsidian/10 px-6 py-8 md:px-12 lg:px-20"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 font-mono text-[10px] uppercase tracking-widest text-obsidian/40 md:flex-row"><span>© 2026 Sovereign Authority Engine</span><span>Built for the quietly ambitious</span></div></footer>

      {bookingOpen && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-obsidian/50 p-5 backdrop-blur-sm"><div className="relative w-full max-w-lg bg-cream-50 p-8 shadow-float md:p-12"><button onClick={() => setBookingOpen(false)} className="absolute right-5 top-5 text-obsidian/50"><X className="h-5 w-5" /></button><p className="font-mono text-[10px] uppercase tracking-widest text-cognac-dark">Private briefing</p><h2 className="mt-4 font-serif text-5xl leading-none">Let’s make your signal impossible to ignore.</h2><form className="mt-8 space-y-4" onSubmit={(event) => { event.preventDefault(); setBookingOpen(false); }}><input required placeholder="Your name" className="w-full border-b border-obsidian/20 bg-transparent px-0 py-3 text-sm outline-none placeholder:text-obsidian/35" /><input required type="email" placeholder="Work email" className="w-full border-b border-obsidian/20 bg-transparent px-0 py-3 text-sm outline-none placeholder:text-obsidian/35" /><textarea placeholder="What are you building?" rows="3" className="w-full resize-none border-b border-obsidian/20 bg-transparent px-0 py-3 text-sm outline-none placeholder:text-obsidian/35" /><button className="mt-4 flex w-full items-center justify-center gap-2 bg-obsidian py-4 font-mono text-xs uppercase tracking-widest text-cream-50">Request briefing <ArrowUpRight className="h-4 w-4" /></button></form></div></div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
