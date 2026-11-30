import { Sparkles } from 'lucide-react';

export default function Brand({ name = 'Aura Beauty Studio', inverse = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${inverse ? 'bg-white/15 text-white' : 'bg-blush text-rose'}`}>
        <Sparkles size={19} strokeWidth={1.8} />
      </div>
      <div>
        <div className={`font-display text-lg font-semibold leading-tight ${inverse ? 'text-white' : 'text-ink'}`}>{name}</div>
        <div className={`text-[9px] font-bold uppercase tracking-[.25em] ${inverse ? 'text-white/65' : 'text-muted'}`}>Belleza & cuidado personal</div>
      </div>
    </div>
  );
}
