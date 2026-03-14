# BuziCast

## Current State
BuziCast is a YouTube-like video sharing platform with:
- Internet Identity authentication
- Video upload with drag-and-drop
- Home feed with searchable video grid, ad banners
- Watch page with video player, likes, comments, related videos
- Channel pages per user
- Profile setup modal (username/display name)
- Dark theme with electric teal accents

## Requested Changes (Diff)

### Add
- **Creator Studio** nav link in the top navigation bar (auth-gated)
- **Creator Studio page** with two tabs:
  - Analytics: shows total views, likes, and comments aggregated across all the user's videos
  - Qualification: shows follower count, requirement of 150 followers to apply for blue checkmark verification badge; apply button triggers verification if eligible
- **Verified badge** (blue checkmark) displayed next to username on channel pages, video cards, and comments when the user is verified
- **Follow system**: users can follow creators; follower count tracked per user
- **Featured Creators section** on the BuziCast home/trending page showing creators with 50–100,000 followers

### Modify
- Home page to include a Featured Creators section at the top or below ads
- User profile to include `followerCount`, `isVerified` fields
- Video cards and channel pages to show verified badge next to username

### Remove
- Nothing removed

## Implementation Plan
1. Add `followerCount`, `isVerified`, `followers` (list of principal) to user profile type in backend
2. Add `followUser` / `unfollowUser` / `getFollowerCount` backend methods
3. Add `applyForVerification` backend method — sets `isVerified = true` if follower count >= 150
4. Add `getFeaturedCreators` backend method — returns users with followerCount 50–100,000
5. Add `getCreatorAnalytics` backend method — returns total views/likes/comments for calling user's videos
6. Frontend: add Creator Studio link in navbar (requires auth)
7. Frontend: Creator Studio page with Analytics and Qualification tabs
8. Frontend: Follow button on channel pages
9. Frontend: Blue checkmark badge component shown next to verified usernames
10. Frontend: Featured Creators section on home page
