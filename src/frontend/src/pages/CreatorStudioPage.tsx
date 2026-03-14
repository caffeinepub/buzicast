import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart2,
  Check,
  Clapperboard,
  Eye,
  Heart,
  LogIn,
  MessageCircle,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useApplyForVerification,
  useCallerUserProfile,
  useCreatorAnalytics,
  useUserVideos,
} from "../hooks/useQueries";

const VERIFICATION_THRESHOLD = 150;

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-border/60 bg-card/80 backdrop-blur-sm p-5"
    >
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-muted-foreground text-sm mb-1">{label}</p>
      <p className="font-display text-3xl font-bold">{value}</p>
    </motion.div>
  );
}

function AnalyticsTab({ userId }: { userId: string }) {
  const { data: analytics, isLoading: analyticsLoading } =
    useCreatorAnalytics();
  const { data: videos, isLoading: videosLoading } = useUserVideos(userId);

  function fmt(n: bigint) {
    const num = Number(n);
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toLocaleString();
  }

  return (
    <div className="space-y-8">
      {/* Stats cards */}
      {analyticsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-border/60 bg-card/80 p-5 space-y-3"
            >
              <Skeleton className="w-10 h-10 rounded-lg" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      ) : analytics ? (
        <div
          data-ocid="studio.analytics.section"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            icon={Eye}
            label="Total Views"
            value={fmt(analytics.totalViews)}
            color="bg-primary/20 text-primary"
            delay={0.05}
          />
          <StatCard
            icon={Heart}
            label="Total Likes"
            value={fmt(analytics.totalLikes)}
            color="bg-pink-500/20 text-pink-400"
            delay={0.1}
          />
          <StatCard
            icon={MessageCircle}
            label="Comments"
            value={fmt(analytics.totalComments)}
            color="bg-violet-500/20 text-violet-400"
            delay={0.15}
          />
          <StatCard
            icon={Video}
            label="Videos"
            value={fmt(analytics.videoCount)}
            color="bg-amber-500/20 text-amber-400"
            delay={0.2}
          />
        </div>
      ) : null}

      {/* Video list */}
      <div>
        <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart2 className="h-5 w-5 text-primary" />
          Your Videos
        </h3>
        {videosLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card/50"
              >
                <Skeleton className="w-24 h-14 rounded-lg flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : !videos?.length ? (
          <div
            data-ocid="studio.videos.empty_state"
            className="text-center py-12 text-muted-foreground"
          >
            <Video className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No videos uploaded yet. Start creating!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {videos.map((video, i) => (
              <motion.div
                key={video.id}
                data-ocid={`studio.video.item.${i + 1}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card/50 hover:border-primary/30 transition-colors"
              >
                <div className="w-24 h-14 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                  <video
                    src={video.blob.getDirectURL()}
                    className="w-full h-full object-cover"
                    muted
                    preload="metadata"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{video.title}</p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {Number(video.views).toLocaleString()} views
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {Number(video.likes).toLocaleString()} likes
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QualificationTab() {
  const { data: profile, isLoading } = useCallerUserProfile();
  const { mutateAsync: applyForVerification, isPending } =
    useApplyForVerification();
  const [applied, setApplied] = useState(false);

  const followerCount = Number(profile?.followerCount ?? 0n);
  const isVerified = profile?.isVerified ?? false;
  const meetsRequirement = followerCount >= VERIFICATION_THRESHOLD;
  const progressPct = Math.min(
    (followerCount / VERIFICATION_THRESHOLD) * 100,
    100,
  );

  const handleApply = async () => {
    try {
      const success = await applyForVerification();
      if (success) {
        toast.success("Verified! Your blue checkmark is now active.");
        setApplied(true);
      } else {
        toast.error(
          "Verification failed. Please ensure you meet all requirements.",
        );
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
    );
  }

  return (
    <div
      data-ocid="studio.qualification.section"
      className="space-y-6 max-w-2xl"
    >
      {/* Status card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border/60 bg-card/80 p-6 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg">
              Verified Creator Badge
            </h3>
            <p className="text-sm text-muted-foreground">
              Stand out with a blue checkmark on your profile
            </p>
          </div>
        </div>

        {/* Follower count progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Follower Progress</span>
            <span className="font-semibold">
              {followerCount.toLocaleString()} /{" "}
              {VERIFICATION_THRESHOLD.toLocaleString()}
            </span>
          </div>
          <Progress
            data-ocid="studio.qualification.progress"
            value={progressPct}
            className="h-3"
          />
          <p className="text-xs text-muted-foreground">
            {meetsRequirement
              ? "✓ You meet the follower requirement!"
              : `${(VERIFICATION_THRESHOLD - followerCount).toLocaleString()} more followers needed`}
          </p>
        </div>
      </motion.div>

      {/* Verification status / apply */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-border/60 bg-card/80 p-6"
      >
        {isVerified || applied ? (
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Check className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display font-bold text-lg">
                  You're Verified!
                </p>
                <VerifiedBadge size="md" />
              </div>
              <p className="text-sm text-muted-foreground">
                Your blue checkmark is now showing on your profile.
              </p>
            </div>
          </div>
        ) : meetsRequirement ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">
                  You're eligible for verification!
                </p>
                <p className="text-sm text-muted-foreground">
                  Apply now to receive your verified badge.
                </p>
              </div>
            </div>
            <Button
              data-ocid="studio.qualification.apply_button"
              onClick={handleApply}
              disabled={isPending}
              className="bg-blue-600 hover:bg-blue-500 text-white"
            >
              {isPending ? "Applying..." : "Apply for Verified Badge"}
            </Button>
          </div>
        ) : (
          <div className="flex items-start gap-3 text-muted-foreground">
            <Users className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-foreground">
                Keep growing your audience
              </p>
              <p className="text-sm">
                You need{" "}
                {(VERIFICATION_THRESHOLD - followerCount).toLocaleString()} more
                followers to apply for verification. Share your content and
                engage with your community!
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Requirements list */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-border/60 bg-card/50 p-5"
      >
        <p className="text-sm font-semibold mb-3">Verification Requirements</p>
        <ul className="space-y-2">
          {[
            { label: "150+ followers", met: meetsRequirement },
            { label: "Active account with uploaded videos", met: true },
            { label: "Comply with BuziCast community guidelines", met: true },
          ].map((req) => (
            <li key={req.label} className="flex items-center gap-2 text-sm">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                  req.met
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {req.met ? <Check className="h-3 w-3" /> : "—"}
              </span>
              <span
                className={
                  req.met ? "text-foreground" : "text-muted-foreground"
                }
              >
                {req.label}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

export function CreatorStudioPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const principalStr = identity?.getPrincipal().toString() ?? "";

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          data-ocid="studio.signin_prompt"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-sm"
        >
          <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-6 border border-primary/30">
            <Clapperboard className="h-10 w-10 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold mb-2">
            Creator Studio
          </h1>
          <p className="text-muted-foreground mb-6">
            Sign in to access your analytics, track your growth, and apply for
            verification.
          </p>
          <Button
            data-ocid="studio.signin_button"
            onClick={login}
            disabled={loginStatus === "logging-in"}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 w-full"
          >
            <LogIn className="h-5 w-5 mr-2" />
            {loginStatus === "logging-in"
              ? "Signing in..."
              : "Sign In to Continue"}
          </Button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 md:px-6 py-8">
      <div className="max-w-screen-lg mx-auto">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
              <Clapperboard className="h-5 w-5 text-primary" />
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold">
              Creator Studio
            </h1>
          </div>
          <p className="text-muted-foreground text-sm ml-13">
            Manage your channel, track performance, and grow your audience
          </p>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="analytics">
          <TabsList data-ocid="studio.tabs" className="mb-6">
            <TabsTrigger
              data-ocid="studio.analytics.tab"
              value="analytics"
              className="flex items-center gap-2"
            >
              <BarChart2 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger
              data-ocid="studio.qualification.tab"
              value="qualification"
              className="flex items-center gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              Qualification
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <AnalyticsTab userId={principalStr} />
          </TabsContent>
          <TabsContent value="qualification">
            <QualificationTab />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
