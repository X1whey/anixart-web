export interface ApiEnvelope {
  code: number;
  error?: string;
}

export interface PagedList<T> extends ApiEnvelope {
  content: T[];
  total_count?: number;
  total_page_count?: number;
  current_page?: number;
}

export interface ProfileShort {
  id: number;
  login: string;
  avatar?: string | null;
  status?: string | null;
  ban_expires?: number;
  ban_reason?: string | null;
  privilege_level?: number;
  badge?: Badge | null;
  badge_id?: number | null;
  badge_name?: string | null;
  badge_type?: number | null;
  badge_url?: string | null;
  is_banned?: boolean;
  is_online?: boolean;
  is_verified?: boolean;
  is_sponsor?: boolean;
}

export interface Badge {
  id: number;
  type?: number;
  name?: string;
  description?: string | null;
  timestamp?: number;
  category?: string | null;
  award?: string | null;
  rarity?: string | null;
  image_url?: string | null;
  image_small_url?: string | null;
  image_medium_url?: string | null;
}

export interface VoiceType {
  id: number;
  name: string;
  icon?: string | null;
  workers?: string | null;
  is_sub?: boolean;
  channel_id?: number | null;
  episodes_count?: number;
  view_count?: number;
  pinned?: boolean;
  quality?: number;
}

export interface ReleaseCategory {
  id: number;
  name: string;
}

export interface RelatedGroup {
  id: number;
  name?: string;
  description?: string | null;
  image?: string | null;
  name_ru?: string | null;
  release_count?: number;
}

export interface Release {
  id: number;
  poster?: string | null;
  image: string;
  title_ru?: string | null;
  title_original?: string | null;
  title_alt?: string | null;
  name?: string | null;
  description?: string | null;
  note?: string | null;
  source?: string | null;
  year?: string | null;
  genres?: string | null;
  country?: string | null;
  director?: string | null;
  author?: string | null;
  translators?: string | null;
  studio?: string | null;
  age_rating?: string | null;
  category?: ReleaseCategory | null;
  related?: RelatedGroup | null;
  related_count?: number;
  related_releases?: Release[];
  recommended_releases?: Release[];
  rating?: number;
  grade?: number;
  status?: ReleaseCategory | null;
  status_id?: number | null;
  duration?: number;
  season?: number;
  broadcast?: number;
  episodes_released?: number;
  episodes_total?: number | null;
  release_date?: string | null;
  aired_on_date?: number | null;
  last_update_date?: number | null;
  episode_last_update?: number | null;
  screenshots?: string[];
  screenshot_images?: string[];
  comments_count?: number;
  favorites_count?: number;
  watching_count?: number;
  plan_count?: number;
  completed_count?: number;
  dropped_count?: number;
  hold_on_count?: number;
  vote_count?: number;
  vote_1_count?: number;
  vote_2_count?: number;
  vote_3_count?: number;
  vote_4_count?: number;
  vote_5_count?: number;
  collection_count?: number;
  is_adult?: boolean;
  is_favorite?: boolean;
  is_viewed?: boolean;
  is_deleted?: boolean;
  is_play_disabled?: boolean;
  is_view_blocked?: boolean;
  can_torlook_search?: boolean;
  profile_list_status?: number | null;
  your_vote?: number | null;
  last_view_episode?: number | null;
  last_view_timestamp?: number | null;
  comments?: Comment[];
}

export interface EpisodeSource {
  id: number;
  type?: VoiceType | null;
  name: string;
  episodes_count?: number;
  quality?: number;
  is_download_disabled?: boolean;
  download_speed_limit?: number;
}

export interface Episode {
  id?: number;
  releaseId: number;
  sourceId: number;
  position: number;
  name?: string | null;
  url?: string | null;
  iframe?: boolean;
  quality?: number;
  segments?: Record<string, unknown>;
  is_filler?: boolean;
  is_watched?: boolean;
  addedDate?: number;
  updated_at?: number;
  release?: Release;
  source?: EpisodeSource | null;
}

export interface CommentProfile extends ProfileShort {}

export interface Comment {
  id: number;
  profile: CommentProfile;
  message: string;
  timestamp: number;
  type?: number;
  vote?: number;
  vote_count?: number;
  likes_count?: number;
  reply_count?: number;
  parent_comment_id?: number | null;
  is_reply?: boolean;
  is_edited?: boolean;
  is_deleted?: boolean;
  is_spoiler?: boolean;
  can_like?: boolean;
  release?: Release;
  collection?: Collection;
  article?: Article;
}

export interface Collection {
  id: number;
  title?: string;
  description?: string | null;
  image?: string | null;
  creator?: ProfileShort;
  release_count?: number;
  favorites_count?: number;
  comment_count?: number;
  creation_date?: number;
  last_update_date?: number;
  is_favorite?: boolean;
  is_private?: boolean;
  is_deleted?: boolean;
  releases?: Release[];
  releases_preview?: Release[];
}

