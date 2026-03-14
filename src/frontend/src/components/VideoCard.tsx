import { Link } from "@tanstack/react-router";
import { Eye, ThumbsUp } from "lucide-react";
import type { VideoMetadata } from "../backend.d";

function formatViews(views: bigint): string {
  const n = Number(views);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K views`;
  return `${n} views`;
}

function formatRelativeTime(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  const diff = Date.now() - ms;
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  if (months > 0) return `${months} month${months > 1 ? "s" : ""} ago`;
  if (weeks > 0) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  return "just now";
}

interface VideoCardProps {
  video: VideoMetadata;
  uploaderName?: string;
  index?: number;
}

export function VideoCard({ video, uploaderName, index = 1 }: VideoCardProps) {
  const uploaderStr = video.uploader.toString();

  return (
    <Link
      to="/watch/$videoId"
      params={{ videoId: video.id }}
      data-ocid={`home.video.item.${index}`}
      className="group block"
    >
      <div className="video-card-glow rounded-lg overflow-hidden bg-card border border-border/50">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted overflow-hidden">
          <video
            src={video.blob.getDirectURL()}
            className="w-full h-full object-cover"
            muted
            preload="metadata"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5 text-primary-foreground ml-0.5"
                aria-label="Play"
                role="img"
              >
                <title>Play</title>
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2 text-foreground group-hover:text-primary transition-colors">
            {video.title}
          </h3>
          <Link
            to="/channel/$userId"
            params={{ userId: uploaderStr }}
            className="mt-1 text-xs text-muted-foreground hover:text-primary transition-colors block truncate"
            onClick={(e) => e.stopPropagation()}
          >
            {uploaderName || `${uploaderStr.slice(0, 12)}...`}
          </Link>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {formatViews(video.views)}
            </span>
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3 w-3" />
              {Number(video.likes).toLocaleString()}
            </span>
            <span className="ml-auto">
              {formatRelativeTime(video.timestamp)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
