import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Loader2, Image as ImageIcon, Video, FileText, Newspaper, Edit3, Download, PackagePlus, Star, Eye } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Database } from "@/integrations/supabase/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useUserResources } from "@/hooks/useUserResources";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Post = Database['public']['Tables']['posts']['Row'];

const MyPosts = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [mainTab, setMainTab] = useState("posts");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editForm, setEditForm] = useState({ title: "", content: "", category: "", tags: [] as string[] });
  const { myResources, isLoadingMy: isLoadingResources, deleteResource } = useUserResources();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['myPosts', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      const ownerPosts = (data || []) as Post[];
      return Promise.all(ownerPosts.map(async (post) => {
        const mediaPaths = (post as any).media_paths as string[] | undefined;
        if (!mediaPaths?.length || !post.content) return post;
        let privateContent = post.content;
        for (const path of mediaPaths) {
          const { data: signed, error: signedError } = await supabase.storage.from("uploads-quarantine").createSignedUrl(path, 1800);
          if (signedError) continue;
          const privateUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/uploads-quarantine/${path}`;
          privateContent = privateContent.split(privateUrl).join(signed.signedUrl);
        }
        return { ...post, content: privateContent };
      }));
    },
    enabled: !!user,
  });

  const updatePostMutation = useMutation({
    mutationFn: async (post: { id: string; title: string; content: string; category: string; tags: string[] }) => {
      const { error } = await supabase
        .from('posts')
        .update({
          title: post.title,
          content: post.content,
          category: post.category,
          tags: post.tags,
        })
        .eq('id', post.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myPosts', user?.id] });
      toast({ title: 'Post updated and sent for review', description: 'Other viewers will see the update after it is approved.' });
      setEditingPost(null);
    },
    onError: () => {
      toast({ title: 'Failed to update post', variant: 'destructive' });
    }
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from('posts').delete().eq('id', postId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myPosts', user?.id] });
      toast({ title: 'Post deleted' });
      setSelectedPost(null);
    },
    onError: () => {
      toast({ title: 'Failed to delete post', variant: 'destructive' });
    }
  });

  const getMediaInfo = (content: string | null) => {
    if (!content) return { type: 'text', url: null };

    const structured = parseMedia(content);
    if (structured.media.length > 0) return { type: structured.media[0].type, url: structured.media[0].url };

    // Check for video
    const videoRegex = /(https?:\/\/[^\s]+\.(mp4|webm|ogg))/gi;
    const videoMatch = content.match(videoRegex);
    if (videoMatch) return { type: 'video', url: videoMatch[0] };

    // Check for base64 image
    const base64Regex = /!\[.*?\]\((data:image\/[^;]+;base64,[^)]+)\)/;
    const base64Match = content.match(base64Regex);
    if (base64Match) return { type: 'image', url: base64Match[1] };

    // Check for image URL (including relative paths)
    const imgRegex = /!\[.*?\]\(((?:https?:\/\/[^)]+|\/[^)]+\.(?:jpg|jpeg|png|gif|webp|svg)))\)/i;
    const imgMatch = content.match(imgRegex);
    if (imgMatch) return { type: 'image', url: imgMatch[1] };

    // Check if starts with data:image
    if (content.startsWith('data:image')) return { type: 'image', url: content };

    return { type: 'text', url: null };
  };

  const categorizePost = (post: Post) => {
    const media = getMediaInfo(post.content);
    const category = post.category?.toLowerCase() || '';

    if (media.type === 'image') return 'image';
    if (media.type === 'video') return 'video';
    if (category.includes('news') || category.includes('article')) return 'news';
    if (category.includes('resource') || category.includes('tutorial') || category.includes('guide')) return 'resources';

    return 'text';
  };

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'all') return posts;
    return posts.filter(post => categorizePost(post) === selectedCategory);
  }, [posts, selectedCategory]);

  const parseMedia = (content: string | null) => {
    if (!content) return { text: "", media: [], attachments: [] };

    try {
      const parsed = JSON.parse(content) as { blocks?: Array<{ type?: string; content?: string; imageUrl?: string; videoUrl?: string; documentUrl?: string; documentName?: string }> };
      if (Array.isArray(parsed.blocks)) {
        const media: Array<{ type: "image" | "video"; url: string }> = [];
        const attachments: Array<{ name: string; url: string; type: string }> = [];
        const text: string[] = [];
        for (const block of parsed.blocks) {
          if (block.content) text.push(block.content);
          if (block.type === "image" && block.imageUrl) media.push({ type: "image", url: block.imageUrl });
          if (block.type === "video" && block.videoUrl) media.push({ type: "video", url: block.videoUrl });
          if (block.type === "document" && block.documentUrl) attachments.push({ name: block.documentName || "Attachment", url: block.documentUrl, type: block.documentName?.split(".").pop()?.toUpperCase() || "FILE" });
        }
        return { text: text.join("\n\n"), media, attachments };
      }
    } catch {
      // Older posts use plain text and Markdown media links.
    }

    const media: Array<{ type: "image" | "video"; url: string }> = [];
    const attachments: Array<{ name: string; url: string; type: string }> = [];
    let text = content;

    // Extract base64 images
    const base64Regex = /!\[.*?\]\((data:image\/[^;]+;base64,[^)]+)\)/g;
    const base64Matches = content.matchAll(base64Regex);
    for (const match of base64Matches) {
      media.push({ type: "image", url: match[1] });
      text = text.replace(match[0], "");
    }

    // Extract image URLs (including relative paths)
    const imgRegex = /!\[.*?\]\(((?:https?:\/\/[^)]+|\/[^)]+\.(?:jpg|jpeg|png|gif|webp|svg)))\)/gi;
    const imgMatches = content.matchAll(imgRegex);
    for (const match of imgMatches) {
      media.push({ type: "image", url: match[1] });
      text = text.replace(match[0], "");
    }

    // Extract video URLs
    const videoRegex = /(https?:\/\/[^\s]+\.(mp4|webm|ogg))/gi;
    const videoMatches = content.matchAll(videoRegex);
    for (const match of videoMatches) {
      media.push({ type: "video", url: match[0] });
      text = text.replace(match[0], "");
    }

    // Extract file attachments
    const attachmentRegex = /\[Attachment: (.*?)\]\((.*?)\)/g;
    const attachmentMatches = content.matchAll(attachmentRegex);
    for (const match of attachmentMatches) {
      const name = match[1];
      const url = match[2];
      const ext = name.split('.').pop()?.toUpperCase() || 'FILE';
      attachments.push({ name, url, type: ext });
      text = text.replace(match[0], "");
    }

    return { text: text.trim(), media, attachments };
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setEditForm({
      title: post.title,
      content: post.content || "",
      category: post.category || "",
      tags: post.tags || [],
    });
  };

  const handleSaveEdit = () => {
    if (!editingPost) return;
    updatePostMutation.mutate({
      id: editingPost.id,
      ...editForm,
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">My Contributions</h1>
          <div className="flex gap-2">
            <Link to="/share-resource">
              <Button variant="outline"><PackagePlus className="h-4 w-4 mr-2" />Share Resource</Button>
            </Link>
            <Link to="/create-post">
              <Button>Create Post</Button>
            </Link>
          </div>
        </div>

        <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="posts">Posts</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          <TabsContent value="posts">
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
              <TabsList className="grid w-full grid-cols-5 mb-6">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="image">
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Images
                </TabsTrigger>
                <TabsTrigger value="video">
                  <Video className="h-4 w-4 mr-2" />
                  Videos
                </TabsTrigger>
                <TabsTrigger value="resources">
                  <FileText className="h-4 w-4 mr-2" />
                  Resources
                </TabsTrigger>
                <TabsTrigger value="news">
                  <Newspaper className="h-4 w-4 mr-2" />
                  News
                </TabsTrigger>
              </TabsList>

              <TabsContent value={selectedCategory} className="mt-0">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <h3 className="text-lg font-semibold">No posts yet</h3>
                <p>Start creating posts to see them here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {filteredPosts.map((post) => {
                  const media = getMediaInfo(post.content);
                  return (
                    <div
                      key={post.id}
                      className="relative group cursor-pointer aspect-square overflow-hidden bg-muted"
                      onClick={() => setSelectedPost(post)}
                    >
                      {(post as any).moderation_status && (post as any).moderation_status !== "approved" && (
                        <Badge variant={(post as any).moderation_status === "rejected" ? "destructive" : "secondary"} className="absolute left-2 top-2 z-10 capitalize">
                          {(post as any).moderation_status.replace(/_/g, " ")}
                        </Badge>
                      )}
                      {media.url ? (
                        media.type === 'image' ? (
                          <img
                            src={media.url}
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform group-hover:scale-110"
                          />
                        ) : (
                          <div className="relative w-full h-full">
                            <video
                              src={media.url}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <Video className="h-12 w-12 text-white" />
                            </div>
                          </div>
                        )
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 p-4">
                          <p className="text-sm font-medium text-center line-clamp-4">
                            {post.title}
                          </p>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />

                      <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(post);
                          }}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Are you sure you want to delete this post?')) {
                              deletePostMutation.mutate(post.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="resources">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">My Shared Resources</h2>
              <Link to="/share-resource"><Button size="sm"><PackagePlus className="h-4 w-4 mr-2" />Share New</Button></Link>
            </div>
            {isLoadingResources ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : myResources.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <h3 className="text-lg font-semibold">No resources shared yet</h3>
                <p>Share educational resources to help others learn.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myResources.map(resource => (
                  <Card key={resource.id} className="relative group">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-sm line-clamp-2 cursor-pointer" onClick={() => navigate(`/resources/${resource.id}`)}>{resource.title}</CardTitle>
                        <Badge variant={resource.status === 'approved' ? 'default' : resource.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize text-[10px] ml-2 flex-shrink-0">
                          {resource.status.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{resource.description}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <Badge variant="outline" className="capitalize text-[10px]">{resource.resource_type}</Badge>
                        {resource.avg_rating && (
                          <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />{Number(resource.avg_rating).toFixed(1)}</span>
                        )}
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{resource.view_count}</span>
                      </div>
                      {resource.moderation_note && resource.status !== 'approved' && (
                        <p className="text-xs text-destructive mt-2">{resource.moderation_note}</p>
                      )}
                      <div className="flex gap-2 mt-3">
                        <Button variant="outline" size="sm" onClick={() => navigate(`/resources/${resource.id}`)}>View</Button>
                        <Button variant="destructive" size="sm" onClick={() => { if (confirm('Delete this resource?')) deleteResource.mutate(resource.id); }}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* View Post Dialog */}
        <Dialog open={!!selectedPost} onOpenChange={(open) => !open && setSelectedPost(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            {selectedPost && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">{selectedPost.title}</h2>
                {(selectedPost as any).moderation_status && (selectedPost as any).moderation_status !== "approved" && (
                  <div className="rounded-md bg-muted p-3 text-sm">
                    <p className="font-medium capitalize">Status: {(selectedPost as any).moderation_status.replace(/_/g, " ")}</p>
                    {(selectedPost as any).moderation_reason && <p className="mt-1 text-muted-foreground">{(selectedPost as any).moderation_reason}</p>}
                  </div>
                )}

                {(() => {
                  const { media, text, attachments } = parseMedia(selectedPost.content);
                  return (
                    <>
                      {media.length > 0 && (
                        <div className="space-y-4">
                          {media.map((item, idx) => (
                            <div key={idx} className="rounded-lg overflow-hidden bg-black">
                              {item.type === 'image' ? (
                                <img
                                  src={item.url}
                                  alt={`Media ${idx + 1}`}
                                  className="w-full h-auto object-contain"
                                />
                              ) : (
                                <video
                                  src={item.url}
                                  controls
                                  className="w-full h-auto"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {attachments.length > 0 && (
                        <div className="space-y-2">
                          {attachments.map((file, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-3 p-3 rounded-md bg-muted/50 border hover:bg-muted transition-colors cursor-pointer group"
                              onClick={() => window.open(file.url, '_blank')}
                            >
                              <div className="h-10 w-10 rounded bg-background flex items-center justify-center shadow-sm border">
                                <FileText className="h-5 w-5 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                                  {file.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {file.type} • Click to view
                                </p>
                              </div>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      {text && (
                        <div className="prose max-w-none">
                          <p className="whitespace-pre-wrap">{text}</p>
                        </div>
                      )}

                      {selectedPost.tags && selectedPost.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedPost.tags.map((tag, idx) => (
                            <span key={idx} className="text-sm text-primary">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Post Dialog */}
        <Dialog open={!!editingPost} onOpenChange={(open) => !open && setEditingPost(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Post</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Title</label>
                <Input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="Post title"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Input
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  placeholder="e.g., Tutorial, News, Resource"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Content</label>
                <Textarea
                  value={editForm.content}
                  onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                  placeholder="Post content"
                  rows={10}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Tags (comma separated)</label>
                <Input
                  value={editForm.tags.join(', ')}
                  onChange={(e) => setEditForm({ ...editForm, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                  placeholder="e.g., javascript, react, tutorial"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingPost(null)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEdit} disabled={updatePostMutation.isPending}>
                  {updatePostMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default MyPosts;
