import { formatNumber, formatPercent } from "@/lib/utils";

interface FunnelStage {
  label: string;
  value: number;
}

export function FunnelChart({ stages }: { stages: FunnelStage[] }) {
  const max = stages[0]?.value || 1;

  return (
    <div className="space-y-2">
      {stages.map((stage, i) => {
        const pct = (stage.value / max) * 100;
        const prevPct = i > 0 ? (stages[i - 1].value ? (stage.value / stages[i - 1].value) * 100 : 0) : 100;
        return (
          <div key={stage.label} className="flex items-center gap-3">
            <div className="w-28 shrink-0 text-xs text-muted-foreground">{stage.label}</div>
            <div className="h-6 flex-1 overflow-hidden rounded-md bg-secondary">
              <div
                className="flex h-full items-center justify-end rounded-md bg-primary px-2 text-[11px] font-medium text-primary-foreground transition-all"
                style={{ width: `${Math.max(pct, 6)}%` }}
              >
                {formatNumber(stage.value)}
              </div>
            </div>
            {i > 0 && <div className="w-14 shrink-0 text-right text-[11px] text-muted-foreground">{formatPercent(prevPct)}</div>}
          </div>
        );
      })}
    </div>
  );
}
