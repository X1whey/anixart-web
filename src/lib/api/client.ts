"use client";
import { ENDPOINTS } from "./endpoints";

const STORAGE_KEY = "anix_token";
const BASE_KEY = "anix_base";
const DEFAULT_BASE = "https://api-s.anixsekai.com/";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}
export function setToken(t: string | null) {
  if (typeof window === "undefined") return;
  if (t) localStorage.setItem(STORAGE_KEY, t);
  else localStorage.removeItem(STORAGE_KEY);
}
export function getBase(): string {
  if (typeof window === "undefined") return DEFAULT_BASE;
  return localStorage.getItem(BASE_KEY) || DEFAULT_BASE;
}
export function setBase(b: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(BASE_KEY, b);
}

export const BASES = {
  default: "https://api-s.anixsekai.com/",
  ru: "https://api-s2.anixsekai.com/",
  ua: "https://api.anixsekai.com/",
};

function buildPath(template: string, params: Record<string, string | number> = {}): string {
  let p = template;
  for (const [k, v] of Object.entries(params)) {
    p = p.replace(new RegExp(`\\{${k}\\}`, "g"), encodeURIComponent(String(v)));
  }
  return p.replace(/^\//, "");
}

function toForm(obj: unknown): string {
  if (!obj || typeof obj !== "object") return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) sp.set(k, JSON.stringify(v));
    else if (typeof v === "object") sp.set(k, JSON.stringify(v));
    else sp.set(k, String(v));
  }
  return sp.toString();
}

export async function apiCall(
  name: string,
  params: Record<string, string | number> = {},
  body?: unknown,
  opts: { method?: string; base?: string } = {}
): Promise<any> {
  const ep = ENDPOINTS[name];
  if (!ep) throw new Error("Unknown endpoint: " + name);
  const [method0, path0] = ep;
  const method = opts.method || method0;
  const path = buildPath(path0, params);
  const headers: Record<string, string> = {};
  // token is sent as a query param directly to the API (CORS is open).
  const token = getToken();
  const base = opts.base || getBase();

  const doFetch = async (asForm: boolean) => {
    const init: RequestInit = { method, headers: { ...headers } };
    if (method !== "GET" && method !== "HEAD") {
      if (asForm) {
        init.headers = { ...init.headers, "content-type": "application/x-www-form-urlencoded" };
        init.body = toForm(body);
      } else {
        init.headers = { ...init.headers, "content-type": "application/json" };
        init.body = body === undefined ? undefined : JSON.stringify(body);
      }
    }
    const u = new URL(path, base);
    if (token && !u.searchParams.has("token")) u.searchParams.set("token", token);
    const url = u.toString();
    const res = await fetch(url, init);
    const text = await res.text();
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    return { status: res.status, data, text };
  };

  // JSON first
  let r = await doFetch(false);
  // Fallback to form if 400 with empty body
  if (method !== "GET" && method !== "HEAD" && r.status === 400 && (!r.text || r.text.trim() === "")) {
    r = await doFetch(true);
  }
  if (r.status >= 400) {
    const err = new Error((r.data && (r.data.error || r.data.message)) || `HTTP ${r.status}`);
    (err as any).status = r.status;
    (err as any).data = r.data;
    throw err;
  }
  return r.data;
}

