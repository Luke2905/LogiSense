export default function SkeletonCard() {
  return (
    <div className="glass rounded-2xl p-6 animate-pulse">
      <div className="h-3 bg-slate-700 rounded w-1/3 mb-4" />
      <div className="h-10 bg-slate-700 rounded w-1/2 mb-3" />
      <div className="h-2 bg-slate-700 rounded w-2/3" />
    </div>
  );
}
