"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export function MappingEditor({
  fields, headers, mapping, onChange,
}: { fields: readonly string[]; headers: string[]; mapping: Record<string, string>; onChange: (field: string, column: string) => void }) {
  return (
    <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field} className="space-y-1">
          <Label className="capitalize">{field.replace(/_/g, " ")}</Label>
          <Select value={mapping[field] || "__none"} onValueChange={(v) => onChange(field, v === "__none" ? "" : v)}>
            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Not mapped" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__none" className="text-xs text-muted-foreground">Not mapped</SelectItem>
              {headers.map((h) => (
                <SelectItem key={h} value={h} className="text-xs">{h}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
}
