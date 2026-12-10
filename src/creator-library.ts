type CreatorVideo = {
  id: string;
  title: string;
  url: string;
  duration?: number | null;
  uploadDate?: string | null;
  playlistId?: string;
  playlistTitle?: string;
  description?: string;
};

type CreatorPlaylist = {
  id: string;
  title: string;
  url: string;
  kind?: string;
  moodTags?: string[];
  items?: CreatorVideo[];
};

type CreatorLibrary = {
  channel?: { name?: string; url?: string };
  publicProfile?: { creatorName?: string; project?: string; description?: string };
  coverage?: {
    videosIndexed?: number;
    videosReported?: number | null;
    videosComplete?: boolean;
    descriptionsIndexed?: number;
    descriptionsComplete?: boolean;
    playlistsIndexed?: number;
    musicTracksIndexed?: number;
    transcriptsIndexed?: number;
    note?: string;
  };
  playlists?: CreatorPlaylist[];
  videos?: CreatorVideo[];
};

let libraryPromise: Promise<CreatorLibrary | null> | null = null;

async function loadCreatorLibrary(): Promise<CreatorLibrary | null> {
  if (!libraryPromise) {
    const base = import.meta.env.BASE_URL || "/";
    const url = (base.endsWith("/") ? base : base + "/") + "data/creator-library.json";
    libraryPromise = fetch(url, { cache: "force-cache" })
      .then(async response => {
        if (!response.ok) return null;
        return await response.json() as CreatorLibrary;
      })
      .catch(() => null);
  }
  return libraryPromise;
}

