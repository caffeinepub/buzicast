import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "@tanstack/react-router";
import { Calendar, User, Video } from "lucide-react";
import { motion } from "motion/react";
import { VideoCard } from "../components/VideoCard";
import { useUserProfile, useUserVideos } from "../hooks/useQueries";

export function ChannelPage() {
  const { userId } = useParams({ from: "/channel/$userId" });
  const { data: profile, isLoading: profileLoading } = useUserProfile(userId);
  const { data: videos, isLoading: videosLoading } = useUserVideos(userId);

  return (
    <main className="min-h-screen">
      {/* Channel header */}
      <div className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 w-64 h-40 bg-primary/5 rounded-full blur-3xl" />
        <div className="relative px-4 md:px-6 py-10">
          <div className="max-w-screen-xl mx-auto flex items-center gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-primary/40 to-primary/10 border-2 border-primary/30 flex items-center justify-center">
                {profileLoading ? (
                  <Skeleton className="w-full h-full rounded-full" />
                ) : (
                  <span className="font-display text-2xl font-bold text-primary">
                    {profile?.displayName?.slice(0, 2).toUpperCase() ||
                      userId.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              {profileLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-7 w-48" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ) : (
                <>
                  <h1 className="font-display text-2xl md:text-3xl font-bold truncate">
                    {profile?.displayName || `${userId.slice(0, 16)}...`}
                  </h1>
                  {profile?.username && (
                    <p className="text-muted-foreground text-sm mt-1">
                      @{profile.username}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Video className="h-4 w-4" />
                      {videos?.length || 0} videos
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      Creator
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Videos grid */}
      <div className="px-4 md:px-6 py-8">
        <div className="max-w-screen-xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold">Uploads</h2>
          </div>

          {videosLoading ? (
            <div
              data-ocid="channel.video_grid"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-video rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : !videos?.length ? (
            <div
              data-ocid="channel.empty_state"
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Video className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-1">
                No videos yet
              </h3>
              <p className="text-muted-foreground text-sm">
                This creator hasn't uploaded any videos.
              </p>
            </div>
          ) : (
            <motion.div
              data-ocid="channel.video_grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {videos.map((video, i) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  uploaderName={profile?.displayName || profile?.username}
                  index={i + 1}
                />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </main>
  );
}
