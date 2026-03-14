import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearch } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  Flame,
  Play,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { UserProfileFull, VideoMetadata } from "../backend.d";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { VideoCard } from "../components/VideoCard";
import {
  useAllVideos,
  useFeaturedCreators,
  useSearchVideos,
  useUserProfile,
} from "../hooks/useQueries";

const SKELETON_KEYS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6", "sk7", "sk8"];

const CATEGORIES = [
  { icon: Flame, label: "All" },
  { icon: TrendingUp, label: "Gaming" },
  { icon: Star, label: "Music" },
  { icon: Zap, label: "Tech" },
  { icon: Users, label: "Sports" },
  { icon: Sparkles, label: "Art" },
  { icon: Clock, label: "New" },
];

// Sample creators for visual richness (50-100k followers)
const SAMPLE_CREATORS: UserProfileFull[] = [
  {
    username: "NovaByte",
    displayName: "Nova Byte",
    isVerified: true,
    followerCount: 87400n,
  },
  {
    username: "ElectraGaming",
    displayName: "Electra Gaming",
    isVerified: true,
    followerCount: 64200n,
  },
  {
    username: "StellarTunes",
    displayName: "Stellar Tunes",
    isVerified: true,
    followerCount: 99800n,
  },
  {
    username: "PixelRush",
    displayName: "Pixel Rush",
    isVerified: false,
    followerCount: 52100n,
  },
  {
    username: "CosmicBuilds",
    displayName: "Cosmic Builds",
    isVerified: true,
    followerCount: 71500n,
  },
  {
    username: "NeonVibes",
    displayName: "Neon Vibes",
    isVerified: false,
    followerCount: 58300n,
  },
];

const AVATAR_GRADIENTS = [
  "from-primary/60 to-violet-600/60",
  "from-pink-500/60 to-primary/60",
  "from-violet-500/60 to-indigo-600/60",
  "from-amber-500/60 to-primary/40",
  "from-teal-500/60 to-violet-500/60",
  "from-indigo-500/60 to-pink-500/60",
];

