"use client";

import { useState } from "react";
import { Loader2, Sparkles, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AiRecommendations({ facts }: { facts: string }) {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reports/recommendations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ facts }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setText(data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> AI recommendations</CardTitle>
        <Button size="sm" variant="secondary" onClick={generate} disabled={loading}>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {text ? "Regenerate" : "Generate"}
        </Button>
      </CardHeader>
      <CardContent>
        {!text && !error && <p className="text-xs text-muted-foreground">Generate suggested next actions based on this report&apos;s numbers.</p>}
        {error && <p className="text-xs text-destructive">{error}</p>}
        {text && (
          <div className="space-y-2">
            <div className="flex items-start gap-1.5 rounded-md bg-accent px-2.5 py-1.5 text-[11px] text-accent-foreground">
              <Info className="mt-0.5 h-3 w-3 shrink-0" /> AI-generated recommendations — treat as suggestions, not facts.
            </div>
            <pre className="whitespace-pre-wrap font-sans text-sm">{text}</pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
