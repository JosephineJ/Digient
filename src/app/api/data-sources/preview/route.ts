import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { fetchCsvUrl, fetchViaApiKey, extractSpreadsheetId } from "@/lib/integrations/parse";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user.profile.role, "manage_integrations")) {
    return NextResponse.json({ error: "Only admins can preview data sources." }, { status: 403 });
  }

  const body = await request.json();
  const { method, csvUrl, spreadsheetId, worksheetName } = body as {
    method: "csv_url" | "google_sheets_api";
    csvUrl?: string;
    spreadsheetId?: string;
    worksheetName?: string;
  };

  try {
    let sheet;
    if (method === "csv_url") {
      if (!csvUrl) throw new Error("Provide a published CSV URL.");
      sheet = await fetchCsvUrl(csvUrl);
    } else if (method === "google_sheets_api") {
      const apiKey = process.env.GOOGLE_SHEETS_API_KEY;
      if (!apiKey) throw new Error("GOOGLE_SHEETS_API_KEY is not configured on the server.");
      const id = extractSpreadsheetId(spreadsheetId ?? "");
      if (!id) throw new Error("Provide a spreadsheet URL or ID.");
      sheet = await fetchViaApiKey(id, worksheetName || "Sheet1", apiKey);
    } else {
      throw new Error("Unsupported preview method.");
    }

    return NextResponse.json({ headers: sheet.headers, rows: sheet.rows.slice(0, 20), rowCount: sheet.rows.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Preview failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
