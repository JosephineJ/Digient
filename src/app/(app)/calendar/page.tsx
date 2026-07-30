import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { toISODate } from "@/lib/date-range";
import { CalendarDays } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { CreateCalendarDialog } from "@/app/(app)/calendar/create-calendar-dialog";
import { CalendarItemRow } from "@/app/(app)/calendar/calendar-item-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const sp = await searchParams;
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const brands = await listBrands();
  const brandMap = Object.fromEntries(brands.map((b) => [b.id, b]));

  const supabase = await createClient();
  let query = supabase.from("content_calendar").select("*").is("deleted_at", null).order("publish_date", { ascending: true });
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: items } = await query;

  const today = toISODate(new Date());
  const grouped = new Map<string, typeof items>();
  for (const item of items ?? []) {
    const key = item.publish_date;
    grouped.set(key, [...(grouped.get(key) ?? []), item]);
  }
  const dates = Array.from(grouped.keys()).sort();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Content Calendar</h1>
          <p className="text-sm text-muted-foreground">Every scheduled blog, post, email, video and campaign in one timeline.</p>
        </div>
        <CreateCalendarDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      {!items?.length ? (
        <EmptyState icon={CalendarDays} title="Nothing scheduled yet" description="Add blogs, social posts, emails, videos or events to plan your marketing output." />
      ) : (
        <div className="space-y-3">
          {dates.map((date) => (
            <Card key={date}>
              <CardHeader className="pb-2">
                <CardTitle className={date < today ? "text-destructive" : ""}>
                  {new Date(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  {date < today && " — overdue"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {(grouped.get(date) ?? []).map((item) => (
                  <CalendarItemRow
                    key={item.id}
                    item={item}
                    brandName={brandMap[item.brand_id]?.name}
                    brandColor={brandMap[item.brand_id]?.accent_color}
                    overdue={date < today && item.status !== "published"}
                  />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
