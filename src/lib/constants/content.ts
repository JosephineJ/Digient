export const CONTENT_TYPES = [
  { value: "website_page", label: "Website page" },
  { value: "landing_page", label: "Landing page" },
  { value: "product_page", label: "Product page" },
  { value: "service_page", label: "Service page" },
  { value: "email_campaign", label: "Email campaign" },
  { value: "sales_email", label: "Sales email" },
  { value: "ad_copy", label: "Advertisement copy" },
  { value: "google_ads", label: "Google Ads copy" },
  { value: "meta_ads", label: "Meta Ads copy" },
  { value: "brochure", label: "Brochure content" },
  { value: "case_study", label: "Case study" },
  { value: "press_release", label: "Press release" },
  { value: "newsletter", label: "Newsletter" },
  { value: "product_announcement", label: "Product announcement" },
  { value: "event_promotion", label: "Event promotion" },
  { value: "sales_deck", label: "Sales deck copy" },
  { value: "creative_brief", label: "Creative brief" },
  { value: "campaign_concept", label: "Campaign concept" },
  { value: "seo_title", label: "SEO title options" },
  { value: "meta_description", label: "Meta description" },
  { value: "cta_options", label: "CTA options" },
  { value: "faq", label: "FAQ content" },
  { value: "chatbot_qa", label: "Chatbot questions & answers" },
] as const;

export const TONES = [
  "Professional", "Bold", "Conversational", "Playful", "Hard-hitting", "Educational",
  "Premium", "Patient-friendly", "Operator-focused", "Technical", "Warm", "Direct",
];

export const FUNNEL_STAGES = ["Awareness", "Consideration", "Decision", "Retention", "Advocacy"];

export const SOCIAL_PLATFORMS = ["linkedin", "instagram", "facebook", "x", "youtube", "threads"] as const;

export const SOCIAL_POST_TYPES = [
  "Product promotion", "Educational post", "Thought leadership", "Event promotion", "Carousel", "Poll",
  "Customer problem", "Product feature", "Industry insight", "Blog promotion", "Video promotion",
  "Recruitment", "Announcement", "Testimonial", "Case study", "Meme concept", "Engagement post",
];

export const VIDEO_TYPES = [
  "Product explainer", "Product launch", "Social media reel", "LinkedIn video", "Educational video",
  "Testimonial", "Event video", "Feature demonstration", "Blog summary", "Brand announcement",
  "Dental awareness video", "Operator pain-point video",
];

export const ASPECT_RATIOS = ["9:16", "1:1", "4:5", "16:9"] as const;

export const CONTENT_STATUS_LABELS: Record<string, string> = {
  idea: "Idea", brief: "Brief", draft: "Draft", in_review: "In review", changes_requested: "Changes requested",
  approved: "Approved", scheduled: "Scheduled", published: "Published", updating_required: "Updating required", archived: "Archived",
};

export const CONTENT_STATUS_TONE: Record<string, "success" | "warning" | "destructive" | "neutral" | "accent"> = {
  idea: "neutral", brief: "neutral", draft: "accent", in_review: "warning", changes_requested: "destructive",
  approved: "success", scheduled: "accent", published: "success", updating_required: "warning", archived: "neutral",
};
