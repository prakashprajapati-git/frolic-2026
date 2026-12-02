import { Trophy, Flame } from 'lucide-react'

export default function App() {
  return (
    <main className="min-h-screen bg-arena-bg text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full bg-arena-card border border-arena-border rounded-2xl p-8 space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-arena-surface border border-arena-border text-arena-accent font-condensed font-bold tracking-wider uppercase text-sm">
          <Flame className="w-4 h-4" />
          Design System Active
        </div>

        <h1 className="font-display text-5xl sm:text-6xl tracking-wide uppercase leading-none">
          FROLIC <span className="text-arena-accent">ARENA</span>
        </h1>

        <p className="font-condensed text-xl uppercase tracking-wider text-arena-muted">
          7 Branches • 3 Days • Boys &amp; Girls Championships
        </p>

        <p className="text-sm text-gray-300 leading-relaxed">
          Typography, dark arena surface tokens, and icon system are verified and ready for layout assembly.
        </p>

        <div className="pt-2 flex items-center gap-3 text-xs font-condensed uppercase tracking-widest text-arena-accent">
          <Trophy className="w-4 h-4" />
          <span>CSE • ME • CE • EEE • ECE • BCA • MCA</span>
        </div>
      </div>
    </main>
  )
}