export interface Channel {
  id: number;
  title?: string;
  name?: string;
  description?: string | null;
  cover?: string | null;
  avatar?: string | null;
  is_subscribed?: boolean;
  subscribers_count?: number;
  articles_count?: number;
  is_notifications_enabled?: boolean;
  is_muted?: boolean;
  is_editor?: boolean;
  creation_date?: number;
  subscription_count?: number;
}

export interface Article {
  id: number;
  title?: string;
  text?: string;
  content?: string;
  image?: string | null;
  channel?: Channel;
  profile?: ProfileShort;
  is_pinned?: boolean;
  votes_count?: number;
  comments_count?: number;
  vote?: number;
  timestamp?: number;
  creation_date?: number;
  reposts_count?: number;
  hits_count?: number;
}

export interface FullProfile extends ProfileShort {
  register_date?: number;
  last_activity_time?: number;
  favorite_count?: number;
  friend_count?: number;
  subscription_count?: number;
  collection_count?: number;
  comment_count?: number;
  video_count?: number;
  watching_count?: number;
  plan_count?: number;
  completed_count?: number;
  dropped_count?: number;
  hold_on_count?: number;
  watched_episode_count?: number;
  watched_time?: number;
  rating_score?: number;
  roles?: unknown[];
  votes?: unknown[];
  history?: Release[];
  friends_preview?: ProfileShort[];
  collections_preview?: Collection[];
  comments_preview?: Comment[];
  badges_preview?: Badge[];
  badge_count?: number;
  vk_page?: string;
  tg_page?: string;
  inst_page?: string;
  tt_page?: string;
  discord_page?: string;
  friend_status?: number | null;
  is_counts_hidden?: boolean;
  is_stats_hidden?: boolean;
  is_private?: boolean;
  is_blocked?: boolean;
  is_me_blocked?: boolean;
  is_incognito?: boolean;
  is_friend_requests_disallowed?: boolean;
  is_vk_bound?: boolean;
  is_telegram_bound?: boolean;
  is_google_bound?: boolean;
  is_yandex_bound?: boolean;
  pinned_section_id?: number | null;
  theme_enabled?: boolean;
  theme_gradient_start_color?: string | null;
  theme_gradient_end_color?: string | null;
  theme_gradient_angle?: number | null;
  theme_background_url?: string | null;
  theme_background_mode?: number | null;
  theme_background_alpha?: number | null;
  theme_icon_color?: string | null;
  theme_icon_url?: string | null;
  theme_icon_size?: number | null;
  theme_icon_alpha?: number | null;
  theme_icon_density?: number | null;
  theme_animation_enabled?: boolean;
  theme_animation_speed?: number | null;
  preferred_genres?: unknown[];
  preferred_themes?: unknown[];
  preferred_audiences?: unknown[];
  deletion_requested_at?: number | null;
  deletion_delete_at?: number | null;
  is_deletion_requested?: boolean;
}

export interface NotificationItem {
  id: number;
  type?: number;
  timestamp?: number;
  action?: string | null;
  is_read?: boolean;
  release?: Release | null;
  profile?: ProfileShort | null;
  comment?: Comment | null;
  episode?: Episode | null;
  article?: Article | null;
  collection?: Collection | null;
}

export interface FriendRequest {
  id?: number;
  profile?: ProfileShort;
  timestamp?: number;
}

export interface Banner {
  id: number;
  title?: string;
  description?: string | null;
  image?: string | null;
  image_animation?: string | null;
  type?: number;
  action?: string | null;
  is_hidden?: boolean;
}

export interface Storyboard {
  url?: string;
  urls?: string[];
  interval?: number;
  items?: { url?: string; time?: number; start?: number }[];
  [k: string]: unknown;
}

export interface StreamingPlatform {
  id?: number;
  name?: string;
  url?: string;
  logo?: string | null;
  type?: number;
}

export interface ReportReason {
  id: number;
  name: string;
}

export interface AnixConfig {
  last_version_code?: number;
  whats_new?: string;
  download_links?: unknown;
  [k: string]: unknown;
}

export interface QrAuth {
  key: string;
  secret: string;
  pin: string;
  expires_in: number;
  poll_interval: number;
}

export interface ProfileToken {
  token: string;
  expire?: number;
  [k: string]: unknown;
}

export interface SignInResponse extends ApiEnvelope {
  profile?: FullProfile | null;
  profileToken?: ProfileToken | null;
}

export interface UrlsConfig {
  default?: { api_url?: string; should_use_mirror_urls?: boolean };
  ru?: { api_url?: string; should_use_mirror_urls?: boolean };
  ua?: { api_url?: string; should_use_mirror_urls?: boolean };
}
