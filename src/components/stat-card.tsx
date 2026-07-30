import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn, formatPercent } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  changePercent?: number | null;
  changeLabel?: string;
  tone?: "default" | "success" | "warning" | "destructive";
  isDemo?: boolean;
}

export function StatCard({ label, value, icon: Icon, changePercent, changeLabel = "vs previous period", tone = "default", isDemo }: StatCardProps) {
  const trendUp = changePercent !== null && changePercent !== undefined && changePercent > 0.05;
  const trendDown = changePercent !== null && changePercent !== undefined && changePercent < -0.05;

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {Icon && (
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-md",
              tone === "success" && "bg-success-bg text-success",
              tone === "warning" && "bg-warning-bg text-warning",
              tone === "destructive" && "bg-destructive-bg text-destructive",
              tone === "default" && "bg-accent text-accent-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-tight">{value}</span>
        {isDemo && <span className="rounded-full bg-neutral-bg px-1.5 py-0.5 text-[10px] font-medium text-neutral">Demo</span>}
      </div>
      {changePercent !== null && changePercent !== undefined && (
        <div className="mt-1.5 flex items-center gap-1 text-xs">
          {trendUp && <ArrowUpRight className="h-3.5 w-3.5 text-success" />}
          {trendDown && <ArrowDownRight className="h-3.5 w-3.5 text-destructive" />}
          {!trendUp && !trendDown && <Minus className="h-3.5 w-3.5 text-muted-foreground" />}
          <span className={cn(trendUp && "text-success", trendDown && "text-destructive", !trendUp && !trendDown && "text-muted-foreground")}>
            {formatPercent(Math.abs(changePercent))}
          </span>
          <span className="text-muted-foreground">{changeLabel}</span>
        </div>
      )}
    </Card>
  );
}
