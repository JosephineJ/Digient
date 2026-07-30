import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json({ results: [] });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ results: [] }, { status: 401 });

  const like = `%${q}%`;

  const [leads, campaigns, blogs, socials, files] = await Promise.all([
    supabase.from("leads").select("id, full_name, company, email").is("deleted_at", null).or(`full_name.ilike.${like},company.ilike.${like},email.ilike.${like}`).limit(5),
    supabase.from("campaigns").select("id, name, status").is("deleted_at", null).ilike("name", like).limit(5),
    supabase.from("blog_posts").select("id, topic, status").is("deleted_at", null).ilike("topic", like).limit(5),
    supabase.from("social_posts").select("id, topic, platform").is("deleted_at", null).ilike("topic", like).limit(5),
    supabase.from("files").select("id, name, file_type").is("deleted_at", null).ilike("name", like).limit(5),
  ]);

  const results = [
    ...(leads.data ?? []).map((l) => ({ type: "lead", id: l.id, title: l.full_name || l.email || "Unnamed lead", subtitle: l.company ?? undefined, href: `/leads/${l.id}` })),
    ...(campaigns.data ?? []).map((c) => ({ type: "campaign", id: c.id, title: c.name, subtitle: c.status, href: `/campaigns/${c.id}` })),
    ...(blogs.data ?? []).map((b) => ({ type: "blog", id: b.id, title: b.topic, subtitle: b.status, href: `/blog-studio/${b.id}` })),
    ...(socials.data ?? []).map((s) => ({ type: "social", id: s.id, title: s.topic ?? "Untitled post", subtitle: s.platform, href: `/social-studio/${s.id}` })),
    ...(files.data ?? []).map((f) => ({ type: "asset", id: f.id, title: f.name, subtitle: f.file_type, href: `/assets?highlight=${f.id}` })),
  ];

  return NextResponse.json({ results });
}
