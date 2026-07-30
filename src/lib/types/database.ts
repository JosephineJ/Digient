/**
 * Hand-written types mirroring supabase/migrations/*.sql. If you have the
 * Supabase CLI linked to a project, prefer regenerating with:
 *   supabase gen types typescript --linked > src/lib/types/database.ts
 * Keep this file's shape (Database.public.Tables.<table>.Row/Insert/Update)
 * so generated output is a drop-in replacement.
 */

export type AppRole = "admin" | "marketing_manager" | "marketing_executive" | "viewer";

export type LeadStatus =
  | "new" | "contacted" | "qualified" | "in_progress" | "follow_up_required"
  | "demo_scheduled" | "proposal_sent" | "negotiation" | "won" | "lost"
  | "junk" | "no_response" | "duplicate" | "unqualified";

export type LeadPriority = "low" | "medium" | "high" | "urgent";
export type DataSourceType = "leads" | "analytics" | "campaign_performance" | "social_performance" | "custom";
export type DataSourceMethod = "csv_url" | "google_sheets_api" | "csv_upload" | "xlsx_upload" | "manual";
export type SyncStatus = "success" | "error" | "running" | "never_run";
export type CampaignStatus = "planning" | "draft" | "awaiting_approval" | "scheduled" | "active" | "paused" | "completed" | "cancelled";
export type ContentStatus = "idea" | "brief" | "draft" | "in_review" | "changes_requested" | "approved" | "scheduled" | "published" | "updating_required" | "archived";
export type ApprovalStatus = "pending" | "approved" | "changes_requested" | "rejected";
export type CalendarItemType = "blog" | "social_post" | "email" | "video" | "campaign" | "event" | "website_update" | "advertisement" | "newsletter";
export type AssetApprovalStatus = "draft" | "pending_review" | "approved" | "restricted" | "archived";
export type KnowledgeStatus = "approved" | "draft" | "archived" | "restricted";
export type NotificationType = "approval_request" | "deadline" | "sync_failure" | "sync_success" | "mention" | "system";

interface Table<Row, Insert, Update = Partial<Insert>> {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
}

export type BrandRow = {
  id: string; slug: string; name: string; short_name: string | null; description: string | null;
  website: string | null; accent_color: string; logo_url: string | null; is_active: boolean;
  sort_order: number; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null;
}

export type BrandProfileRow = {
  id: string; brand_id: string; company_description: string | null; products_services: string | null;
  target_audience: string | null; industries: string | null; target_countries: string[] | null;
  brand_tone: string | null; approved_terminology: string[] | null; restricted_terminology: string[] | null;
  main_ctas: string[] | null; differentiators: string | null; competitors: string[] | null;
  seo_keywords: string[] | null; social_media_guidelines: string | null; visual_guidelines: string | null;
  compliance_notes: string | null; sample_approved_content: string | null; claims_allowed: string[] | null;
  claims_disallowed: string[] | null; ai_system_instructions: string | null; requires_medical_disclaimer: boolean;
  created_at: string; updated_at: string;
}

export type UserProfileRow = {
  id: string; full_name: string | null; email: string; role: AppRole; brand_access: string[] | null;
  avatar_url: string | null; job_title: string | null; is_active: boolean; last_seen_at: string | null;
  created_at: string; updated_at: string;
}

export type DataSourceRow = {
  id: string; brand_id: string | null; name: string; data_type: DataSourceType; method: DataSourceMethod;
  spreadsheet_id: string | null; worksheet_name: string | null; csv_url: string | null;
  column_mapping: Record<string, string>; refresh_schedule: string; is_active: boolean;
  last_synced_at: string | null; last_sync_status: SyncStatus; last_row_count: number | null;
  last_sheet_modified_at: string | null; created_at: string; updated_at: string;
  created_by: string | null; updated_by: string | null;
}

export type SyncLogRow = {
  id: string; data_source_id: string; status: SyncStatus; rows_processed: number; rows_inserted: number;
  rows_updated: number; rows_failed: number; error_message: string | null; started_at: string;
  finished_at: string | null; triggered_by: string | null;
}

