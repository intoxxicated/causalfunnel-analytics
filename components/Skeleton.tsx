export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return <div className={`shimmer rounded ${className}`} style={style} />;
}

export function SkeletonRow() {
  return (
    <tr className="border-t border-white/5">
      <td className="p-3"><Skeleton className="h-4 w-24" /></td>
      <td className="p-3"><Skeleton className="h-4 w-10 ml-auto" /></td>
      <td className="p-3"><Skeleton className="h-4 w-10 ml-auto" /></td>
      <td className="p-3"><Skeleton className="h-4 w-10 ml-auto" /></td>
      <td className="p-3"><Skeleton className="h-4 w-32" /></td>
      <td className="p-3"><Skeleton className="h-4 w-32" /></td>
    </tr>
  );
}

export function SkeletonCard() {
  return (
    <div className="glass rounded-xl p-4 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}