// Convenience helpers for the endpoints used by the UI.
export const api = {
  // config
  urls: () => apiCall("configUrls"),
  toggles: () => apiCall("configToggles"),
  bulletins: () => apiCall("configBulletins"),
  anixPlayer: () => apiCall("configAnixPlayer"),
  // type
  types: () => apiCall("typeAll"),
  // auth
  signIn: (login: string, password: string) => apiCall("authSignIn", {}, { login, password }),
  signUp: (login: string, email: string, password: string) => apiCall("authSignUp", {}, { login, email, password }),
  verify: (login: string, code: string) => apiCall("authVerify", {}, { login, code }),
  checkLogin: (login: string) => apiCall("authCheckLogin", {}, { login }),
  restore: (email: string) => apiCall("authRestore", {}, { email }),
  restoreVerify: (login: string, code: string, password: string) => apiCall("authRestoreVerify", {}, { login, code, password }),
  createQr: () => apiCall("authCreateQr", {}, {}),
  qrStatus: (key: string) => apiCall("authQrStatus", {}, { key }),
  // profile
  profileInfo: () => apiCall("profileInfo"),
  profileGet: (id: number) => apiCall("profileGet", { id }),
  profileSocial: (id: number) => apiCall("profileSocial", { id }),
  profilePrefMy: () => apiCall("profilePrefMy"),
  profileStatusEdit: (status: string) => apiCall("profilePrefStatusEdit", {}, { status }),
  profileSocialEdit: (vk_page: string, tg_page: string, inst_page: string, tt_page: string, discord_page: string) =>
    apiCall("profilePrefSocialEdit", {}, { vk_page, tg_page, inst_page, tt_page, discord_page }),
  profilePrivacyCountsEdit: (is_counts_hidden: boolean) => apiCall("profilePrefPrivacyCountsEdit", {}, { is_counts_hidden }),
  profilePrivacyStatsEdit: (is_stats_hidden: boolean) => apiCall("profilePrefPrivacyStatsEdit", {}, { is_stats_hidden }),
  profilePrivacySocialEdit: (is_social_hidden: boolean) => apiCall("profilePrefPrivacySocialEdit", {}, { is_social_hidden }),
  profilePrivacyFriendRequestsEdit: (is_friend_requests_disallowed: boolean) =>
    apiCall("profilePrefPrivacyFriendRequestsEdit", {}, { is_friend_requests_disallowed }),
  profilePrivacyIncognitoEdit: () => apiCall("profilePrefPrivacyIncognitoEdit"),
  profilePasswordChange: (old_password: string, password: string) => apiCall("profilePrefPasswordChange", {}, { old_password, password }),
  profileLoginChange: (login: string) => apiCall("profilePrefLoginChange", {}, { login }),
  profileLoginInfo: () => apiCall("profilePrefLoginInfo", {}, {}),
  profileEmailChange: (email: string) => apiCall("profilePrefEmailChange", {}, { email }),
  profileEmailVerify: (code: string) => apiCall("profilePrefEmailVerify", {}, { code }),
  profileDeletionRequest: () => apiCall("profileDeletionRequest", {}, {}),
  profileDeletionCancel: () => apiCall("profileDeletionCancel", {}, {}),
  profileThemesEdit: (theme: any) => apiCall("profilePrefThemesEdit", {}, theme),
  profileAvatarDelete: () => apiCall("profilePrefAvatarDelete"),
  // release
  releaseGet: (id: number) => apiCall("releaseGet", { r_id: id }),
  releaseVoteAdd: (id: number, vote: number) => apiCall("releaseVoteAdd", { r_id: id, vote }),
  releaseVoteDelete: (id: number) => apiCall("releaseVoteDelete", { r_id: id }),
  releaseRandom: () => apiCall("releaseRandom"),
  releaseStreamingPlatform: (id: number) => apiCall("releaseStreamingPlatform", { releaseId: id }),
  // episodes
  episodeTypes: (rid: number) => apiCall("episodeTypes", { releaseId: rid }),
  episodeSources: (rid: number, tid: number) => apiCall("episodeSources", { releaseId: rid, typeId: tid }),
  episodeEpisodes: (rid: number, tid: number, sid: number) => apiCall("episodeEpisodes", { releaseId: rid, typeId: tid, sourceId: sid }),
  episodeTarget: (rid: number, sid: number, pos: number) => apiCall("episodeTarget", { releaseId: rid, sourceId: sid, position: pos }),
  episodeStoryboard: (rid: number, sid: number, pos: number) => apiCall("episodeStoryboard", { releaseId: rid, sourceId: sid, position: pos }),
  episodeWatch: (rid: number, sid: number, pos?: number) => apiCall(pos ? "episodeWatchPos" : "episodeWatch", pos ? { releaseId: rid, sourceId: sid, position: pos } : { releaseId: rid, sourceId: sid }),
  episodeUnwatch: (rid: number, sid: number, pos?: number) => apiCall(pos ? "episodeUnwatchPos" : "episodeUnwatch", pos ? { releaseId: rid, sourceId: sid, position: pos } : { releaseId: rid, sourceId: sid }),
  episodeWatched: () => apiCall("episodeWatched"),
  // comments
  releaseComments: (rid: number, page: number) => apiCall("releaseComments", { releaseId: rid, page }),
  releaseCommentAdd: (rid: number, message: string) => apiCall("releaseCommentAdd", { releaseId: rid }, { message }),
  releaseCommentEdit: (cid: number, message: string) => apiCall("releaseCommentEdit", { commentId: cid }, { message }),
  releaseCommentDelete: (cid: number) => apiCall("releaseCommentDelete", { commentId: cid }),
  releaseCommentVote: (cid: number, vote: number) => apiCall("releaseCommentVote", { commentId: cid, vote }),
  releaseCommentReplies: (cid: number, page: number) => apiCall("releaseCommentReplies", { commentId: cid, page }, {}),
  // comments article/collection
  articleComments: (aid: number, page: number) => apiCall("articleComments", { a_id: aid, page }),
  collectionComments: (cid: number, page: number) => apiCall("collectionComments", { collectionId: cid, page }),
  // filter/search
  filterReleases: (page: number, body: any) => apiCall("filterReleases", { page }, body),
  searchReleases: (page: number, query: string) => apiCall("searchReleases", { page }, { query }),
  searchCollections: (page: number, query: string) => apiCall("searchCollections", { page }, { query }),
  searchChannels: (page: number, query: string) => apiCall("searchChannels", { page }, { query }),
  searchProfiles: (page: number, query: string) => apiCall("searchProfiles", { page }, { query }),
  searchArticles: (page: number, query: string) => apiCall("searchArticles", { page }, { query }),
  searchHistory: (page: number, query: string) => apiCall("searchHistory", { page }, { query }),
  searchFavorites: (page: number, query: string) => apiCall("searchFavorites", { page }, { query }),
  // feed/discover
  feedAll: (page: number) => apiCall("feedAll", { page }),
  feedLatest: () => apiCall("feedLatest"),
  feedLatestAll: (page: number) => apiCall("feedLatestAll", { page }),
  discoverHub: () => apiCall("discoverHub"),
  discoverRecommendations: (page: number) => apiCall("discoverRecommendations", { page }, {}),
  discoverWatching: (page: number) => apiCall("discoverWatching", { page }, {}),
  // schedule
  schedule: () => apiCall("schedule"),
  // history
  historyAll: (page: number) => apiCall("historyAll", { page }),
  historyAdd: (rid: number, sid: number, pos: number) => apiCall("historyAdd", { r_id: rid, s_id: sid, position: pos }),
  historyDelete: (rid: number) => apiCall("historyDelete", { r_id: rid }),
  // favorites/bookmarks
  favoriteAll: (page: number) => apiCall("favoriteAll", { page }),
  favoriteAdd: (rid: number) => apiCall("favoriteAdd", { r_id: rid }),
  favoriteDelete: (rid: number) => apiCall("favoriteDelete", { r_id: rid }),
  // profile list statuses
  profileListAll: (status: string | number, page: number) => apiCall("profileListAll", { status, page }),
  profileListAdd: (status: string | number, rid: number) => apiCall("profileListAdd", { status, r_id: rid }),
  profileListDelete: (status: string | number, rid: number) => apiCall("profileListDelete", { status, r_id: rid }),
  // collections
  collectionHub: () => apiCall("collectionHub"),
  collectionAll: (page: number) => apiCall("collectionAll", { page }),
  collectionGet: (id: number) => apiCall("collectionGet", { id }),
  collectionReleases: (id: number, page: number) => apiCall("collectionReleases", { id, page }),
  collectionFavoriteAll: (page: number) => apiCall("collectionFavoriteAll", { page }),
  collectionFavoriteAdd: (id: number) => apiCall("collectionFavoriteAdd", { id }),
  collectionFavoriteDelete: (id: number) => apiCall("collectionFavoriteDelete", { id }),
  collectionMyCreate: (body: any) => apiCall("collectionMyCreate", {}, body),
  collectionMyEdit: (id: number, body: any) => apiCall("collectionMyEdit", { collectionId: id }, body),
  collectionMyEditImage: (id: number, body: any) => apiCall("collectionMyEditImage", { collectionId: id }, body),
  collectionMyDelete: (id: number) => apiCall("collectionMyDelete", { collectionId: id }),
  collectionMyReleases: (id: number) => apiCall("collectionMyReleases", { id }),
  collectionProfileCollections: (pid: number, page: number) => apiCall("collectionProfileCollections", { p_id: pid, page }),
  collectionMyReleaseAdd: (cid: number, rid: number) => apiCall("collectionMyReleaseAdd", { collectionId: cid, r_id: rid }),
  collectionMyReleaseRemove: (cid: number, rid: number) => apiCall("collectionMyReleaseRemove", { collectionId: cid, r_id: rid }),
  collectionCommentAdd: (cid: number, message: string) => apiCall("collectionCommentAdd", { collectionId: cid }, { message }),
  // channels
  channelRecommendations: (page: number) => apiCall("channelRecommendations", { page }),
  channelAll: (page: number) => apiCall("channelAll", { page }, {}),
  channelGet: (id: number) => apiCall("channelGet", { c_id: id }),
  channelArticles: (id: number, page: number) => apiCall("channelArticles", { c_id: id, page }, {}),
  channelSubscribe: (id: number) => apiCall("channelSubscribe", { c_id: id }, {}),
  channelUnsubscribe: (id: number) => apiCall("channelUnsubscribe", { c_id: id }, {}),
  channelMute: (id: number) => apiCall("channelMute", { c_id: id }, {}),
  channelUnmute: (id: number) => apiCall("channelUnmute", { c_id: id }, {}),
  channelEnableNotifications: (id: number) => apiCall("channelEnableNotifications", { c_id: id }, {}),
  channelDisableNotifications: (id: number) => apiCall("channelDisableNotifications", { c_id: id }, {}),
  channelSubscriptions: (page: number) => apiCall("channelSubscriptions", { page }),
  channelCreate: (body: any) => apiCall("channelCreate", {}, body),
  channelCreateBlog: (body: any) => apiCall("channelCreateBlog", {}, body),
  channelEditorAvailableAll: () => apiCall("channelEditorAvailableAll"),
  // articles
  articleGet: (id: number) => apiCall("article", { a_id: id }),
  articleVote: (id: number, vote: number) => apiCall("articleVote", { a_id: id, vote }),
  articleReposts: (id: number, page: number) => apiCall("articleReposts", { a_id: id, page }),
  articleCommentAdd: (aid: number, message: string) => apiCall("articleCommentAdd", { articleId: aid }, { message }),
  articleCreate: (cid: number, body: any) => apiCall("articleCreate", { c_id: cid }, body),
  articleDelete: (aid: number) => apiCall("articleDelete", { a_id: aid }, {}),
  articleEdit: (aid: number, body: any) => apiCall("articleEdit", { a_id: aid }, body),
  articleSuggestions: (page: number) => apiCall("articleSuggestions", { page }, {}),
  // notifications
  notificationAll: (page: number) => apiCall("notificationAll", { page }),
  notificationCount: () => apiCall("notificationCount"),
  notificationRead: () => apiCall("notificationRead"),
  notificationDeleteAll: () => apiCall("notificationDeleteAll"),
  notificationEpisodes: (page: number) => apiCall("notificationEpisodes", { page }),
  notificationFriends: (page: number) => apiCall("notificationFriends", { page }),
  notificationArticles: (page: number) => apiCall("notificationArticles", { page }),
  notificationArticleComments: (page: number) => apiCall("notificationArticleComments", { page }),
  notificationReleaseComments: (page: number) => apiCall("notificationReleaseComments", { page }),
  notificationCollectionComments: (page: number) => apiCall("notificationCollectionComments", { page }),
  notificationRelatedReleases: (page: number) => apiCall("notificationRelatedReleases", { page }),
  notifPrefMy: () => apiCall("notifPrefMy"),
  notifPrefArticleEdit: () => apiCall("notifPrefArticleEdit"),
  notifPrefCommentEdit: () => apiCall("notifPrefCommentEdit"),
  notifPrefEpisodeEdit: () => apiCall("notifPrefEpisodeEdit"),
  notifPrefFirstEpisodeEdit: () => apiCall("notifPrefFirstEpisodeEdit"),
  notifPrefRelatedReleaseEdit: () => apiCall("notifPrefRelatedReleaseEdit"),
  notifPrefReportProcessEdit: () => apiCall("notifPrefReportProcessEdit"),
  notifPrefMyArticleCommentEdit: () => apiCall("notifPrefMyArticleCommentEdit"),
  notifPrefMyCollectionCommentEdit: () => apiCall("notifPrefMyCollectionCommentEdit"),
  // friends
  profileFriendAll: (id: number, page: number) => apiCall("profileFriendAll", { id, page }),
  profileFriendRecommendations: () => apiCall("profileFriendRecommendations"),
  profileFriendRequestsIn: (page: number) => apiCall("profileFriendRequestsIn", { page }),
  profileFriendRequestsOut: (page: number) => apiCall("profileFriendRequestsOut", { page }),
  profileFriendRequestSend: (id: number) => apiCall("profileFriendRequestSend", { id }),
  profileFriendRequestRemove: (id: number) => apiCall("profileFriendRequestRemove", { id }),
  profileFriendRequestHide: (id: number) => apiCall("profileFriendRequestHide", { id }),
  profileBlockListAll: (page: number) => apiCall("profileBlockListAll", { page }),
  profileBlockListAdd: (id: number) => apiCall("profileBlockListAdd", { id }),
  profileBlockListRemove: (id: number) => apiCall("profileBlockListRemove", { id }),
  // badges
  profileBadgeList: (id: number) => apiCall("profileBadgeList", { id }),
  // report
  reportReasons: (kind: string) => apiCall("report" + kind.charAt(0).toUpperCase() + kind.slice(1) + "Reasons" as any),
  // import/export
  exportBookmarks: (body: any) => apiCall("exportBookmarks", {}, body),
  importBookmarks: (body: any) => apiCall("importBookmarks", {}, body),
};
