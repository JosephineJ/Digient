import { formatNumber } from "@/lib/utils";

interface BarListItem {
  label: string;
  value: number;
  href?: string;
}

export function BarList({ items, color = "var(--primary)" }: { items: BarListItem[]; color?: string }) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.label} className="text-xs">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="truncate text-foreground">{item.label}</span>
            <span className="shrink-0 font-medium text-muted-foreground">{formatNumber(item.value)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full" style={{ width: `${(item.value / max) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
