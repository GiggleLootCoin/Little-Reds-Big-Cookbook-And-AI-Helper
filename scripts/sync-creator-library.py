#!/usr/bin/env python3
"""Metadata-only sync of LittleRedBigSmile's public YouTube catalogue."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "data" / "creator-library.json"
CHANNEL_ID = "UCESaIz5i9XJp1Gk7OV_l28g"
UPLOADS_PLAYLIST_ID = "UU" + CHANNEL_ID[2:]
CHANNEL_URL = f"https://m.youtube.com/channel/{CHANNEL_ID}"
UPLOADS_URL = f"https://www.youtube.com/playlist?list={UPLOADS_PLAYLIST_ID}"
PLAYLISTS_URL = f"https://www.youtube.com/channel/{CHANNEL_ID}/playlists"

KNOWN_PLAYLISTS = [
    {"id": "PLP6Bh2QOhlDM", "title": "Love Songs", "kind": "music"},
    {"id": "PLL6ycCI-V4bw", "title": "Puff On This!", "kind": "unclassified"},
    {"id": "PLJFApLzOaNXQ", "title": "Instrumentals & Beats", "kind": "music"},
    {"id": "PLdsayy-nZWw8", "title": "Healing Frequencies By LittleRedBigSmile", "kind": "music"},
]
MUSIC_WORDS = (
    "music", "song", "love", "instrument", "beat", "frequency", "healing",
    "relax", "sleep", "meditation", "ambient", "sound", "432", "528",
    "r&b", "hip-hop", "hip hop", "rap", "pop", "jazz", "soul", "acoustic",
    "guitar", "piano", "vocal", "single", "album", "mix", "lo-fi", "lofi",
)
MOOD_TAGS = {
    "PLcbzv8SnAXwg": ["background", "chill", "study", "relaxation", "calm"],
    "PLKPBHrxHnFNo": ["christmas", "holiday", "festive"],
    "PLJjpSU2JUfak": ["complete music catalogue", "all songs"],
    "PLdsayy-nZWw8": ["sleep", "relaxation", "calm", "meditation", "healing", "reflection", "unwind", "comfort"],
    "PLJFApLzOaNXQ": ["instrumental", "focus", "study", "work", "background", "creative", "concentration"],
    "PLP6Bh2QOhlDM": ["love", "romance", "relationships", "heartbreak", "emotional", "sad", "lonely", "longing"],
    "PLAtRpLhnm8E0": ["official music videos", "visual", "watch"],
    "PLKD_3QTvF2Xk": ["celebration", "appreciation", "community", "birthday", "shout-out"],
}


def run_ytdlp(url: str, flat: bool = True) -> dict:
    base = [
        "yt-dlp", "--dump-single-json", "--skip-download",
        "--no-warnings", "--no-progress", "--ignore-errors",
        "--socket-timeout", "30", "--retries", "3", "--extractor-retries", "3",
        "--js-runtimes", "node",
    ]
    if flat:
        base.insert(1, "--flat-playlist")
    attempts = [[], ["--extractor-args", "youtube:player_client=tv"]]
    errors = []
    for extra in attempts:
        result = subprocess.run(
            base + extra + [url],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=1500,
        )
        if result.returncode == 0 and result.stdout.strip():
            try:
                data = json.loads(result.stdout)
                if isinstance(data, dict):
                    return data
            except json.JSONDecodeError:
                errors.append("yt-dlp returned invalid JSON")
        errors.append((result.stderr or f"yt-dlp exited {result.returncode}")[-1200:])
    raise RuntimeError(f"Could not read public YouTube metadata for {url}: {' | '.join(errors)}")


def video_id(entry: dict) -> str | None:
    value = entry.get("id")
    if value:
        return str(value)
    raw_url = entry.get("url") or entry.get("webpage_url") or ""
    parsed = urlparse(str(raw_url))
    query_id = parse_qs(parsed.query).get("v", [None])[0]
    if query_id:
        return query_id
    path = parsed.path.strip("/")
    return path if re.fullmatch(r"[A-Za-z0-9_-]{11}", path) else None


def normalise_video(entry: dict, playlist_id: str | None = None, playlist_title: str | None = None) -> dict | None:
    if not isinstance(entry, dict):
        return None
    ident = video_id(entry)
    if not ident:
        return None
    thumbnails = entry.get("thumbnails") or []
    thumbnail = entry.get("thumbnail")
    if not thumbnail and thumbnails:
        thumbnail = thumbnails[-1].get("url")
    item = {
        "id": ident,
        "title": entry.get("title") or "Untitled public video",
        "url": f"https://www.youtube.com/watch?v={ident}",
        "duration": entry.get("duration"),
        "uploadDate": entry.get("upload_date") or entry.get("release_date"),
        "thumbnail": thumbnail,
    }
    description = entry.get("description")
    if description:
        item["description"] = str(description)[:1200]
    tags = entry.get("tags")
    if tags:
        item["tags"] = [str(tag)[:80] for tag in tags[:20]]
    categories = entry.get("categories")
    if categories:
        item["categories"] = [str(category)[:80] for category in categories[:10]]
    if playlist_id:
        item["playlistId"] = playlist_id
    if playlist_title:
        item["playlistTitle"] = playlist_title
    return item


def main() -> None:
    previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    warnings: list[str] = []

    details_complete = True
    try:
        uploads = run_ytdlp(UPLOADS_URL, flat=False)
    except Exception as exc:
        details_complete = False
        warnings.append("Full video descriptions unavailable; using flat public metadata: " + str(exc)[:220])
        uploads = run_ytdlp(UPLOADS_URL, flat=True)
    raw_videos = [normalise_video(x) for x in (uploads.get("entries") or [])]
    videos = [x for x in raw_videos if x]
    if not videos:
        raise RuntimeError("YouTube returned no public uploads; the existing catalogue was left untouched.")

    by_id = {item["id"]: item for item in videos}
    reported_videos = uploads.get("playlist_count") or uploads.get("n_entries")
    channel_title = uploads.get("channel") or uploads.get("uploader") or "LittleRedBigSmile"

    playlist_map: dict[str, dict] = {}
    playlist_page_ok = False
    reported_playlists = None
    try:
        playlist_page = run_ytdlp(PLAYLISTS_URL)
        playlist_page_ok = True
        reported_playlists = playlist_page.get("playlist_count") or playlist_page.get("n_entries")
        for entry in playlist_page.get("entries") or []:
            if not isinstance(entry, dict) or not entry.get("id"):
                continue
            pid = str(entry["id"])
            playlist_map[pid] = {
                "id": pid,
                "title": entry.get("title") or pid,
                "url": f"https://www.youtube.com/playlist?list={pid}",
                "kind": "music" if any(word in (entry.get("title") or "").lower() for word in MUSIC_WORDS) else "unclassified",
                "items": [],
            }
    except Exception as exc:
        warnings.append("Public playlist index unavailable: " + str(exc)[:240])

    for known in KNOWN_PLAYLISTS:
        current = playlist_map.get(known["id"], {})
        playlist_map[known["id"]] = {
            "id": known["id"],
            "title": current.get("title") or known["title"],
            "url": f"https://www.youtube.com/playlist?list={known['id']}",
            "kind": known["kind"],
            "items": current.get("items", []),
        }

    for playlist in playlist_map.values():
        playlist["moodTags"] = MOOD_TAGS.get(playlist["id"], [])

    candidates = []
    for playlist in playlist_map.values():
        title = playlist["title"].lower()
        if playlist["id"] in {p["id"] for p in KNOWN_PLAYLISTS} or any(word in title for word in MUSIC_WORDS):
            candidates.append(playlist)

    for playlist in candidates[:30]:
        try:
            data = run_ytdlp(playlist["url"])
            entries = [normalise_video(x, playlist["id"], playlist["title"]) for x in (data.get("entries") or [])]
            enriched = []
            for item in entries:
                if not item:
                    continue
                full = by_id.get(item["id"])
                if full:
                    for field in ("description", "tags", "categories", "duration", "uploadDate", "thumbnail"):
                        if full.get(field) is not None:
                            item[field] = full[field]
                enriched.append(item)
            playlist["items"] = enriched
        except Exception as exc:
            warnings.append(f"Playlist {playlist['title'][:80]} could not be indexed: {str(exc)[:180]}")

    playlists = sorted(playlist_map.values(), key=lambda x: x["title"].casefold())
    music_count = sum(len(p.get("items") or []) for p in playlists if p.get("kind") == "music")
    videos_complete = isinstance(reported_videos, int) and len(videos) >= reported_videos
    descriptions_indexed = sum(1 for video in videos if video.get("description"))

    output = {
        "schemaVersion": 1,
        "lastSyncedAt": datetime.now(timezone.utc).isoformat(),
        "source": "Public YouTube metadata via yt-dlp; no video files downloaded",
        "channel": {
            "id": CHANNEL_ID,
            "name": channel_title,
            "url": CHANNEL_URL,
            "uploadsPlaylistId": UPLOADS_PLAYLIST_ID,
            "uploadsPlaylistUrl": UPLOADS_URL,
        },
        "publicProfile": previous.get("publicProfile", {
            "creatorName": "LittleRedBigSmile",
            "project": "Little Red's Big Cookbook And AI Helper",
            "description": "Public creator channel associated with the cookbook app and independent music. This library contains public YouTube metadata only.",
        }),
        "coverage": {
            "videosIndexed": len(videos),
            "videosReported": reported_videos,
            "videosComplete": videos_complete,
            "descriptionsIndexed": descriptions_indexed,
            "descriptionsComplete": details_complete and descriptions_indexed == len(videos),
            "playlistsIndexed": len(playlists),
            "playlistsReported": reported_playlists,
            "playlistsComplete": playlist_page_ok,
            "musicTracksIndexed": music_count,
            "transcriptsIndexed": 0,
            "syncWarnings": warnings[:30],
            "note": "Public video metadata and available descriptions are indexed. Video captions/transcripts are not downloaded in this sync and are not claimed as indexed.",
        },
        "playlists": playlists,
        "videos": list(by_id.values()),
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        "Creator catalogue updated:",
        f"{len(videos)} videos, {len(playlists)} playlists,",
        f"{music_count} music-playlist entries.",
        f"Channel list complete: {videos_complete}.",
        f"Descriptions indexed: {descriptions_indexed}/{len(videos)}.",
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Creator catalogue sync failed; previous data was not replaced: {exc}", file=sys.stderr)
        raise