export type IntegrationRow = {
  id: string; provider: string; category: string; display_name: string; status: string;
  is_configured_via_env: boolean; config: Record<string, unknown>; last_checked_at: string | null;
  last_error: string | null; created_at: string; updated_at: string;
}

export type CampaignRow = {
  id: string; brand_id: string; name: string; objective: string | null; target_audience: string | null;
  geography: string | null; start_date: string | null; end_date: string | null; owner_id: string | null;
  budget: number | null; currency: string | null; channels: string[]; key_message: string | null;
  cta: string | null; landing_page: string | null; lead_source: string | null; utm_source: string | null;
  utm_medium: string | null; utm_campaign: string | null; utm_term: string | null; utm_content: string | null;
  notes: string | null; status: CampaignStatus; is_demo: boolean; deleted_at: string | null;
  created_at: string; updated_at: string; created_by: string | null; updated_by: string | null;
}

export type CampaignUtmLinkRow = {
  id: string; campaign_id: string; label: string | null; base_url: string; source: string; medium: string;
  campaign_param: string; term: string | null; content: string | null; full_url: string;
  created_at: string; created_by: string | null;
}

export type LeadRow = {
  id: string; brand_id: string; data_source_id: string | null; external_row_id: string | null;
  full_name: string | null; first_name: string | null; last_name: string | null; company: string | null;
  job_title: string | null; email: string | null; phone: string | null; country: string | null;
  city: string | null; region: string | null; product_interest: string | null; lead_source: string | null;
  campaign_id: string | null; assigned_to: string | null; status: LeadStatus; priority: LeadPriority;
  lead_score: number | null; date_created: string; last_contacted_date: string | null;
  next_follow_up_date: string | null; won_date: string | null; lost_date: string | null;
  lost_reason: string | null; junk_reason: string | null; website: string | null; linkedin_url: string | null;
  industry: string | null; company_size: string | null; estimated_deal_value: number | null;
  currency: string | null; tags: string[]; notes: string | null; is_demo: boolean; deleted_at: string | null;
  created_at: string; updated_at: string; created_by: string | null; updated_by: string | null;
}

export type LeadActivityRow = {
  id: string; lead_id: string; activity_type: string; from_value: string | null; to_value: string | null;
  description: string | null; created_at: string; created_by: string | null;
}

export type LeadNoteRow = {
  id: string; lead_id: string; body: string; created_at: string; updated_at: string; created_by: string | null;
}

export type AnalyticsDailyRow = {
  id: string; brand_id: string; data_source_id: string | null; website: string | null; date: string;
  users: number; new_users: number; sessions: number; engaged_sessions: number; engagement_rate: number | null;
  avg_engagement_time_seconds: number | null; views: number; events: number; conversions: number;
  organic_traffic: number; paid_traffic: number; referral_traffic: number; direct_traffic: number;
  social_traffic: number; device_category: string | null; country: string | null; city: string | null;
  is_demo: boolean; created_at: string; updated_at: string;
}

export type AnalyticsPageRow = {
  id: string; brand_id: string; data_source_id: string | null; website: string | null; date: string;
  landing_page: string; page_title: string | null; views: number; users: number; engagement_rate: number | null;
  conversions: number; is_exit_page: boolean; is_demo: boolean; created_at: string;
}

export type AnalyticsSourceRow = {
  id: string; brand_id: string; data_source_id: string | null; website: string | null; date: string;
  traffic_source: string | null; medium: string | null; campaign: string | null; browser: string | null;
  operating_system: string | null; sessions: number; users: number; conversions: number; is_demo: boolean;
  created_at: string;
}

export type FolderRow = {
  id: string; brand_id: string | null; parent_id: string | null; name: string; created_at: string; created_by: string | null;
}

export type FileRow = {
  id: string; brand_id: string | null; folder_id: string | null; campaign_id: string | null; name: string;
  description: string | null; file_type: string; mime_type: string | null; size_bytes: number | null;
  storage_path: string; checksum: string | null; category: string | null; tags: string[];
  approval_status: AssetApprovalStatus; download_count: number; last_used_at: string | null; is_demo: boolean;
  deleted_at: string | null; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null;
}

export type ContentTemplateRow = {
  id: string; brand_id: string | null; name: string; content_type: string; body_template: string;
  brief_defaults: Record<string, unknown>; created_at: string; updated_at: string; created_by: string | null;
}

