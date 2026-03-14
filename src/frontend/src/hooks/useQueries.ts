import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CreatorAnalytics,
  UserProfile,
  UserProfileFull,
  VideoMetadata,
} from "../backend.d";
import { useActor } from "./useActor";

// The actor is typed against the generated backend.ts, but the deployed canister
// has additional methods defined in backend.d.ts. We cast to any for those calls.
type ExtendedActor = {
  getAllVideos(): Promise<VideoMetadata[]>;
  getVideo(id: string): Promise<VideoMetadata>;
  getUserVideos(userId: unknown): Promise<VideoMetadata[]>;
  searchVideos(term: string): Promise<VideoMetadata[]>;
  getCallerUserProfile(): Promise<UserProfileFull | null>;
  getUserProfile(userId: unknown): Promise<UserProfileFull | null>;
  likeVideo(id: string): Promise<VideoMetadata>;
  saveCallerUserProfile(profile: UserProfile): Promise<void>;
  uploadVideo(
    title: string,
    description: string,
    blob: unknown,
  ): Promise<VideoMetadata>;
  followUser(target: unknown): Promise<void>;
  unfollowUser(target: unknown): Promise<void>;
  isFollowing(target: unknown): Promise<boolean>;
  applyForVerification(): Promise<boolean>;
  getFeaturedCreators(): Promise<UserProfileFull[]>;
  getCreatorAnalytics(): Promise<CreatorAnalytics>;
  assignCallerUserRole(user: unknown, role: unknown): Promise<void>;
  _initializeAccessControlWithSecret(token: string): Promise<void>;
};

export function useAllVideos() {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<VideoMetadata[]>({
    queryKey: ["videos"],
    queryFn: async (): Promise<VideoMetadata[]> => {
      if (!ext) return [];
      return ext.getAllVideos();
    },
    enabled: !!ext && !isFetching,
  });
}

export function useVideo(videoId: string) {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<VideoMetadata>({
    queryKey: ["video", videoId],
    queryFn: async (): Promise<VideoMetadata> => {
      if (!ext) throw new Error("No actor");
      return ext.getVideo(videoId);
    },
    enabled: !!ext && !isFetching && !!videoId,
  });
}

export function useUserVideos(userId: string) {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<VideoMetadata[]>({
    queryKey: ["userVideos", userId],
    queryFn: async (): Promise<VideoMetadata[]> => {
      if (!ext) return [];
      const { Principal } = await import("@icp-sdk/core/principal");
      return ext.getUserVideos(Principal.fromText(userId));
    },
    enabled: !!ext && !isFetching && !!userId,
  });
}

export function useSearchVideos(searchTerm: string) {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<VideoMetadata[]>({
    queryKey: ["searchVideos", searchTerm],
    queryFn: async (): Promise<VideoMetadata[]> => {
      if (!ext) return [];
      if (!searchTerm.trim()) return [];
      return ext.searchVideos(searchTerm);
    },
    enabled: !!ext && !isFetching && !!searchTerm.trim(),
  });
}

export function useCallerUserProfile() {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<UserProfileFull | null, Error, UserProfileFull | null>({
    queryKey: ["callerProfile"],
    queryFn: async (): Promise<UserProfileFull | null> => {
      if (!ext) return null;
      const result = await ext.getCallerUserProfile();
      return result ?? null;
    },
    enabled: !!ext && !isFetching,
  });
}

export function useUserProfile(userId: string) {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<UserProfileFull | null, Error, UserProfileFull | null>({
    queryKey: ["userProfile", userId],
    queryFn: async (): Promise<UserProfileFull | null> => {
      if (!ext) return null;
      const { Principal } = await import("@icp-sdk/core/principal");
      const result = await ext.getUserProfile(Principal.fromText(userId));
      return result ?? null;
    },
    enabled: !!ext && !isFetching && !!userId,
  });
}

