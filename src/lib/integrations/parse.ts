import "server-only";
import Papa from "papaparse";
import * as XLSX from "xlsx";

export type ParsedRow = Record<string, string>;

export interface ParsedSheet {
  headers: string[];
  rows: ParsedRow[];
}

export function parseCsvText(text: string): ParsedSheet {
  const result = Papa.parse<ParsedRow>(text, { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim() });
  const headers = result.meta.fields ?? [];
  return { headers, rows: result.data };
}

export function parseXlsxBuffer(buffer: ArrayBuffer): ParsedSheet {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<ParsedRow>(sheet, { defval: "", raw: false });
  const headers = rows.length ? Object.keys(rows[0]) : [];
  return { headers, rows };
}

/** Converts a normal Google Sheets share URL into a published CSV export URL for the given gid (worksheet). */
export function csvUrlFromSpreadsheetId(spreadsheetId: string, gid = "0"): string {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;
}

/** Extracts a spreadsheet ID from any Google Sheets URL, or returns the input unchanged if it's already an ID. */
export function extractSpreadsheetId(input: string): string {
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : input.trim();
}

export async function fetchCsvUrl(url: string): Promise<ParsedSheet> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch CSV (HTTP ${res.status}). Make sure the sheet is published or shared as "Anyone with the link".`);
  }
  const text = await res.text();
  if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
    throw new Error("The URL returned an HTML page instead of CSV — check sharing settings or use File > Share > Publish to web > CSV.");
  }
  return parseCsvText(text);
}

/**
 * Fetches a worksheet via the Google Sheets API v4 using an API key (works for
 * sheets shared "Anyone with the link can view"). For private sheets, configure
 * a service account and use fetchViaServiceAccount instead (see docs/GOOGLE_SHEETS.md).
 */
export async function fetchViaApiKey(spreadsheetId: string, worksheetName: string, apiKey: string): Promise<ParsedSheet> {
  const range = encodeURIComponent(worksheetName || "Sheet1");
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?key=${apiKey}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Google Sheets API error (HTTP ${res.status}): ${body.slice(0, 200)}`);
  }
  const json = (await res.json()) as { values?: string[][] };
  const values = json.values ?? [];
  if (values.length === 0) return { headers: [], rows: [] };

  const [headerRow, ...dataRows] = values;
  const headers = headerRow.map((h) => h.trim());
  const rows = dataRows.map((row) => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ""])));
  return { headers, rows };
}