export type ContentItemRow = {
  id: string; brand_id: string; campaign_id: string | null; content_type: string; title: string;
  brief: Record<string, unknown>; body: string | null; status: ContentStatus; version: number; locked: boolean;
  reviewer_id: string | null; ai_model: string | null; ai_provider: string | null;
  knowledge_sources: unknown[]; is_demo: boolean; deleted_at: string | null; created_at: string;
  updated_at: string; created_by: string | null; updated_by: string | null;
}

export type BlogPostRow = {
  id: string; brand_id: string; campaign_id: string | null; topic: string; primary_keyword: string | null;
  secondary_keywords: string[] | null; search_intent: string | null; target_audience: string | null;
  target_location: string | null; competitor_urls: string[] | null; word_count_target: number | null;
  internal_links: string[] | null; external_sources: string[] | null; cta: string | null;
  required_faqs: string[] | null; tone: string | null; objective: string | null; seo_title: string | null;
  url_slug: string | null; meta_title: string | null; meta_description: string | null; h1: string | null;
  outline: unknown; intro: string | null; body: string | null; faq_section: unknown;
  featured_image_prompt: string | null; social_promo_copy: string | null; email_promo_copy: string | null;
  seo_checklist: Record<string, boolean>; content_score: number | null; status: ContentStatus; version: number;
  locked: boolean; author_id: string | null; reviewer_id: string | null; publish_date: string | null;
  published_url: string | null; is_demo: boolean; deleted_at: string | null; created_at: string;
  updated_at: string; created_by: string | null; updated_by: string | null;
}

export type SocialPostRow = {
  id: string; brand_id: string; campaign_id: string | null; platform: string; objective: string | null;
  post_type: string | null; topic: string | null; audience: string | null; country: string | null;
  tone: string | null; cta: string | null; keywords: string[] | null; hashtags: string[] | null;
  link: string | null; creative_format: string | null; hook: string | null; caption: string | null;
  image_headline: string | null; supporting_copy: string | null; alt_text: string | null;
  visual_concept: string | null; image_prompt: string | null; carousel_slides: unknown;
  recommended_posting_time: string | null; platform_variations: unknown; status: ContentStatus; version: number;
  locked: boolean; reviewer_id: string | null; scheduled_at: string | null; published_at: string | null;
  is_demo: boolean; deleted_at: string | null; created_at: string; updated_at: string;
  created_by: string | null; updated_by: string | null;
}

export type VideoProjectRow = {
  id: string; brand_id: string; campaign_id: string | null; video_type: string; aspect_ratio: string;
  target_duration_seconds: number | null; concept: string | null; title: string | null; hook: string | null;
  script: string | null; voiceover: string | null; storyboard: unknown; on_screen_text: string | null;
  b_roll_suggestions: string | null; caption: string | null; cta: string | null; thumbnail_text: string | null;
  thumbnail_prompt: string | null; editing_notes: string | null; music_mood: string | null;
  production_provider: string | null; production_status: string; rendered_asset_id: string | null;
  status: ContentStatus; version: number; locked: boolean; reviewer_id: string | null; is_demo: boolean;
  deleted_at: string | null; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null;
}

export type ContentVersionRow = {
  id: string; content_type: string; content_id: string; version: number; snapshot: Record<string, unknown>;
  change_summary: string | null; created_at: string; created_by: string | null;
}

export type ApprovalRow = {
  id: string; content_type: string; content_id: string; status: ApprovalStatus; reviewer_id: string | null;
  comment: string | null; created_at: string; updated_at: string; created_by: string | null;
}

export type ContentCalendarRow = {
  id: string; brand_id: string; campaign_id: string | null; item_type: CalendarItemType; title: string;
  platform: string | null; content_type: string | null; content_id: string | null; owner_id: string | null;
  reviewer_id: string | null; due_date: string | null; publish_date: string; status: string;
  priority: LeadPriority; approval_status: ApprovalStatus; notes: string | null; color_tag: string | null;
  is_demo: boolean; deleted_at: string | null; created_at: string; updated_at: string;
  created_by: string | null; updated_by: string | null;
}

