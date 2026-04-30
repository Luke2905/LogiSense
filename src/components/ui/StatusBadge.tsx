interface StatusBadgeProps {
  status: string;
}

const statusMap: Record<string, { bg: string; text: string; dot: string }> = {
  'DISPONÍVEL':              { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  'BLOQUEADA - MANUTENÇÃO':  { bg: 'bg-red-500/15',     text: 'text-red-400',     dot: 'bg-red-400'     },
  'EM MANUTENÇÃO':           { bg: 'bg-amber-500/15',   text: 'text-amber-400',   dot: 'bg-amber-400'   },
  'ABERTA':                  { bg: 'bg-amber-500/15',   text: 'text-amber-400',   dot: 'bg-amber-400'   },
  'CONCLUÍDA':               { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const s = statusMap[status] || { bg: 'bg-slate-700', text: 'text-slate-400', dot: 'bg-slate-400' };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-white/5 ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}
