import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type UserId = Principal;
export type Time = bigint;
export type VideoId = string;
export interface VideoMetadata {
    id: VideoId;
    title: string;
    views: bigint;
    blob: ExternalBlob;
    description: string;
    likes: bigint;
    timestamp: Time;
    uploader: UserId;
}
export interface UserProfile {
    username: string;
    displayName: string;
}
export interface UserProfileFull {
    username: string;
    displayName: string;
    isVerified: boolean;
    followerCount: bigint;
}
export interface Comment {
    id: string;
    videoId: VideoId;
    author: UserId;
    text: string;
    timestamp: Time;
}
export interface CreatorAnalytics {
    totalViews: bigint;
    totalLikes: bigint;
    totalComments: bigint;
    videoCount: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllVideos(): Promise<Array<VideoMetadata>>;
    getCallerUserProfile(): Promise<UserProfileFull | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(userId: UserId): Promise<UserProfileFull | null>;
    getUserVideos(userId: UserId): Promise<Array<VideoMetadata>>;
    getVideo(videoId: VideoId): Promise<VideoMetadata>;
    isCallerAdmin(): Promise<boolean>;
    likeVideo(videoId: VideoId): Promise<VideoMetadata>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchVideos(searchTerm: string): Promise<Array<VideoMetadata>>;
    uploadVideo(title: string, description: string, blob: ExternalBlob): Promise<VideoMetadata>;
    addComment(videoId: VideoId, text: string): Promise<Comment>;
    getComments(videoId: VideoId): Promise<Array<Comment>>;
    followUser(target: UserId): Promise<void>;
    unfollowUser(target: UserId): Promise<void>;
    isFollowing(target: UserId): Promise<boolean>;
    applyForVerification(): Promise<boolean>;
    getFeaturedCreators(): Promise<Array<UserProfileFull>>;
    getCreatorAnalytics(): Promise<CreatorAnalytics>;
}