export type KnowledgeDocumentRow = {
  id: string; brand_id: string; file_id: string | null; title: string; source_type: string;
  status: KnowledgeStatus; raw_text: string | null; chunk_count: number; ingested_at: string | null;
  is_demo: boolean; deleted_at: string | null; created_at: string; updated_at: string; created_by: string | null;
}

export type KnowledgeChunkRow = {
  id: string; document_id: string; brand_id: string; chunk_index: number; content: string;
  embedding: string | null; status: KnowledgeStatus; created_at: string;
}

export type GeneratedOutputRow = {
  id: string; brand_id: string | null; content_type: string; content_id: string | null; action: string;
  prompt: string; retrieved_sources: unknown[]; ai_provider: string; ai_model: string;
  input_tokens: number | null; output_tokens: number | null; estimated_cost_usd: number | null;
  output: string | null; approval_status: ApprovalStatus; contains_pii: boolean; created_at: string;
  created_by: string | null;
}

export type NotificationRow = {
  id: string; user_id: string; type: NotificationType; title: string; body: string | null; link: string | null;
  is_read: boolean; created_at: string;
}

export type AuditLogRow = {
  id: string; actor_id: string | null; action: string; entity_type: string; entity_id: string | null;
  brand_id: string | null; metadata: Record<string, unknown>; created_at: string;
}

