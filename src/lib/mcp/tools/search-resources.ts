import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";
import { sanitizeFilterTerm } from "./filterSafety";

export default defineTool({
  name: "search_resources",
  title: "Search learning resources",
  description:
    "Search the app's admin-curated learning resources (courses, videos, degrees, certifications, books, blogs, papers, tools, projects). Filter by free-text query, domain, subdomain, category, or difficulty.",
  inputSchema: {
    query: z.string().trim().max(120).optional().describe("Free-text search over title and description."),
    domain: z.string().trim().max(120).optional().describe("Domain name, e.g. 'Machine Learning'."),
    subdomain: z.string().trim().max(120).optional().describe("Subdomain name."),
    category: z.string().trim().max(120).optional().describe("Resource category, e.g. 'Course', 'Video', 'Certification'."),
    difficulty: z.string().trim().max(120).optional().describe("Difficulty level, e.g. 'Beginner', 'Intermediate', 'Advanced'."),
    limit: z.number().int().min(1).max(50).optional().describe("Max results (default 10)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, domain, subdomain, category, difficulty, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    const supabase = supabaseForUser(ctx);
    const safeQuery = sanitizeFilterTerm(query);
    const safeDomain = sanitizeFilterTerm(domain);
    const safeSubdomain = sanitizeFilterTerm(subdomain);
    const safeCategory = sanitizeFilterTerm(category);
    const safeDifficulty = sanitizeFilterTerm(difficulty);
    let q = supabase
      .from("resources")
      .select("id,title,description,link,category,domain,subdomain,difficulty,weighted_rating,total_ratings")
      .order("weighted_rating", { ascending: false, nullsFirst: false })
      .limit(limit ?? 10);
    if (safeQuery) q = q.or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
    if (safeDomain) q = q.ilike("domain", `%${safeDomain}%`);
    if (safeSubdomain) q = q.ilike("subdomain", `%${safeSubdomain}%`);
    if (safeCategory) q = q.ilike("category", `%${safeCategory}%`);
    if (safeDifficulty) q = q.ilike("difficulty", `%${safeDifficulty}%`);

    const { data, error } = await q;
    if (error) {
      return { content: [{ type: "text", text: `Error: ${error.message}` }], isError: true };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { results: data ?? [], count: data?.length ?? 0 },
    };
  },
});
