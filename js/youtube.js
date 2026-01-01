const API_KEY = "AIzaSyCQJB8PGThU8ZuygyUBJFkx56ES03plYXM";
const BASE = "https://www.googleapis.com/youtube/v3";

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube API error: ${res.status}`);
  return res.json();
}

export async function searchVideos(query, maxResults = 10) {
  const q = encodeURIComponent(query);

  const searchUrl =
    `${BASE}/search?part=snippet&type=video&maxResults=${maxResults}&q=${q}&key=${API_KEY}`;

  const searchData = await fetchJson(searchUrl);

  const ids = (searchData.items || [])
    .map(it => it?.id?.videoId)
    .filter(Boolean);

  if (ids.length === 0) return [];

  const videosUrl =
    `${BASE}/videos?part=snippet,statistics&id=${ids.join(",")}&key=${API_KEY}`;

  const videosData = await fetchJson(videosUrl);

  // Optional: category mapping (cache)
  const categoryMap = await getCategoryMap("US");

  return (videosData.items || []).map(v => ({
    id: v.id,
    title: v.snippet?.title || "Untitled",
    channel: v.snippet?.channelTitle || "",
    thumb: v.snippet?.thumbnails?.medium?.url || "",
    views: Number(v.statistics?.viewCount || 0),
    categoryId: v.snippet?.categoryId || "",
    categoryName: categoryMap[v.snippet?.categoryId] || "—",
  }));
}

async function getCategoryMap(regionCode = "US") {
  const cacheKey = `ytCategories:${regionCode}`;
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey));
    if (cached && cached.expires > Date.now()) return cached.map;
  } catch {}

  const url =
    `${BASE}/videoCategories?part=snippet&regionCode=${regionCode}&key=${API_KEY}`;

  try {
    const data = await fetchJson(url);
    const map = {};
    for (const item of (data.items || [])) {
      map[item.id] = item.snippet?.title || item.id;
    }
    sessionStorage.setItem(cacheKey, JSON.stringify({
      expires: Date.now() + 1000 * 60 * 60 * 6, // 6 hours
      map
    }));
    return map;
  } catch {
    return {};
  }
}