type WithoutGenerated<T> = Omit<T, "id" | "created_at" | "updated_at">;

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      brands: Table<BrandRow, Partial<WithoutGenerated<BrandRow>> & { slug: string; name: string }>;
      brand_profiles: Table<BrandProfileRow, Partial<WithoutGenerated<BrandProfileRow>> & { brand_id: string }>;
      user_profiles: Table<UserProfileRow, Partial<WithoutGenerated<UserProfileRow>> & { id: string; email: string }>;
      data_sources: Table<DataSourceRow, Partial<WithoutGenerated<DataSourceRow>> & { name: string; data_type: DataSourceType; method: DataSourceMethod }>;
      sync_logs: Table<SyncLogRow, Partial<Omit<SyncLogRow, "id">> & { data_source_id: string; status: SyncStatus }>;
      integrations: Table<IntegrationRow, Partial<WithoutGenerated<IntegrationRow>> & { provider: string; category: string; display_name: string }>;
      campaigns: Table<CampaignRow, Partial<WithoutGenerated<CampaignRow>> & { brand_id: string; name: string }>;
      campaign_utm_links: Table<CampaignUtmLinkRow, Partial<Omit<CampaignUtmLinkRow, "id" | "created_at">> & { campaign_id: string; base_url: string; source: string; medium: string; campaign_param: string; full_url: string }>;
      leads: Table<LeadRow, Partial<WithoutGenerated<LeadRow>> & { brand_id: string }>;
      lead_activities: Table<LeadActivityRow, Partial<Omit<LeadActivityRow, "id" | "created_at">> & { lead_id: string; activity_type: string }>;
      lead_notes: Table<LeadNoteRow, Partial<WithoutGenerated<LeadNoteRow>> & { lead_id: string; body: string }>;
      analytics_daily: Table<AnalyticsDailyRow, Partial<WithoutGenerated<AnalyticsDailyRow>> & { brand_id: string; date: string }>;
      analytics_pages: Table<AnalyticsPageRow, Partial<Omit<AnalyticsPageRow, "id" | "created_at">> & { brand_id: string; date: string; landing_page: string }>;
      analytics_sources: Table<AnalyticsSourceRow, Partial<Omit<AnalyticsSourceRow, "id" | "created_at">> & { brand_id: string; date: string }>;
      folders: Table<FolderRow, Partial<Omit<FolderRow, "id" | "created_at">> & { name: string }>;
      files: Table<FileRow, Partial<WithoutGenerated<FileRow>> & { name: string; file_type: string; storage_path: string }>;
      content_templates: Table<ContentTemplateRow, Partial<WithoutGenerated<ContentTemplateRow>> & { name: string; content_type: string; body_template: string }>;
      content_items: Table<ContentItemRow, Partial<WithoutGenerated<ContentItemRow>> & { brand_id: string; content_type: string; title: string }>;
      blog_posts: Table<BlogPostRow, Partial<WithoutGenerated<BlogPostRow>> & { brand_id: string; topic: string }>;
      social_posts: Table<SocialPostRow, Partial<WithoutGenerated<SocialPostRow>> & { brand_id: string; platform: string }>;
      video_projects: Table<VideoProjectRow, Partial<WithoutGenerated<VideoProjectRow>> & { brand_id: string; video_type: string }>;
      content_versions: Table<ContentVersionRow, Partial<Omit<ContentVersionRow, "id" | "created_at">> & { content_type: string; content_id: string; version: number; snapshot: Record<string, unknown> }>;
      approvals: Table<ApprovalRow, Partial<WithoutGenerated<ApprovalRow>> & { content_type: string; content_id: string }>;
      content_calendar: Table<ContentCalendarRow, Partial<WithoutGenerated<ContentCalendarRow>> & { brand_id: string; item_type: CalendarItemType; title: string; publish_date: string }>;
      knowledge_documents: Table<KnowledgeDocumentRow, Partial<WithoutGenerated<KnowledgeDocumentRow>> & { brand_id: string; title: string }>;
      knowledge_chunks: Table<KnowledgeChunkRow, Partial<Omit<KnowledgeChunkRow, "id" | "created_at">> & { document_id: string; brand_id: string; chunk_index: number; content: string }>;
      generated_outputs: Table<GeneratedOutputRow, Partial<Omit<GeneratedOutputRow, "id" | "created_at">> & { content_type: string; action: string; prompt: string; ai_provider: string; ai_model: string }>;
      notifications: Table<NotificationRow, Partial<Omit<NotificationRow, "id" | "created_at">> & { user_id: string; type: NotificationType; title: string }>;
      audit_logs: Table<AuditLogRow, Partial<Omit<AuditLogRow, "id" | "created_at">> & { action: string; entity_type: string }>;
    };
    Views: Record<string, never>;
    Functions: {
      lead_status_counts: {
        Args: { p_brand_ids: string[] | null; p_from: string; p_to: string };
        Returns: { status: LeadStatus; count: number }[];
      };
      lead_group_counts: {
        Args: { p_dimension: string; p_brand_ids: string[] | null; p_from: string; p_to: string; p_limit?: number };
        Returns: { label: string; count: number }[];
      };
      lead_brand_counts: {
        Args: { p_from: string; p_to: string };
        Returns: { brand_id: string; brand_name: string; count: number }[];
      };
      lead_campaign_counts: {
        Args: { p_brand_ids: string[] | null; p_from: string; p_to: string; p_limit?: number };
        Returns: { campaign_id: string; campaign_name: string; count: number }[];
      };
      lead_monthly_trend: {
        Args: { p_brand_ids: string[] | null; p_months?: number };
        Returns: { month: string; total: number; won: number; lost: number }[];
      };
      lead_owner_counts: {
        Args: { p_brand_ids: string[] | null; p_from: string; p_to: string; p_limit?: number };
        Returns: { owner_id: string; owner_name: string; total: number; won: number }[];
      };
      lead_data_quality: {
        Args: { p_brand_ids: string[] | null };
        Returns: {
          total: number; missing_email: number; invalid_email: number; missing_country: number;
          unassigned: number; missing_company: number; duplicate_email: number; score: number;
        }[];
      };
      analytics_summary: {
        Args: { p_brand_ids: string[] | null; p_from: string; p_to: string };
        Returns: {
          users: number; new_users: number; sessions: number; engaged_sessions: number; views: number;
          conversions: number; organic: number; paid: number; referral: number; direct: number; social: number;
        }[];
      };
      analytics_trend: {
        Args: { p_brand_ids: string[] | null; p_from: string; p_to: string };
        Returns: { date: string; users: number; sessions: number; conversions: number }[];
      };
      analytics_top_pages: {
        Args: { p_brand_ids: string[] | null; p_from: string; p_to: string; p_limit?: number };
        Returns: { landing_page: string; page_title: string | null; views: number; conversions: number }[];
      };
      match_knowledge_chunks: {
        Args: { query_embedding: string; target_brand_id: string; match_count?: number };
        Returns: { id: string; document_id: string; content: string; similarity: number }[];
      };
    };
  };
}
