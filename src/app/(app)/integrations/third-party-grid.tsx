import { CheckCircle2, Circle } from "lucide-react";
import type { ThirdPartyIntegration } from "@/lib/data/integrations";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CATEGORY_LABELS: Record<ThirdPartyIntegration["category"], string> = {
  ai: "AI providers",
  data: "Data & sync",
  storage: "Storage & media",
  future: "Coming soon (Phase 5)",
};

export function ThirdPartyGrid({ integrations }: { integrations: ThirdPartyIntegration[] }) {
  const categories: ThirdPartyIntegration["category"][] = ["ai", "data", "storage", "future"];

  return (
    <div className="space-y-5">
      {categories.map((cat) => {
        const items = integrations.filter((i) => i.category === cat);
        if (!items.length) return null;
        return (
          <div key={cat}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{CATEGORY_LABELS[cat]}</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((i) => (
                <Card key={i.provider} className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{i.displayName}</p>
                    {cat === "future" ? (
                      <Badge variant="neutral">Coming soon</Badge>
                    ) : i.status === "connected" ? (
                      <Badge variant="success" className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Connected</Badge>
                    ) : (
                      <Badge variant="neutral" className="flex items-center gap-1"><Circle className="h-3 w-3" /> Not connected</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{i.note}</p>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
