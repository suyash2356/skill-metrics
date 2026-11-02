import { supabase } from "@/integrations/supabase/client";

export interface ModerationRequest {
  contentType: "post" | "comment";
  contentId: string;
  userId: string;
  text: string;
  mediaPaths?: string[];
}

/** Manual-review fallback: submissions stay private until an administrator acts. */
export async function queueForModeration(input: ModerationRequest): Promise<void> {
  const { error } = await supabase.from("moderation_events").insert({
    content_type: input.contentType,
    content_id: input.contentId,
    user_id: input.userId,
    rule_flags: { manual_review_required: true, media_pending_review: Boolean(input.mediaPaths?.length) },
    auto_decision: "review",
    model_version: "manual-review-v1",
  });
  if (error) throw error;
}