interface Props {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
}

export default function StatCard({ label, value, hint, icon }: Props) {
  return (
    <div className="glass rounded-xl p-5 animate-fadeUp">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-white/50">{label}</div>
          <div className="mt-2 text-2xl font-semibold text-white tabular-nums">{value}</div>
          {hint && <div className="text-xs text-white/50 mt-1">{hint}</div>}
        </div>
        {icon && (
          <div className="h-9 w-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/70">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