function formatFollowers(n: bigint): string {
  const num = Number(n);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

// ─── Hero Section ─────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section className="relative overflow-hidden min-h-[500px] flex items-center">
      {/* Animated orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-[100px] animate-hero-pulse" />
      <div
        className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-violet-600/10 blur-[80px] animate-hero-pulse"
        style={{ animationDelay: "1.5s" }}
      />
      <div
        className="absolute top-0 right-0 w-64 h-64 rounded-full bg-indigo-500/8 blur-[60px] animate-hero-pulse"
        style={{ animationDelay: "3s" }}
      />

      {/* Grid lines decoration */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.72 0.18 195) 1px, transparent 1px), linear-gradient(90deg, oklch(0.72 0.18 195) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Floating accent shapes */}
      <div className="absolute top-8 right-16 w-3 h-3 rounded-full bg-primary/60 animate-hero-float" />
      <div
        className="absolute top-24 right-32 w-2 h-2 rounded-full bg-violet-400/50 animate-hero-float"
        style={{ animationDelay: "1s" }}
      />
      <div
        className="absolute bottom-16 left-24 w-2.5 h-2.5 rounded-full bg-primary/40 animate-hero-float"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute bottom-24 right-48 w-1.5 h-1.5 rounded-full bg-indigo-400/60 animate-hero-float"
        style={{ animationDelay: "0.5s" }}
      />

      <div className="relative z-10 px-4 md:px-8 py-16 max-w-screen-xl mx-auto w-full">
        <div className="max-w-3xl">
          {/* Live badge */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold mb-6 uppercase tracking-widest"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Live Now — New Videos Every Hour
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-5xl md:text-7xl font-black leading-none mb-4"
          >
            <span className="hero-glow-text text-foreground">Buzi</span>
            <span
              className="hero-glow-text animate-gradient-shift"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.72 0.18 195), oklch(0.65 0.2 280), oklch(0.72 0.18 195))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundSize: "200% auto",
              }}
            >
              Cast
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed"
          >
            Stream your world. Discover extraordinary creators. Join a community
            built for the next generation of video.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Button
              data-ocid="hero.explore_button"
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-2 shadow-lg"
              style={{ boxShadow: "0 0 24px oklch(0.72 0.18 195 / 0.35)" }}
              onClick={() =>
                document
                  .getElementById("trending")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <Play className="h-5 w-5" />
              Explore Videos
            </Button>
            <Button
              data-ocid="hero.upload_button"
              asChild
              size="lg"
              variant="outline"
              className="border-primary/40 text-primary hover:bg-primary/10 font-semibold gap-2"
            >
              <a href="#/upload">
                <Upload className="h-5 w-5" />
                Start Creating
              </a>
            </Button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex items-center gap-6 mt-10"
          >
            {[
              { label: "Creators", value: "12K+" },
              { label: "Videos", value: "84K+" },
              { label: "Views Daily", value: "2.4M" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-xl md:text-2xl font-bold text-primary">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Decorative play button / visual element */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
        >
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring"
              style={{ animationDelay: "0s" }}
            />
            <div
              className="absolute inset-0 rounded-full bg-primary/15 animate-pulse-ring"
              style={{ animationDelay: "1s" }}
            />
            <div className="relative w-28 h-28 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center backdrop-blur-sm">
              <Play className="h-12 w-12 text-primary ml-1" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Featured Creators ────────────────────────────────────────────────────────

function CreatorCard({
  creator,
  index,
}: { creator: UserProfileFull; index: number }) {
  const gradient = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
  const initials = creator.displayName.slice(0, 2).toUpperCase();
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className="creator-card-hover flex-shrink-0 w-44 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm p-4 text-center cursor-pointer hover:border-primary/40"
    >
      {/* Avatar */}
      <div
        className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} border-2 border-primary/20 flex items-center justify-center mx-auto mb-3`}
      >
        <span className="font-display text-xl font-bold text-white">
          {initials}
        </span>
      </div>
      {/* Name + badge */}
      <div className="flex items-center justify-center gap-1.5 mb-1">
        <p className="font-display font-bold text-sm truncate">
          {creator.displayName}
        </p>
        {creator.isVerified && <VerifiedBadge />}
      </div>
      <p className="text-xs text-muted-foreground mb-2">@{creator.username}</p>
      <div className="flex items-center justify-center gap-1 text-xs font-semibold text-primary">
        <Users className="h-3 w-3" />
        {formatFollowers(creator.followerCount)} followers
      </div>
    </motion.div>
  );
}

function FeaturedCreatorsSection() {
  const { data: realCreators } = useFeaturedCreators();
  const creators = [...SAMPLE_CREATORS, ...(realCreators || [])];

  return (
    <section className="py-10 px-4 md:px-6 border-b border-border/30">
      <div className="max-w-screen-xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1 h-6 rounded-full bg-primary inline-block" />
              <h2 className="font-display text-xl md:text-2xl font-bold">
                Featured Creators
              </h2>
            </div>
            <p className="text-sm text-muted-foreground ml-3">
              Top creators with 50K–100K followers
            </p>
          </div>
          <Button
            data-ocid="home.creators.view_all_button"
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary/80 gap-1 text-xs"
          >
            View All <ArrowRight className="h-3 w-3" />
          </Button>
        </motion.div>

        {/* Scrollable row */}
        <div
          data-ocid="home.creators.list"
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-none"
          style={{ scrollbarWidth: "none" }}
        >
          {creators.map((creator, i) => (
            <CreatorCard
              key={`${creator.username}-${i}`}
              creator={creator}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Ad Banners ──────────────────────────────────────────────────────────────

function PremiumAdBanner() {
  return (
    <motion.div
      data-ocid="home.ad_banner.1"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative overflow-hidden rounded-2xl border border-primary/25 mx-4 md:mx-6 my-2"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.13 0.025 195) 0%, oklch(0.12 0.02 260) 50%, oklch(0.13 0.02 280) 100%)",
      }}
    >
      {/* Shimmer streak */}
      <div
        className="absolute top-0 left-0 w-1/3 h-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.72 0.18 195 / 0.07), transparent)",
          animation: "shimmer-scan 4s ease-in-out infinite",
        }}
      />
      <div className="absolute right-0 top-0 h-full w-56 opacity-10">
        <div className="w-40 h-40 rounded-full bg-primary blur-3xl absolute -right-10 -top-10" />
      </div>

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 flex-shrink-0">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70 bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                Sponsored
              </span>
            </div>
            <p className="font-display font-bold text-lg text-foreground">
              Upgrade to BuziCast Premium
            </p>
            <p className="text-sm text-muted-foreground">
              Upload in 4K · No ads · Unlimited storage. Join 2M+ creators.
            </p>
          </div>
        </div>
        <Button
          size="default"
          className="flex-shrink-0 font-semibold gap-2"
          style={{ boxShadow: "0 0 16px oklch(0.72 0.18 195 / 0.3)" }}
          onClick={(e) => e.preventDefault()}
        >
          <Sparkles className="h-4 w-4" />
          Try Free 30 Days
        </Button>
      </div>
    </motion.div>
  );
}

function InlineGridAd() {
  return (
    <motion.div
      data-ocid="home.ad_banner.2"
      initial={{ opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="col-span-2 md:col-span-3 xl:col-span-4 overflow-hidden rounded-xl border border-border/60 bg-muted/20"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 px-6 py-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center border border-violet-500/30 flex-shrink-0">
            <TrendingUp className="h-4 w-4 text-violet-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border/60">
                Ad
              </span>
              <span className="font-display font-semibold text-sm text-foreground truncate">
                Grow your channel with Creator Studio
              </span>
            </div>
            <p className="text-xs text-muted-foreground truncate">
              Analytics · audience insights · verification all in one place.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="flex-shrink-0 text-xs border-violet-500/30 text-violet-400 hover:bg-violet-500/10"
          onClick={(e) => e.preventDefault()}
        >
          Explore Studio
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Video Grid ───────────────────────────────────────────────────────────────

function VideoGrid({
  videos,
  isLoading,
}: { videos: VideoMetadata[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div
        data-ocid="home.video_grid"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        {SKELETON_KEYS.map((key, i) => (
          <div
            key={key}
            data-ocid={`home.video.item.${i + 1}`}
            className="space-y-3"
          >
            <Skeleton className="aspect-video rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div
        data-ocid="home.empty_state"
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
          <TrendingUp className="h-8 w-8 text-primary" />
        </div>
        <h3 className="font-display text-xl font-semibold mb-2">
          No videos yet
        </h3>
        <p className="text-muted-foreground">
          Be the first to upload to BuziCast!
        </p>
      </div>
    );
  }

  const firstHalf = videos.slice(0, 8);
  const secondHalf = videos.slice(8);

  return (
    <div data-ocid="home.video_grid" className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {firstHalf.map((video, i) => (
          <VideoCardWithProfile key={video.id} video={video} index={i + 1} />
        ))}
        <InlineGridAd />
      </div>
      {secondHalf.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {secondHalf.map((video, i) => (
            <VideoCardWithProfile
              key={video.id}
              video={video}
              index={firstHalf.length + i + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function VideoCardWithProfile({
  video,
  index,
}: { video: VideoMetadata; index: number }) {
  const uploaderStr = video.uploader.toString();
  const { data: profile } = useUserProfile(uploaderStr);
  return (
    <VideoCard
      video={video}
      uploaderName={profile?.displayName || profile?.username}
      index={index}
    />
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function HomePage() {
  const searchParams = useSearch({ from: "/" });
  const initialQ = (searchParams as { q?: string }).q || "";
  const [localSearch, setLocalSearch] = useState(initialQ);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQ);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(localSearch), 400);
    return () => clearTimeout(timer);
  }, [localSearch]);

  const { data: allVideos, isLoading: allLoading } = useAllVideos();
  const { data: searchResults, isLoading: searchLoading } =
    useSearchVideos(debouncedSearch);

  const isSearching = !!debouncedSearch.trim();
  const videos = isSearching ? searchResults || [] : allVideos || [];
  const isLoading = isSearching ? searchLoading : allLoading;

  return (
    <main className="min-h-screen">
      {!isSearching && (
        <>
          <HeroSection />
          <FeaturedCreatorsSection />
          <PremiumAdBanner />
        </>
      )}

      {/* Trending / Search section */}
      <section id="trending" className="px-4 md:px-6 py-8">
        <div className="max-w-screen-xl mx-auto">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
          >
            <div>
              {isSearching ? (
                <>
                  <h2 className="font-display text-xl md:text-2xl font-bold">
                    Results for &ldquo;{debouncedSearch}&rdquo;
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {videos.length} video{videos.length !== 1 ? "s" : ""} found
                  </p>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="w-1 h-6 rounded-full bg-primary inline-block" />
                  <h2 className="font-display text-xl md:text-2xl font-bold">
                    Trending Now
                  </h2>
                </div>
              )}
            </div>

            {/* Search */}
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-ocid="home.search_input"
                type="search"
                placeholder="Search videos..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-10 bg-muted/50 border-border/50 focus:border-primary h-9"
              />
            </div>
          </motion.div>

          {/* Category filter pills */}
          {!isSearching && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="flex gap-2 mb-6 flex-wrap"
            >
              {CATEGORIES.map(({ icon: Icon, label }) => (
                <button
                  type="button"
                  key={label}
                  data-ocid={"home.category.tab"}
                  onClick={() => setActiveCategory(label)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    activeCategory === label
                      ? "bg-primary/20 text-primary border-primary/40 shadow-sm"
                      : "bg-muted/40 text-muted-foreground border-border/40 hover:bg-primary/10 hover:text-primary hover:border-primary/20"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <VideoGrid videos={videos} isLoading={isLoading} />
          </motion.div>
        </div>
      </section>
    </main>
  );
}
