"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteAllDemoData } from "@/app/actions/settings";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

export function DemoDataPanel() {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const { toast } = useToast();

  function run() {
    startTransition(async () => {
      const result = await deleteAllDemoData();
      setConfirming(false);
      if (result.error) toast({ title: "Could not delete demo data", description: result.error, variant: "destructive" });
      else {
        const total = Object.values(result.results ?? {}).reduce((a, b) => a + b, 0);
        toast({ title: `Deleted ${total} demo records`, variant: "success" });
      }
    });
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        Removes every record seeded with the <code className="rounded bg-secondary px-1">is_demo</code> flag across leads, analytics, campaigns,
        content, calendar items, files and knowledge documents. Live, imported data is never affected.
      </p>
      {!confirming ? (
        <Button variant="destructive" size="sm" onClick={() => setConfirming(true)}>
          <Trash2 className="h-3.5 w-3.5" /> Delete all demo data
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          <Button variant="destructive" size="sm" onClick={run} disabled={pending}>
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Confirm delete
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>
        </div>
      )}
    </div>
  );
}
