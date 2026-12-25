# Flute

> Free SoundCloud music API with live and synced lyrics. Pure JavaScript, zero dependencies, Vercel ready.

Flute scrapes SoundCloud for tracks, artists, albums and playlists, resolves playable stream URLs and waveforms, and attaches plain and time synced LRC lyrics from lrclib. One call to `/api/player` returns everything a music player needs. Open CORS, no API key, cached at the edge.

**Live instance: [flute-api.vercel.app](https://flute-api.vercel.app)** with the full interactive documentation at the root and a JSON endpoint index at [/api](https://flute-api.vercel.app/api).

When hosted on Vercel the root URL serves a complete interactive documentation page with integration guides for web apps, Discord bots, Python and anything else.

## Credits

Flute was created by [discord.com/users/544047377540186114](https://discord.com/users/544047377540186114)

[![Discord avatar of the creator](https://cdn.discordapp.com/avatars/544047377540186114/c430d8b11fab6bb1d2f0f4fcef0f1e76.png?size=128)](https://discord.com/users/544047377540186114)

The documentation page shows the creator's live Discord presence through the [Lanyard API](https://lanyard.rest), served and cached at `/api/credits`.

Lyrics provided by [lrclib.net](https://lrclib.net). Music data from SoundCloud. For personal, educational and research purposes only.

## Run locally

```
node server.mjs
```

Set the port with `PORT=8080 node server.mjs`. Open http://localhost:3000 in a browser for the docs page.

## Deploy to Vercel

The repo is Vercel ready. No build step and no dependencies. Import the GitHub repo at vercel.com and choose **node** as the Framework Preset. `server.mjs` is detected as the server entrypoint and every request is routed to it, so the root URL immediately shows the full documentation page. That is exactly how the live instance at [flute-api.vercel.app](https://flute-api.vercel.app) runs.

## Caching and rate limits

- Every response carries `cache-control` with `s-maxage` and `stale-while-revalidate`, plus `vercel-cdn-cache-control`. On Vercel the edge CDN serves repeat requests without ever invoking the function.
- An in memory TTL cache holds results per warm instance, with a size cap and request coalescing so identical concurrent requests trigger a single upstream call.
- Outbound calls are paced with small randomized gaps, retry with backoff on 429 and server errors, and use a stable browser identity per instance.
- The SoundCloud client id is scraped once, cached for an hour, and refreshed automatically when rejected.
- Stream URLs are signed and expire after roughly an hour, so stream and player responses use short cache lifetimes on purpose.

## Endpoints

| Path | Purpose |
| ---- | ------- |
| `/` | Interactive documentation page |
| `/docs` | Documentation page |
| `/api` | JSON endpoint index |
| `/health` | Health check with cache stats |
| `/api/search?q=&type=tracks,users,albums,playlists&limit=&offset=` | Search SoundCloud |
| `/api/resolve?url=` | Resolve any SoundCloud URL to track, artist or playlist |
| `/api/track?id=` | Full track details |
| `/api/track/comments?id=&limit=` | Track comments |
| `/api/track/related?id=&limit=` | Related tracks |
| `/api/stream?id=` | Stream URL plus all available transcodings |
| `/api/waveform?id=` | Waveform samples for rendering |
| `/api/artist?id=,url=` | Full artist profile |
| `/api/artist/tracks?id=,url=&limit=&offset=` | Artist uploads |
| `/api/artist/top?id=,url=&limit=` | Artist top tracks |
| `/api/artist/playlists?id=,url=&limit=&offset=` | Albums and playlists split apart |
| `/api/artist/likes?id=,url=&limit=` | Artist likes |
| `/api/playlist?id=` | Full album or playlist with tracks |
| `/api/lyrics?track=&artist=&album=&duration=` | Plain and synced lyrics |
| `/api/lyrics/search?track=&artist=&album=` | lrclib search |
| `/api/player?url=,id=` | Everything a music player needs in one call |
| `/api/credits` | Creator profile with live Discord presence via Lanyard |

Artist endpoints accept a numeric `id` or a profile `url`.

## Structure

```
server.mjs         route table, request handler, docs page routing, listens on PORT
lib/docs.mjs       self contained documentation page
lib/config.mjs     cache lifetimes
lib/cache.mjs      TTL cache with coalescing and size cap
lib/stealth.mjs    browser identity and request pacing
lib/http.mjs       fetch client with retries and backoff
lib/response.mjs   JSON, HTML, CORS and CDN cache headers
lib/soundcloud.mjs SoundCloud data client and object shaping
lib/lrclib.mjs     lrclib lyrics client
lib/lanyard.mjs    Lanyard client for creator credits
```

## Notes

Scraping SoundCloud may conflict with its terms of service; use this project
for personal, educational, and research purposes only.