export function useLikeVideo() {
  const { actor } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (videoId: string) => {
      if (!ext) throw new Error("Not authenticated");
      return ext.likeVideo(videoId);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["video", updated.id], updated);
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!ext) throw new Error("Not authenticated");
      return ext.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useUploadVideo() {
  const { actor } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      file,
      onProgress,
    }: {
      title: string;
      description: string;
      file: File;
      onProgress: (pct: number) => void;
    }) => {
      if (!ext) throw new Error("Not authenticated");
      const { ExternalBlob } = await import("../backend");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress(onProgress);
      return ext.uploadVideo(title, description, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
      queryClient.invalidateQueries({ queryKey: ["userVideos"] });
    },
  });
}

// ─── Follow / Unfollow ────────────────────────────────────────────────────────

export function useIsFollowing(targetId: string) {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<boolean>({
    queryKey: ["isFollowing", targetId],
    queryFn: async (): Promise<boolean> => {
      if (!ext) return false;
      const { Principal } = await import("@icp-sdk/core/principal");
      return ext.isFollowing(Principal.fromText(targetId));
    },
    enabled: !!ext && !isFetching && !!targetId,
  });
}

export function useFollowUser() {
  const { actor } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (targetId: string) => {
      if (!ext) throw new Error("Not authenticated");
      const { Principal } = await import("@icp-sdk/core/principal");
      return ext.followUser(Principal.fromText(targetId));
    },
    onSuccess: (_data, targetId) => {
      queryClient.invalidateQueries({ queryKey: ["isFollowing", targetId] });
      queryClient.invalidateQueries({ queryKey: ["userProfile", targetId] });
    },
  });
}

export function useUnfollowUser() {
  const { actor } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (targetId: string) => {
      if (!ext) throw new Error("Not authenticated");
      const { Principal } = await import("@icp-sdk/core/principal");
      return ext.unfollowUser(Principal.fromText(targetId));
    },
    onSuccess: (_data, targetId) => {
      queryClient.invalidateQueries({ queryKey: ["isFollowing", targetId] });
      queryClient.invalidateQueries({ queryKey: ["userProfile", targetId] });
    },
  });
}

// ─── Creator Analytics ────────────────────────────────────────────────────────

export function useCreatorAnalytics() {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<CreatorAnalytics>({
    queryKey: ["creatorAnalytics"],
    queryFn: async (): Promise<CreatorAnalytics> => {
      if (!ext) throw new Error("No actor");
      return ext.getCreatorAnalytics();
    },
    enabled: !!ext && !isFetching,
  });
}

// ─── Featured Creators ────────────────────────────────────────────────────────

export function useFeaturedCreators() {
  const { actor, isFetching } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  return useQuery<UserProfileFull[]>({
    queryKey: ["featuredCreators"],
    queryFn: async (): Promise<UserProfileFull[]> => {
      if (!ext) return [];
      return ext.getFeaturedCreators();
    },
    enabled: !!ext && !isFetching,
  });
}

// ─── Apply For Verification ──────────────────────────────────────────────────

export function useApplyForVerification() {
  const { actor } = useActor();
  const ext = actor as unknown as ExtendedActor | null;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<boolean> => {
      if (!ext) throw new Error("Not authenticated");
      return ext.applyForVerification();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

// ─── Comments (client-side, localStorage) ────────────────────────────────────

export interface Comment {
  id: string;
  videoId: string;
  author: string;
  text: string;
  timestamp: number;
}

function loadComments(videoId: string): Comment[] {
  try {
    const raw = localStorage.getItem(`buzicast_comments_${videoId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveComments(videoId: string, comments: Comment[]): void {
  localStorage.setItem(
    `buzicast_comments_${videoId}`,
    JSON.stringify(comments),
  );
}

export function useComments(videoId: string) {
  return useQuery<Comment[]>({
    queryKey: ["comments", videoId],
    queryFn: (): Comment[] => loadComments(videoId),
    enabled: !!videoId,
    staleTime: 0,
  });
}

export function useAddComment(videoId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ text, author }: { text: string; author: string }) => {
      const existing = loadComments(videoId);
      const newComment: Comment = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
        videoId,
        author,
        text: text.trim(),
        timestamp: Date.now(),
      };
      saveComments(videoId, [...existing, newComment]);
      return newComment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
    },
  });
}