function durationLabel(seconds?: number | null): string {
  if (!seconds || !Number.isFinite(seconds)) return "";
  const total = Math.max(1, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return minutes ? `${minutes}:${String(remainder).padStart(2, "0")}` : `${remainder}s`;
}

export async function getCreatorLibraryContext(query: string): Promise<string> {
  const q = String(query || "").toLowerCase();
  const aboutCreator = /littleredbigsmile|little red|who is red|about red|red's channel|red's music|your music|your songs/.test(q);
  const musicRequest = /music|song|track|playlist|listen|instrumental|beat|frequency|432|528/.test(q);
  const channelRequest = /youtube|channel|video|upload|watch|creator/.test(q);
  if (!aboutCreator && !musicRequest && !channelRequest) return "";

  const library = await loadCreatorLibrary();
  if (!library) return "";
  const playlists = library.playlists || [];
  const videos = library.videos || [];
  const profile = library.publicProfile || {};
  const coverage = library.coverage || {};

  const preferredIds: string[] = [];
  if (/sleep|relax|calm|healing|meditat|rest|unwind|comfort/.test(q)) preferredIds.push("PLdsayy-nZWw8");
  if (/love|romantic|relationship|heartbreak|sad|lonely/.test(q)) preferredIds.push("PLP6Bh2QOhlDM");
  if (/instrumental|background|focus|study|work|concentration/.test(q)) preferredIds.push("PLJFApLzOaNXQ");
  if (/christmas|holiday|festive/.test(q)) preferredIds.push("PLKPBHrxHnFNo");
  if (/celebrat|appreciat|birthday|shout.?out/.test(q)) preferredIds.push("PLKD_3QTvF2Xk");
  if (/puff on this|puff/.test(q)) preferredIds.push("PLL6ycCI-V4bw");

  const moodMatches = playlists.filter(p =>
    p.kind === "music" && (p.moodTags || []).some(tag => q.includes(tag.toLowerCase()))
  );
  let selected = [...moodMatches, ...playlists.filter(p => preferredIds.includes(p.id))];
  if (!selected.length && musicRequest) {
    const completeCatalogue = playlists.find(p => p.id === "PLJjpSU2JUfak");
    selected = completeCatalogue ? [completeCatalogue] : playlists.filter(p => p.kind === "music").slice(0, 5);
  }
  if (!selected.length && (aboutCreator || channelRequest)) selected = playlists.slice(0, 8);
  selected = [...new Map(selected.map(p => [p.id, p])).values()].slice(0, 6);

  const stopWords = new Set(['the','and','for','from','with','that','this','song','songs','music','track','tracks','playlist','recommend','recommendation','please','can','you','your','red','little','big','smile','littleredbigsmile','a','an','of','me','my','to','i','want','need','something','about','who','what','where','when','why','how','is','are','was','were','tell','show']);
  const tokens = q.split(/[^a-z0-9]+/).filter(token => token.length > 2 && !stopWords.has(token));
  const trackCandidates = selected.flatMap(playlist =>
    (playlist.items || []).map(item => ({ ...item, playlistTitle: playlist.title, playlistUrl: playlist.url }))
  );
  const scored = trackCandidates.map(item => {
    const title = (item.title || "").toLowerCase();
    const description = (item.description || "").toLowerCase();
    const score = tokens.reduce((total, token) =>
      total + (title.includes(token) ? 4 : description.includes(token) ? 1 : 0), 0
    );
    return { item, score };
  }).sort((a, b) => b.score - a.score);
  const tracks = (scored.some(x => x.score > 0) ? scored.filter(x => x.score > 0) : scored)
    .slice(0, 10)
    .map(({ item }) => {
      const duration = durationLabel(item.duration);
      return '- ' + item.title + (duration ? ' (' + duration + ')' : '') + ' — ' + item.url + ' [playlist: ' + item.playlistTitle + ']' + (item.description ? ' — ' + item.description.slice(0, 240) : '');
    });

  const lines = [
    "VERIFIED PUBLIC CREATOR LIBRARY",
    "This is public YouTube metadata for LittleRedBigSmile. Use it only for questions about the creator, channel, videos or music. Never invent track titles or links. Recommend individual songs only when a direct watch URL is listed below; otherwise share a verified playlist URL and say that individual tracks are not indexed yet.",
    `Creator: ${profile.creatorName || library.channel?.name || "LittleRedBigSmile"}`,
    `Public project: ${profile.project || "Little Red's Big Cookbook And AI Helper"}`,
    `Public description: ${profile.description || "Public YouTube channel and independent music catalogue."}`,
    `Channel: ${library.channel?.url || "https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g"}`,
    `Index coverage: ${coverage.videosIndexed || 0} videos indexed; ${coverage.videosReported ?? "total unknown"} reported; full video coverage: ${coverage.videosComplete ? "verified" : "not yet verified"}; ${coverage.descriptionsIndexed || 0} descriptions indexed; descriptions complete: ${coverage.descriptionsComplete ? "yes" : "not yet verified"}; ${coverage.musicTracksIndexed || 0} tracks in indexed music playlists; transcripts indexed: ${coverage.transcriptsIndexed || 0}.`,
  ];

  if (selected.length) {
    lines.push("Relevant verified playlists:");
    selected.forEach(p => lines.push('- ' + p.title + (p.moodTags?.length ? ' [mood tags: ' + p.moodTags.join(', ') + ']' : '') + ' — ' + p.url));
  }
  if (tracks.length) {
    lines.push("Verified individual tracks:");
    lines.push(...tracks);
  } else if (musicRequest) {
    lines.push("No individual track entries are indexed for this query yet. Use one of the verified playlist links above rather than guessing a song URL.");
  }

  if (channelRequest && videos.length) {
    const videoScored = videos.map(video => {
      const title = (video.title || "").toLowerCase();
      const description = (video.description || "").toLowerCase();
      const score = tokens.reduce((total, token) => total + (title.includes(token) ? 4 : description.includes(token) ? 1 : 0), 0);
      return { video, score };
    }).sort((a, b) => b.score - a.score);
    const relevant = videoScored.some(x => x.score > 0)
      ? videoScored.filter(x => x.score > 0).slice(0, 6)
      : videos.slice(0, 6).map(video => ({ video, score: 0 }));
    lines.push("Relevant or recent public channel videos:");
    relevant.forEach(({ video }) => lines.push('- ' + video.title + ' — ' + video.url + (video.description ? ' — ' + video.description.slice(0, 240) : '')));
  }
  if (coverage.note) lines.push(`Coverage note: ${coverage.note}`);
  return lines.join("\n");
}
