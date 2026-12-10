/* PROJECT-X — Contextual YouTube Learning Discovery
   Finds current, task-specific video walkthroughs for the exact tutorial step.
   Required server environment variable: YOUTUBE_API_KEY
*/
function clean(value, max) {
  return String(value || "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ success: false, error: "Method Not Allowed" });

  const tool = clean(req.query && req.query.tool, 80);
  const task = clean(req.query && req.query.task, 180);
  const action = clean(req.query && req.query.action, 220);
  const context = clean(req.query && req.query.context, 260);
  const category = clean(req.query && req.query.category, 80);
  if (!tool || !task) return res.status(400).json({ success: false, error: "Missing tool or task" });

  const searchTerms = [tool, task, action, context, "tutorial guida pratica"].filter(Boolean);
  const query = searchTerms.join(" ").slice(0, 420);
  const searchUrl = "https://www.youtube.com/results?search_query=" + encodeURIComponent(query);
  const apiKey = String(process.env.YOUTUBE_API_KEY || "").trim();

  res.setHeader("Cache-Control", "public, s-maxage=21600, stale-while-revalidate=86400");
  res.setHeader("Vary", "Accept-Encoding");

  if (!apiKey) {
    return res.status(200).json({
      success: true,
      liveSearch: false,
      videos: [],
      searchUrl,
      message: "La ricerca video live non è ancora configurata. Puoi comunque aprire la ricerca mirata su YouTube."
    });
  }

  try {
    const publishedAfter = new Date(Date.now() - 4 * 365 * 24 * 60 * 60 * 1000).toISOString();
    const params = new URLSearchParams({
      key: apiKey,
      part: "snippet",
      type: "video",
      q: query,
      maxResults: "5",
      order: "relevance",
      relevanceLanguage: "it",
      regionCode: "IT",
      safeSearch: "moderate",
      videoEmbeddable: "true",
      videoSyndicated: "true",
      publishedAfter,
      fields: "items(id/videoId,snippet/title,snippet/description,snippet/channelTitle,snippet/publishedAt,snippet/thumbnails/medium/url)"
    });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const upstream = await fetch("https://www.googleapis.com/youtube/v3/search?" + params.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      const details = await upstream.text().catch(() => "");
      console.error("PROJECT-X YouTube search failed:", upstream.status, details.slice(0, 500));
      return res.status(200).json({
        success: true, liveSearch: false, videos: [], searchUrl,
        message: "Non riesco a recuperare i video in questo momento. Apri la ricerca mirata su YouTube."
      });
    }

    const data = await upstream.json();
    const videos = (Array.isArray(data.items) ? data.items : []).map(item => {
      const id = item && item.id && item.id.videoId;
      const snippet = item && item.snippet || {};
      if (!/^[A-Za-z0-9_-]{11}$/.test(String(id || ""))) return null;
      return {
        id,
        title: clean(snippet.title, 180),
        description: clean(snippet.description, 260),
        channel: clean(snippet.channelTitle, 100),
        publishedAt: snippet.publishedAt || "",
        thumbnail: snippet.thumbnails && snippet.thumbnails.medium && snippet.thumbnails.medium.url || "",
        url: "https://www.youtube.com/watch?v=" + id
      };
    }).filter(Boolean);

    return res.status(200).json({
      success: true,
      liveSearch: true,
      query,
      category,
      videos,
      searchUrl,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("PROJECT-X YouTube discovery error:", error);
    return res.status(200).json({
      success: true, liveSearch: false, videos: [], searchUrl,
      message: "La ricerca non è disponibile ora. Puoi aprire direttamente i risultati su YouTube."
    });
  }
}
