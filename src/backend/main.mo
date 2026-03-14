import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  public type VideoId = Text;
  public type UserId = Principal;
  public type CommentId = Text;

  public type VideoMetadata = {
    id : VideoId;
    title : Text;
    description : Text;
    uploader : UserId;
    blob : Storage.ExternalBlob;
    views : Nat;
    likes : Nat;
    timestamp : Time.Time;
  };

  // Stored type — same shape as original to preserve upgrade compatibility
  public type UserProfile = {
    username : Text;
    displayName : Text;
  };

  // Enriched type returned to the frontend
  public type UserProfileFull = {
    username : Text;
    displayName : Text;
    isVerified : Bool;
    followerCount : Nat;
  };

  public type Comment = {
    id : CommentId;
    videoId : VideoId;
    author : UserId;
    text : Text;
    timestamp : Time.Time;
  };

  public type CreatorAnalytics = {
    totalViews : Nat;
    totalLikes : Nat;
    totalComments : Nat;
    videoCount : Nat;
  };

  // Persistent storage
  let videos = Map.empty<VideoId, VideoMetadata>();
  let userProfiles = Map.empty<UserId, UserProfile>();
  let videoLikes = Map.empty<VideoId, Set.Set<UserId>>();
  let comments = Map.empty<CommentId, Comment>();
  let userFollowers = Map.empty<UserId, Set.Set<UserId>>();
  let userVerified = Map.empty<UserId, Bool>();
  var nextVideoId = 0;
  var nextCommentId = 0;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  func generateVideoId() : VideoId {
    let id = nextVideoId;
    nextVideoId += 1;
    id.toText();
  };

  func generateCommentId() : CommentId {
    let id = nextCommentId;
    nextCommentId += 1;
    id.toText();
  };

  func getFollowerCount(userId : UserId) : Nat {
    switch (userFollowers.get(userId)) {
      case (null) { 0 };
      case (?s) { s.size() };
    };
  };

  func isVerified(userId : UserId) : Bool {
    switch (userVerified.get(userId)) {
      case (null) { false };
      case (?v) { v };
    };
  };

  func enrichProfile(userId : UserId, profile : UserProfile) : UserProfileFull {
    {
      username = profile.username;
      displayName = profile.displayName;
      isVerified = isVerified(userId);
      followerCount = getFollowerCount(userId);
    };
  };

  public shared ({ caller }) func uploadVideo(title : Text, description : Text, blob : Storage.ExternalBlob) : async VideoMetadata {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let videoId = generateVideoId();
    let video : VideoMetadata = {
      id = videoId;
      title;
      description;
      uploader = caller;
      blob;
      views = 0;
      likes = 0;
      timestamp = Time.now();
    };
    videos.add(videoId, video);
    video;
  };

  public shared ({ caller }) func getVideo(videoId : VideoId) : async VideoMetadata {
    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("Video not found") };
      case (?video) {
        let updatedVideo : VideoMetadata = {
          id = video.id;
          title = video.title;
          description = video.description;
          uploader = video.uploader;
          blob = video.blob;
          views = video.views + 1;
          likes = video.likes;
          timestamp = video.timestamp;
        };
        videos.add(videoId, updatedVideo);
        updatedVideo;
      };
    };
  };

  public shared ({ caller }) func likeVideo(videoId : VideoId) : async VideoMetadata {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("Video not found") };
      case (?video) {
        let currentLikers = switch (videoLikes.get(videoId)) {
          case (null) { Set.empty<UserId>() };
          case (?likers) { likers };
        };
        if (currentLikers.contains(caller)) {
          Runtime.trap("Already liked");
        };
        currentLikers.add(caller);
        videoLikes.add(videoId, currentLikers);
        let updatedVideo : VideoMetadata = {
          id = video.id;
          title = video.title;
          description = video.description;
          uploader = video.uploader;
          blob = video.blob;
          views = video.views;
          likes = currentLikers.size();
          timestamp = video.timestamp;
        };
        videos.add(videoId, updatedVideo);
        updatedVideo;
      };
    };
  };

  public query func getUserVideos(userId : UserId) : async [VideoMetadata] {
    videos.values().toArray().filter(func(v) { v.uploader == userId });
  };

  public query func searchVideos(searchTerm : Text) : async [VideoMetadata] {
    videos.values().toArray().filter(func(v) { v.title.contains(#text searchTerm) });
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfileFull {
    switch (userProfiles.get(caller)) {
      case (null) { null };
      case (?p) { ?enrichProfile(caller, p) };
    };
  };

  public query func getUserProfile(userId : UserId) : async ?UserProfileFull {
    switch (userProfiles.get(userId)) {
      case (null) { null };
      case (?p) { ?enrichProfile(userId, p) };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    userProfiles.add(caller, profile);
  };

  public query func getAllVideos() : async [VideoMetadata] {
    videos.values().toArray();
  };

  public shared ({ caller }) func addComment(videoId : VideoId, text : Text) : async Comment {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("Video not found") };
      case (?_) {
        let commentId = generateCommentId();
        let comment : Comment = {
          id = commentId;
          videoId;
          author = caller;
          text;
          timestamp = Time.now();
        };
        comments.add(commentId, comment);
        comment;
      };
    };
  };

  public query func getComments(videoId : VideoId) : async [Comment] {
    comments.values().toArray().filter(func(c) { c.videoId == videoId });
  };

  public shared ({ caller }) func followUser(target : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    if (caller == target) { Runtime.trap("Cannot follow yourself") };
    let followers = switch (userFollowers.get(target)) {
      case (null) { Set.empty<UserId>() };
      case (?s) { s };
    };
    followers.add(caller);
    userFollowers.add(target, followers);
  };

  public shared ({ caller }) func unfollowUser(target : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (userFollowers.get(target)) {
      case (null) {};
      case (?followers) {
        followers.remove(caller);
        userFollowers.add(target, followers);
      };
    };
  };

  public query ({ caller }) func isFollowing(target : UserId) : async Bool {
    switch (userFollowers.get(target)) {
      case (null) { false };
      case (?followers) { followers.contains(caller) };
    };
  };

  public shared ({ caller }) func applyForVerification() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    if (getFollowerCount(caller) >= 150) {
      userVerified.add(caller, true);
      true;
    } else {
      false;
    };
  };

  public query func getFeaturedCreators() : async [UserProfileFull] {
    userProfiles.entries().toArray()
      .filter(func((uid, _p)) {
        let fc = getFollowerCount(uid);
        fc >= 50 and fc <= 100000;
      })
      .map(func((uid, p)) { enrichProfile(uid, p) });
  };

  public query ({ caller }) func getCreatorAnalytics() : async CreatorAnalytics {
    let myVideos = videos.values().toArray().filter(func(v) { v.uploader == caller });
    var totalViews : Nat = 0;
    var totalLikes : Nat = 0;
    var totalComments : Nat = 0;
    for (v in myVideos.vals()) {
      totalViews += v.views;
      totalLikes += v.likes;
      let videoComments = comments.values().toArray().filter(func(c) { c.videoId == v.id });
      totalComments += videoComments.size();
    };
    {
      totalViews;
      totalLikes;
      totalComments;
      videoCount = myVideos.size();
    };
  };
};
