import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, Check, ExternalLink, Loader2, RefreshCw, X } from "lucide-react";

type ContentType = "post" | "comment" | "report";
type QueueRow = {
  id: string;
  type: ContentType;
  user_id: string;
  title: string;
  body: string;
  category: string | null;
  moderation_status: string;
  moderation_reason: string | null;
  created_at: string;
  media_paths?: string[];
  report_id?: string;
  target_type?: "post" | "comment";
};

export function ContentModerationQueue() {
  const [status, setStatus] = useState("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ["admin-content-moderation", status],
    queryFn: async () => {
      const [postsResult, commentsResult, reportsResult] = await Promise.all([
        supabase.from("posts").select("id,user_id,title,content,category,moderation_status,moderation_reason,created_at,media_paths").eq("moderation_status", status).order("created_at", { ascending: true }).limit(100),
        supabase.from("comments").select("id,user_id,content,post_id,roadmap_id,moderation_status,moderation_reason,created_at").eq("moderation_status", status).order("created_at", { ascending: true }).limit(100),
        supabase.from("content_reports").select("id,reporter_id,content_type,content_id,reason,details,status,created_at").eq("status", "open").in("content_type", ["post", "comment"]).order("created_at", { ascending: true }).limit(100),
      ]);
      if (postsResult.error) throw postsResult.error;
      if (commentsResult.error) throw commentsResult.error;
      if (reportsResult.error) throw reportsResult.error;
      const posts: QueueRow[] = (postsResult.data || []).map((post) => ({
        id: post.id, type: "post", user_id: post.user_id, title: post.title,
        body: post.content || "", category: post.category,
        moderation_status: post.moderation_status, moderation_reason: post.moderation_reason,
        created_at: post.created_at, media_paths: post.media_paths,
      }));
      const comments: QueueRow[] = (commentsResult.data || []).map((comment) => ({
        id: comment.id, type: "comment", user_id: comment.user_id, title: "Comment",
        body: comment.content, category: comment.post_id ? "Post comment" : "Roadmap comment",
        moderation_status: comment.moderation_status, moderation_reason: comment.moderation_reason,
        created_at: comment.created_at,
      }));
      const rows = [...posts, ...comments].sort((a, b) => a.created_at.localeCompare(b.created_at));
      const reportRows: QueueRow[] = (reportsResult.data || []).map((report) => ({
        id: report.content_id,
        type: "report",
        target_type: report.content_type === "comment" ? "comment" : "post",
        report_id: report.id,
        user_id: report.reporter_id,
        title: `Reported ${report.content_type}`,
        body: [report.reason, report.details].filter(Boolean).join(" — "),
        category: "Open report",
        moderation_status: report.status,
        moderation_reason: report.reason,
        created_at: report.created_at,
      }));
      if (status === "reported") return reportRows;
      return rows;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ row, decision }: { row: QueueRow; decision: "approved" | "rejected" | "resolve" | "hide" }) => {
      const moderationReason = notes[row.id]?.trim() || (decision === "approved" ? null : "admin_review");
      if (row.type === "report") {
        if (!row.report_id || !row.target_type) throw new Error("Report details are incomplete.");
        if (decision === "hide") {
          const { error: hideError } = row.target_type === "post"
            ? await supabase.from("posts").update({ moderation_status: "hidden", moderation_reason: "report_review", moderated_at: new Date().toISOString() }).eq("id", row.id)
            : await supabase.from("comments").update({ moderation_status: "hidden", moderation_reason: "report_review", moderated_at: new Date().toISOString() }).eq("id", row.id);
          if (hideError) throw hideError;
        }
        const { error: reportError } = await supabase.from("content_reports").update({ status: "resolved" }).eq("id", row.report_id).eq("status", "open");
        if (reportError) throw reportError;
        return;
      }
      let promoted: Array<{ source: string; destination: string }> = [];
      if (decision === "approved" && row.media_paths?.length) {
        // Keep media private until every object has been promoted successfully.
        promoted = [];
        for (const source of row.media_paths) {
          const parts = source.split("/");
          if (parts.length < 2 || parts[0] !== row.user_id) throw new Error("Invalid quarantine file path");
          const filename = parts.slice(1).join("/");
          const destination = `${row.user_id}/${row.id}/${filename}`;
          const { data: sourceFile, error: downloadError } = await supabase.storage.from("uploads-quarantine").download(source);
          if (downloadError || !sourceFile) throw downloadError || new Error("Could not read private attachment.");
          const { error: copyError } = await supabase.storage.from("post-media").upload(destination, sourceFile, { upsert: false, contentType: sourceFile.type || undefined });
          if (copyError) {
            for (const copied of promoted) await supabase.storage.from("post-media").remove([copied.destination]);
            throw copyError;
          }
          promoted.push({ source, destination });
        }
      }
      const replacementContent = row.type === "post" && promoted.length ? replacePostMedia(row.body, promoted) : row.body;
      if (row.type === "report") throw new Error("Invalid moderation item.");
      const { error } = row.type === "post"
        ? await supabase.from("posts").update({ moderation_status: decision, moderation_reason: moderationReason, moderated_at: new Date().toISOString(), ...(promoted.length ? { content: replacementContent, media_paths: [] } : {}) }).eq("id", row.id)
        : await supabase.from("comments").update({ moderation_status: decision, moderation_reason: moderationReason, moderated_at: new Date().toISOString() }).eq("id", row.id);
      if (error) {
        for (const copied of promoted) await supabase.storage.from("post-media").remove([copied.destination]);
        throw error;
      }
      for (const file of promoted) await supabase.storage.from("uploads-quarantine").remove([file.source]);

    },
    onSuccess: (_, { decision }) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-content-moderation"] });
      void queryClient.invalidateQueries({ queryKey: ["feedPosts"] });
      void queryClient.invalidateQueries({ queryKey: ["postComments"] });
      toast({ title: decision === "approved" ? "Content approved" : decision === "rejected" ? "Content rejected" : decision === "hide" ? "Content hidden" : "Report resolved" });
    },
    onError: (err: Error) => toast({ title: "Review action failed", description: err.message, variant: "destructive" }),
  });

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (error) return <div className="flex items-center gap-2 py-8 text-destructive"><AlertTriangle className="h-4 w-4" />Could not load moderation queue.</div>;

  return (
    <div className="space-y-4">
      <Tabs value={status} onValueChange={setStatus}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="needs_review">Needs review</TabsTrigger>
          <TabsTrigger value="hidden">Hidden</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="reported">Reports</TabsTrigger>
        </TabsList>
        <TabsContent value={status}>
          {rows.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">No {status.replace(/_/g, " ")} posts or comments.</p> : (
            <div className="space-y-3">
              {rows.map((row) => (
                <Card key={`${row.type}-${row.report_id || row.id}`}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2"><Badge variant="outline" className="capitalize">{row.type}</Badge><Badge variant="secondary">{row.moderation_status.replace(/_/g, " ")}</Badge><span className="text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString()}</span></div>
                      {row.type === "report" ? <span className="text-xs text-muted-foreground">Reporter {row.user_id.slice(0, 8)}</span> : <span className="text-xs text-muted-foreground">Author {row.user_id.slice(0, 8)}</span>}
                    </div>
                    <h3 className="font-semibold">{row.title}</h3>
                    {row.category && <Badge variant="outline">{row.category}</Badge>}
                    {row.type === "post" ? <ModerationPostBody body={row.body} /> : <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-sm text-muted-foreground">{row.body}</p>}
                    {row.media_paths?.length ? <p className="text-xs text-muted-foreground">{row.media_paths.length} attachment(s) remain private pending review.</p> : null}
                    {row.moderation_reason && <p className="text-xs text-muted-foreground">Review note: {row.moderation_reason}</p>}
                    {row.media_paths?.map((path) => <QuarantinePreview key={path} path={path} />)}
                    <Textarea aria-label={`Administrator note for ${row.title}`} placeholder="Optional review note" value={notes[row.id] || ""} onChange={(event) => setNotes((current) => ({ ...current, [row.id]: event.target.value }))} />
                    <div className="flex flex-wrap justify-end gap-2">
                      {row.type === "report" ? (
                        <>
                          <Button size="sm" variant="outline" onClick={() => reviewMutation.mutate({ row, decision: "resolve" })} disabled={reviewMutation.isPending}><Check className="mr-1 h-4 w-4" />Resolve report</Button>
                          <Button size="sm" variant="destructive" onClick={() => reviewMutation.mutate({ row, decision: "hide" })} disabled={reviewMutation.isPending}><X className="mr-1 h-4 w-4" />Hide content</Button>
                        </>
                      ) : (
                        <>
                          {row.moderation_status !== "approved" && <Button size="sm" onClick={() => reviewMutation.mutate({ row, decision: "approved" })} disabled={reviewMutation.isPending}><Check className="mr-1 h-4 w-4" />Approve</Button>}
                          {row.moderation_status !== "rejected" && <Button size="sm" variant="destructive" onClick={() => reviewMutation.mutate({ row, decision: "rejected" })} disabled={reviewMutation.isPending}><X className="mr-1 h-4 w-4" />Reject</Button>}
                        </>
                      )}
                      {row.type === "post" && <Button size="icon" variant="ghost" aria-label="Refresh queue" onClick={() => void queryClient.invalidateQueries({ queryKey: ["admin-content-moderation"] })}><RefreshCw className="h-4 w-4" /></Button>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function replacePostMedia(content: string, files: Array<{ source: string; destination: string }>): string {
  const bucketUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/post-media/`;
  let updated = content;
  for (const file of files) {
    const oldUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/uploads-quarantine/${file.source}`;
    const privatePathPattern = new RegExp(`(https?:[^"'\\s]*?/storage/v1/object/(?:public|sign)/uploads-quarantine/)?${escapeRegExp(file.source)}`, "g");
    const newUrl = `${bucketUrl}${file.destination}`;
    updated = updated.split(oldUrl).join(newUrl).replace(privatePathPattern, newUrl);
  }
  return updated;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function ModerationPostBody({ body }: { body: string }) {
  try {
    const parsed = JSON.parse(body) as { blocks?: Array<{ type?: string; content?: string; imageUrl?: string; videoUrl?: string; documentUrl?: string; documentName?: string }> };
    if (!Array.isArray(parsed.blocks)) return <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-sm text-muted-foreground">{body}</p>;
    return <div className="space-y-2">
      {parsed.blocks.map((block, index) => (
        <div key={`${block.type}-${index}`} className="text-sm text-muted-foreground">
          {block.content && <p className="whitespace-pre-wrap">{block.content}</p>}
          {block.type === "image" && block.imageUrl && <QuarantineInlineImage path={block.imageUrl} />}
          {block.type === "video" && <p>Video attachment: {block.videoUrl?.split("/").pop()}</p>}
          {block.type === "document" && <p>Document: {block.documentName || block.documentUrl?.split("/").pop()}</p>}
        </div>
      ))}
    </div>;
  } catch {
    return <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-sm text-muted-foreground">{body}</p>;
  }
}

function QuarantineInlineImage({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const loadPreview = async () => {
    const marker = "/storage/v1/object/public/uploads-quarantine/";
    const objectPath = path.includes(marker) ? decodeURIComponent(path.split(marker).pop() || "") : path;
    const { data, error } = await supabase.storage.from("uploads-quarantine").createSignedUrl(objectPath, 300);
    if (error) { setFailed(true); return; }
    setUrl(data.signedUrl);
  };
  return <div className="space-y-2">
    {!url && <Button variant="outline" size="sm" onClick={() => void loadPreview()} disabled={failed}>Preview image</Button>}
    {url && <img src={url} alt="Submitted attachment for review" className="max-h-64 rounded-md object-contain" />}
    {failed && <span className="text-xs text-destructive">Could not create private preview.</span>}
  </div>;
}

function QuarantinePreview({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const loadPreview = async () => {
    const { data, error } = await supabase.storage.from("uploads-quarantine").createSignedUrl(path, 300);
    if (error) { setFailed(true); return; }
    setUrl(data.signedUrl);
  };
  return (
    <div className="flex items-center gap-2 text-sm">
      {!url && <Button variant="outline" size="sm" onClick={() => void loadPreview()} disabled={failed}>Preview private attachment</Button>}
      {url && <Button variant="outline" size="sm" asChild><a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Open private file</a></Button>}
      {failed && <span className="text-xs text-destructive">Could not create private preview.</span>}
    </div>
  );
}