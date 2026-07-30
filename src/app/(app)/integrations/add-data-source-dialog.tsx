"use client";

import { useState } from "react";
import { Plus, Loader2, CheckCircle2 } from "lucide-react";
import { createDataSource } from "@/app/actions/data-sources";
import { MAPPABLE_FIELDS } from "@/lib/integrations/mappable-fields";
import { useToast } from "@/components/ui/use-toast";
import type { BrandRow, DataSourceMethod, DataSourceType } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { MappingEditor } from "@/app/(app)/integrations/mapping-editor";

const DATA_TYPES: { value: DataSourceType; label: string }[] = [
  { value: "leads", label: "Leads" },
  { value: "analytics", label: "Google Analytics" },
  { value: "campaign_performance", label: "Campaign performance" },
  { value: "social_performance", label: "Social media performance" },
  { value: "custom", label: "Custom dataset" },
];

export function AddDataSourceDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState<string>(brands[0]?.id ?? "");
  const [dataType, setDataType] = useState<DataSourceType>("leads");
  const [method, setMethod] = useState<DataSourceMethod>("csv_url");
  const [csvUrl, setCsvUrl] = useState("");
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [worksheetName, setWorksheetName] = useState("Sheet1");
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fields = MAPPABLE_FIELDS[dataType] ?? [];

  function reset() {
    setStep(1); setName(""); setCsvUrl(""); setSpreadsheetId(""); setWorksheetName("Sheet1");
    setHeaders([]); setPreviewRows([]); setMapping({}); setError(null);
  }

  async function testConnection() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/data-sources/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method, csvUrl, spreadsheetId, worksheetName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setHeaders(data.headers);
      setPreviewRows(data.rows);

      // Best-effort auto-map by fuzzy header match.
      const auto: Record<string, string> = {};
      for (const field of fields) {
        const match = data.headers.find((h: string) => h.toLowerCase().replace(/[^a-z]/g, "") === field.replace(/_/g, "").toLowerCase());
        if (match) auto[field] = match;
      }
      setMapping(auto);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect.");
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    setLoading(true);
    setError(null);
    const result = await createDataSource({
      name, brand_id: brandId || null, data_type: dataType, method,
      csv_url: csvUrl, spreadsheet_id: spreadsheetId, worksheet_name: worksheetName, column_mapping: mapping,
    });
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast({ title: "Data source connected", description: "Run a manual sync to pull in the first batch of rows.", variant: "success" });
    setOpen(false);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus className="h-3.5 w-3.5" /> Add data source</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Connect a Google Sheet</DialogTitle>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Digient — Website Leads" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Brand</Label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Data type</Label>
                <Select value={dataType} onValueChange={(v) => setDataType(v as DataSourceType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DATA_TYPES.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Connection method</Label>
              <Select value={method} onValueChange={(v) => setMethod(v as DataSourceMethod)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv_url">Published CSV URL (simplest, read-only)</SelectItem>
                  <SelectItem value="google_sheets_api">Google Sheets API (requires server API key)</SelectItem>
                  <SelectItem value="csv_upload">Manual CSV upload</SelectItem>
                  <SelectItem value="xlsx_upload">Manual Excel upload</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {method === "csv_url" && (
              <div className="space-y-1">
                <Label>Published CSV URL</Label>
                <Input value={csvUrl} onChange={(e) => setCsvUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv" />
                <p className="text-[11px] text-muted-foreground">File &rarr; Share &rarr; Publish to web &rarr; choose the sheet &rarr; CSV.</p>
              </div>
            )}
            {method === "google_sheets_api" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Spreadsheet URL or ID</Label>
                  <Input value={spreadsheetId} onChange={(e) => setSpreadsheetId(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/..." />
                </div>
                <div className="space-y-1">
                  <Label>Worksheet name</Label>
                  <Input value={worksheetName} onChange={(e) => setWorksheetName(e.target.value)} placeholder="Sheet1" />
                </div>
              </div>
            )}
            {(method === "csv_upload" || method === "xlsx_upload") && (
              <p className="rounded-md bg-secondary px-3 py-2 text-xs text-muted-foreground">
                Save this connector, then use &ldquo;Upload &amp; sync&rdquo; on its card to upload a file and map columns each time you refresh it.
              </p>
            )}

            {error && <p className="rounded-md bg-destructive-bg px-3 py-2 text-xs text-destructive">{error}</p>}

            <DialogFooter>
              {method === "csv_upload" || method === "xlsx_upload" ? (
                <Button onClick={save} disabled={!name || loading}>
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save connector
                </Button>
              ) : (
                <Button onClick={testConnection} disabled={!name || (method === "csv_url" ? !csvUrl : !spreadsheetId) || loading}>
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Test connection & preview
                </Button>
              )}
            </DialogFooter>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Connected — found {headers.length} columns, previewing {previewRows.length} rows.
            </div>
            <div>
              <Label>Map spreadsheet columns to system fields</Label>
              <MappingEditor fields={fields} headers={headers} mapping={mapping} onChange={(f, c) => setMapping((m) => ({ ...m, [f]: c }))} />
            </div>
            {error && <p className="rounded-md bg-destructive-bg px-3 py-2 text-xs text-destructive">{error}</p>}
            <DialogFooter>
              <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={save} disabled={loading}>
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save & connect
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
