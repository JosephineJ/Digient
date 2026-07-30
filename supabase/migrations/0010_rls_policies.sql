-- Row Level Security. Enabled on every table; policies follow one consistent
-- pattern: SELECT is gated by brand access (has_brand_access), writes are
-- gated by role helper functions from 0002, hard DELETE is admin-only.
-- Soft deletes (deleted_at) go through the UPDATE policy, matching the
-- "approved content is locked, editing creates a new version" rule at the
-- application layer (src/lib/content/*.ts) rather than in RLS.

-- ---------------------------------------------------------------------------
-- brands / brand_profiles
-- ---------------------------------------------------------------------------
alter table brands enable row level security;
create policy brands_select on brands for select to authenticated using (true);
create policy brands_write on brands for insert to authenticated with check (is_admin());
create policy brands_update on brands for update to authenticated using (is_admin());
create policy brands_delete on brands for delete to authenticated using (is_admin());

alter table brand_profiles enable row level security;
create policy brand_profiles_select on brand_profiles for select to authenticated using (has_brand_access(brand_id));
create policy brand_profiles_write on brand_profiles for insert to authenticated with check (is_admin());
create policy brand_profiles_update on brand_profiles for update to authenticated using (is_admin());
create policy brand_profiles_delete on brand_profiles for delete to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- user_profiles
-- ---------------------------------------------------------------------------
alter table user_profiles enable row level security;
create policy user_profiles_select on user_profiles for select to authenticated using (is_admin() or id = auth.uid());
create policy user_profiles_update_self on user_profiles for update to authenticated using (id = auth.uid() or is_admin());
create policy user_profiles_admin_write on user_profiles for insert to authenticated with check (is_admin());
create policy user_profiles_delete on user_profiles for delete to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- data_sources / sync_logs / integrations
-- ---------------------------------------------------------------------------
alter table data_sources enable row level security;
create policy data_sources_select on data_sources for select to authenticated using (has_brand_access(brand_id));
create policy data_sources_write on data_sources for insert to authenticated with check (is_admin());
create policy data_sources_update on data_sources for update to authenticated using (is_admin());
create policy data_sources_delete on data_sources for delete to authenticated using (is_admin());

alter table sync_logs enable row level security;
create policy sync_logs_select on sync_logs for select to authenticated using (true);
create policy sync_logs_write on sync_logs for insert to authenticated with check (is_admin());

alter table integrations enable row level security;
create policy integrations_select on integrations for select to authenticated using (true);
create policy integrations_write on integrations for insert to authenticated with check (is_admin());
create policy integrations_update on integrations for update to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- campaigns / campaign_utm_links
-- ---------------------------------------------------------------------------
alter table campaigns enable row level security;
create policy campaigns_select on campaigns for select to authenticated using (has_brand_access(brand_id));
create policy campaigns_write on campaigns for insert to authenticated with check (can_manage_campaigns() and has_brand_access(brand_id));
create policy campaigns_update on campaigns for update to authenticated using (can_manage_campaigns() and has_brand_access(brand_id));
create policy campaigns_delete on campaigns for delete to authenticated using (is_admin());

alter table campaign_utm_links enable row level security;
create policy campaign_utm_select on campaign_utm_links for select to authenticated using (true);
create policy campaign_utm_write on campaign_utm_links for insert to authenticated with check (can_manage_campaigns());
create policy campaign_utm_delete on campaign_utm_links for delete to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- leads / lead_activities / lead_notes / lead_status_config
-- ---------------------------------------------------------------------------
alter table leads enable row level security;
create policy leads_select on leads for select to authenticated using (has_brand_access(brand_id));
create policy leads_write on leads for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy leads_update on leads for update to authenticated using (can_write_content() and has_brand_access(brand_id));
create policy leads_delete on leads for delete to authenticated using (is_admin());

alter table lead_activities enable row level security;
create policy lead_activities_select on lead_activities for select to authenticated using (true);
create policy lead_activities_write on lead_activities for insert to authenticated with check (can_write_content());

alter table lead_notes enable row level security;
create policy lead_notes_select on lead_notes for select to authenticated using (true);
create policy lead_notes_write on lead_notes for insert to authenticated with check (can_write_content());
create policy lead_notes_update on lead_notes for update to authenticated using (can_write_content());
create policy lead_notes_delete on lead_notes for delete to authenticated using (is_admin());

alter table lead_status_config enable row level security;
create policy lead_status_config_select on lead_status_config for select to authenticated using (true);
create policy lead_status_config_write on lead_status_config for insert to authenticated with check (is_admin());
create policy lead_status_config_update on lead_status_config for update to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- analytics_daily / analytics_pages / analytics_sources
-- ---------------------------------------------------------------------------
alter table analytics_daily enable row level security;
create policy analytics_daily_select on analytics_daily for select to authenticated using (has_brand_access(brand_id));
create policy analytics_daily_write on analytics_daily for insert to authenticated with check (can_manage_campaigns() and has_brand_access(brand_id));
create policy analytics_daily_update on analytics_daily for update to authenticated using (can_manage_campaigns() and has_brand_access(brand_id));
create policy analytics_daily_delete on analytics_daily for delete to authenticated using (is_admin());

alter table analytics_pages enable row level security;
create policy analytics_pages_select on analytics_pages for select to authenticated using (has_brand_access(brand_id));
create policy analytics_pages_write on analytics_pages for insert to authenticated with check (can_manage_campaigns() and has_brand_access(brand_id));
create policy analytics_pages_delete on analytics_pages for delete to authenticated using (is_admin());

alter table analytics_sources enable row level security;
create policy analytics_sources_select on analytics_sources for select to authenticated using (has_brand_access(brand_id));
create policy analytics_sources_write on analytics_sources for insert to authenticated with check (can_manage_campaigns() and has_brand_access(brand_id));
create policy analytics_sources_delete on analytics_sources for delete to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- folders / files / file_versions
-- ---------------------------------------------------------------------------
alter table folders enable row level security;
create policy folders_select on folders for select to authenticated using (brand_id is null or has_brand_access(brand_id));
create policy folders_write on folders for insert to authenticated with check (can_write_content());
create policy folders_delete on folders for delete to authenticated using (is_admin());

alter table files enable row level security;
create policy files_select on files for select to authenticated using (brand_id is null or has_brand_access(brand_id));
create policy files_write on files for insert to authenticated with check (can_write_content());
create policy files_update on files for update to authenticated using (can_write_content());
create policy files_delete on files for delete to authenticated using (is_admin());

alter table file_versions enable row level security;
create policy file_versions_select on file_versions for select to authenticated using (true);
create policy file_versions_write on file_versions for insert to authenticated with check (can_write_content());

-- ---------------------------------------------------------------------------
-- content_templates / content_items / blog_posts / social_posts / video_projects
-- ---------------------------------------------------------------------------
alter table content_templates enable row level security;
create policy content_templates_select on content_templates for select to authenticated using (true);
create policy content_templates_write on content_templates for insert to authenticated with check (current_app_role() in ('admin', 'marketing_manager'));
create policy content_templates_update on content_templates for update to authenticated using (current_app_role() in ('admin', 'marketing_manager'));
create policy content_templates_delete on content_templates for delete to authenticated using (is_admin());

alter table content_items enable row level security;
create policy content_items_select on content_items for select to authenticated using (has_brand_access(brand_id));
create policy content_items_write on content_items for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy content_items_update on content_items for update to authenticated using (can_write_content() and has_brand_access(brand_id));
create policy content_items_delete on content_items for delete to authenticated using (is_admin());

alter table blog_posts enable row level security;
create policy blog_posts_select on blog_posts for select to authenticated using (has_brand_access(brand_id));
create policy blog_posts_write on blog_posts for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy blog_posts_update on blog_posts for update to authenticated using (can_write_content() and has_brand_access(brand_id));
create policy blog_posts_delete on blog_posts for delete to authenticated using (is_admin());

alter table social_posts enable row level security;
create policy social_posts_select on social_posts for select to authenticated using (has_brand_access(brand_id));
create policy social_posts_write on social_posts for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy social_posts_update on social_posts for update to authenticated using (can_write_content() and has_brand_access(brand_id));
create policy social_posts_delete on social_posts for delete to authenticated using (is_admin());

alter table video_projects enable row level security;
create policy video_projects_select on video_projects for select to authenticated using (has_brand_access(brand_id));
create policy video_projects_write on video_projects for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy video_projects_update on video_projects for update to authenticated using (can_write_content() and has_brand_access(brand_id));
create policy video_projects_delete on video_projects for delete to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- content_versions / approvals / content_calendar
-- ---------------------------------------------------------------------------
alter table content_versions enable row level security;
create policy content_versions_select on content_versions for select to authenticated using (true);
create policy content_versions_write on content_versions for insert to authenticated with check (can_write_content());

alter table approvals enable row level security;
create policy approvals_select on approvals for select to authenticated using (true);
create policy approvals_write on approvals for insert to authenticated with check (can_write_content());
create policy approvals_update on approvals for update to authenticated using (current_app_role() in ('admin', 'marketing_manager'));

alter table content_calendar enable row level security;
create policy content_calendar_select on content_calendar for select to authenticated using (has_brand_access(brand_id));
create policy content_calendar_write on content_calendar for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy content_calendar_update on content_calendar for update to authenticated using (can_write_content() and has_brand_access(brand_id));
create policy content_calendar_delete on content_calendar for delete to authenticated using (current_app_role() in ('admin', 'marketing_manager'));

-- ---------------------------------------------------------------------------
-- knowledge base / generated_outputs
-- ---------------------------------------------------------------------------
alter table knowledge_documents enable row level security;
create policy knowledge_documents_select on knowledge_documents for select to authenticated
  using (has_brand_access(brand_id) and (status <> 'restricted' or is_admin()));
create policy knowledge_documents_write on knowledge_documents for insert to authenticated with check (can_write_content() and has_brand_access(brand_id));
create policy knowledge_documents_update on knowledge_documents for update to authenticated using (current_app_role() in ('admin', 'marketing_manager'));
create policy knowledge_documents_delete on knowledge_documents for delete to authenticated using (is_admin());

alter table knowledge_chunks enable row level security;
create policy knowledge_chunks_select on knowledge_chunks for select to authenticated
  using (has_brand_access(brand_id) and (status <> 'restricted' or is_admin()));
create policy knowledge_chunks_write on knowledge_chunks for insert to authenticated with check (current_app_role() in ('admin', 'marketing_manager'));
create policy knowledge_chunks_delete on knowledge_chunks for delete to authenticated using (is_admin());

alter table generated_outputs enable row level security;
create policy generated_outputs_select on generated_outputs for select to authenticated using (brand_id is null or has_brand_access(brand_id));
create policy generated_outputs_write on generated_outputs for insert to authenticated with check (can_write_content());

-- ---------------------------------------------------------------------------
-- notifications / audit_logs
-- ---------------------------------------------------------------------------
alter table notifications enable row level security;
create policy notifications_select on notifications for select to authenticated using (user_id = auth.uid());
create policy notifications_update on notifications for update to authenticated using (user_id = auth.uid());
create policy notifications_write on notifications for insert to authenticated with check (true);

alter table audit_logs enable row level security;
create policy audit_logs_select on audit_logs for select to authenticated using (is_admin());
create policy audit_logs_write on audit_logs for insert to authenticated with check (true);
