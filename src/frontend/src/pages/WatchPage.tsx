import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useParams } from "@tanstack/react-router";
import {
  Clock,
  Eye,
  MessageCircle,
  Send,
  Share2,
  ThumbsUp,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { VideoCard } from "../components/VideoCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddComment,
  useAllVideos,
  useComments,
  useLikeVideo,
  useUserProfile,
  useVideo,
} from "../hooks/useQueries";

function formatViews(views: bigint): string {
  const n = Number(views);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(ms));
}

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function truncatePrincipal(principal: string): string {
  if (principal.length <= 16) return principal;
  return `${principal.slice(0, 8)}...${principal.slice(-4)}`;
}

export function WatchPage() {
  const { videoId } = useParams({ from: "/watch/$videoId" });
  const { data: video, isLoading } = useVideo(videoId);
  const { data: allVideos } = useAllVideos();
  const { mutateAsync: likeVideo, isPending: liking } = useLikeVideo();
  const { identity } = useInternetIdentity();
  const uploaderStr = video?.uploader.toString() || "";
  const { data: uploaderProfile } = useUserProfile(uploaderStr);

  // Comments
  const { data: comments = [] } = useComments(videoId);
  const { mutateAsync: addComment, isPending: submitting } =
    useAddComment(videoId);
  const [commentText, setCommentText] = useState("");

  const handleLike = async () => {
    if (!identity) {
      toast.error("Sign in to like videos");
      return;
    }
    try {
      await likeVideo(videoId);
      toast.success("Liked!");
    } catch {
      toast.error("Failed to like video");
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    const principal = identity?.getPrincipal().toString() || "";
    try {
      await addComment({ text: commentText, author: principal });
      setCommentText("");
      toast.success("Comment posted!");
    } catch {
      toast.error("Failed to post comment");
    }
  };

  const relatedVideos = (allVideos || [])
    .filter((v) => v.id !== videoId)
    .slice(0, 8);

  if (isLoading) {
    return (
      <main className="min-h-screen px-4 md:px-6 py-6">
        <div className="max-w-screen-xl mx-auto flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-4">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
          </div>
          <div className="w-full lg:w-80 xl:w-96 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!video) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold mb-2">
            Video not found
          </h2>
          <p className="text-muted-foreground">
            This video may have been removed or doesn&apos;t exist.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 md:px-6 py-6">
      <div className="max-w-screen-xl mx-auto flex flex-col lg:flex-row gap-6">
        {/* Main video section */}
        <div className="flex-1 min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Video player */}
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
              {/* biome-ignore lint/a11y/useMediaCaption: captions not available for user-uploaded content */}
              <video
                data-ocid="watch.video_player"
                src={video.blob.getDirectURL()}
                controls
                autoPlay
                className="w-full h-full"
              />
            </div>

            {/* Title & meta */}
            <div className="mt-4">
              <h1 className="font-display text-xl md:text-2xl font-bold leading-tight">
                {video.title}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-4 w-4" />
                    {formatViews(video.views)} views
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {formatDate(video.timestamp)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    data-ocid="watch.like_button"
                    onClick={handleLike}
                    disabled={liking}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 border-border hover:border-primary hover:text-primary"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    {Number(video.likes).toLocaleString()}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border hover:border-primary hover:text-primary"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success("Link copied!");
                    }}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <Separator className="my-4" />

            {/* Uploader info */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-display font-semibold text-sm">
                  {uploaderProfile?.displayName ||
                    uploaderProfile?.username ||
                    `${uploaderStr.slice(0, 16)}...`}
                </p>
                {uploaderProfile?.username && (
                  <p className="text-xs text-muted-foreground">
                    @{uploaderProfile.username}
                  </p>
                )}
              </div>
            </div>

            <Separator className="my-4" />

            {/* Description */}
            <div
              data-ocid="watch.description"
              className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap"
            >
              {video.description || (
                <span className="italic">No description provided.</span>
              )}
            </div>

            <Separator className="my-6" />

            {/* ─── Comments Section ─── */}
            <section aria-label="Comments">
              <div className="flex items-center gap-2 mb-5">
                <MessageCircle className="h-5 w-5 text-primary" />
                <h2 className="font-display font-semibold text-lg">
                  {comments.length}{" "}
                  {comments.length === 1 ? "Comment" : "Comments"}
                </h2>
              </div>

              {/* Comment input */}
              {identity ? (
                <div className="flex gap-3 mb-6">
                  <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 flex-shrink-0 mt-0.5">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Textarea
                      data-ocid="watch.comment_input"
                      placeholder="Add a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      rows={2}
                      className="resize-none bg-muted/40 border-border/60 focus:border-primary text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                          handleComment();
                        }
                      }}
                    />
                    <div className="flex justify-end gap-2">
                      {commentText && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setCommentText("")}
                          className="text-xs"
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        data-ocid="watch.comment_submit_button"
                        size="sm"
                        onClick={handleComment}
                        disabled={!commentText.trim() || submitting}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <Send className="h-3 w-3" />
                        {submitting ? "Posting..." : "Comment"}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 mb-6 p-3 rounded-lg bg-muted/40 border border-border/50">
                  <MessageCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    <button
                      type="button"
                      className="text-primary hover:underline font-medium"
                      onClick={() => toast.info("Please sign in to comment")}
                    >
                      Sign in
                    </button>{" "}
                    to join the conversation
                  </p>
                </div>
              )}

              {/* Comments list */}
              <div data-ocid="watch.comments_list" className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {comments.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-8 text-muted-foreground text-sm"
                    >
                      No comments yet. Be the first to comment!
                    </motion.div>
                  ) : (
                    [...comments].reverse().map((comment, idx) => (
                      <motion.div
                        key={comment.id}
                        data-ocid={`watch.comment.item.${idx + 1}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, delay: idx * 0.03 }}
                        className="flex gap-3"
                      >
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border border-border/50 flex-shrink-0 mt-0.5">
                          <span className="text-xs font-semibold text-muted-foreground uppercase">
                            {comment.author.slice(0, 2)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-xs font-semibold text-foreground font-mono">
                              {truncatePrincipal(comment.author)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatRelativeTime(comment.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm text-foreground/90 leading-relaxed">
                            {comment.text}
                          </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </section>
          </motion.div>
        </div>

        {/* Sidebar: related videos */}
        <aside className="w-full lg:w-80 xl:w-96 flex-shrink-0">
          <h2 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">
            More Videos
          </h2>
          <div className="space-y-3">
            {relatedVideos.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No other videos yet.
              </p>
            ) : (
              relatedVideos.map((v, i) => (
                <VideoCard key={v.id} video={v} index={i + 1} />
              ))
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
