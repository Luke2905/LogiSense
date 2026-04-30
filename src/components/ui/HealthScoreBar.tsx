interface HealthScoreBarProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export default function HealthScoreBar({ score, showLabel = true, size = 'md' }: HealthScoreBarProps) {
  const barColor = score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500';
  const textColor = score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-red-400';
  const h = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className="flex items-center gap-3">
      <div className={`flex-1 ${h} bg-slate-700 rounded-full overflow-hidden`}>
        <div
          className={`${h} rounded-full ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
      {showLabel && (
        <span className={`font-black text-sm min-w-[2.5rem] text-right ${textColor}`}>
          {score}
        </span>
      )}
    </div>
  );
}
