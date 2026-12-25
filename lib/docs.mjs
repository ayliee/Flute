// Self contained documentation page served at the root
export function docsPage(base) {
  return PAGE.split('{{BASE}}').join(base)
}

const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flute API Documentation</title>
<meta name="description" content="Flute is a free SoundCloud music API with live and synced lyrics. Documentation and integration guides for web, Discord bots and any software.">
<style>
:root {
  --bg: #faf3e7;
  --ink: #111111;
  --paper: #fffdf7;
  --yellow: #ffd525;
  --pink: #ff8fd8;
  --lime: #b8f135;
  --orange: #ff6b35;
  --blue: #7cc6ff;
  --shadow: 6px 6px 0 var(--ink);
  --shadow-sm: 3px 3px 0 var(--ink);
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  background: var(--bg);
  background-image: radial-gradient(var(--ink) 1px, transparent 1px);
  background-size: 26px 26px;
  color: var(--ink);
  font: 15px/1.65 "Courier New", ui-monospace, SFMono-Regular, Menlo, monospace;
}
a { color: var(--ink); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; }
a:hover { background: var(--yellow); }
.topbar {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
  background: var(--yellow); border-bottom: 3px solid var(--ink);
  padding: 12px 22px;
}
.brand {
  display: inline-flex; align-items: center; gap: 10px;
  background: var(--ink); color: var(--lime);
  font-weight: 900; font-size: 20px; letter-spacing: .04em;
  padding: 6px 14px; border: 3px solid var(--ink); box-shadow: 4px 4px 0 rgba(17,17,17,.35);
}
.brand svg { width: 22px; height: 22px; }
.topbar nav { display: flex; gap: 8px; flex-wrap: wrap; margin-left: auto; }
.topbar nav a {
  border: 3px solid var(--ink); background: var(--paper); color: var(--ink);
  font-weight: 700; font-size: 12.5px; text-transform: uppercase; letter-spacing: .03em;
  padding: 4px 12px; text-decoration: none; box-shadow: var(--shadow-sm);
}
.topbar nav a:hover { background: var(--pink); transform: translate(1px, 1px); box-shadow: 2px 2px 0 var(--ink); }
.wrap { display: flex; max-width: 1240px; margin: 0 auto; }
nav.side { width: 240px; flex-shrink: 0; position: sticky; top: 76px; height: calc(100vh - 90px); overflow-y: auto; padding: 26px 16px; }
nav.side .group { font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: .1em; margin: 18px 0 8px; }
nav.side a.item {
  display: block; background: var(--paper); border: 3px solid var(--ink);
  font-weight: 700; font-size: 13px; padding: 6px 10px; margin-bottom: 8px;
  text-decoration: none; box-shadow: var(--shadow-sm);
}
nav.side a.item:hover { background: var(--lime); transform: translate(1px, 1px); box-shadow: 2px 2px 0 var(--ink); }
main { flex: 1; min-width: 0; padding: 40px 36px 80px; }
h1 {
  font-size: clamp(38px, 6vw, 60px); font-weight: 900; text-transform: uppercase;
  letter-spacing: -.02em; line-height: 1.05; margin-bottom: 16px;
  text-shadow: 5px 5px 0 var(--pink);
}
h2 {
  display: inline-block; font-size: 24px; font-weight: 900; text-transform: uppercase;
  letter-spacing: -.01em; background: var(--lime); border: 3px solid var(--ink);
  box-shadow: 4px 4px 0 var(--ink); padding: 4px 14px; margin: 48px 0 16px;
}
h3 { font-size: 17px; font-weight: 900; text-transform: uppercase; margin: 22px 0 8px; }
p.sub { font-size: 15.5px; max-width: 660px; font-weight: 700; }
.pills { display: flex; flex-wrap: wrap; gap: 10px; margin: 22px 0; }
.pill {
  font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: .02em;
  border: 3px solid var(--ink); padding: 5px 12px; box-shadow: var(--shadow-sm); background: var(--blue);
}
.pill:nth-child(2) { background: var(--pink); }
.pill:nth-child(3) { background: var(--lime); }
.pill:nth-child(4) { background: var(--orange); color: var(--paper); }
.pill:nth-child(5) { background: var(--yellow); }
.basebox {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  background: var(--lime); border: 3px solid var(--ink); box-shadow: var(--shadow);
  padding: 14px 16px; margin: 20px 0; max-width: 680px;
}
.basebox code { flex: 1; font-size: 15px; font-weight: 900; overflow-x: auto; white-space: nowrap; }
button.copy {
  background: var(--yellow); color: var(--ink); border: 3px solid var(--ink);
  font: 900 12.5px/1 "Courier New", monospace; text-transform: uppercase; letter-spacing: .03em;
  padding: 8px 14px; cursor: pointer; box-shadow: var(--shadow-sm);
}
button.copy:hover { background: var(--pink); transform: translate(1px, 1px); box-shadow: 2px 2px 0 var(--ink); }
button.copy:active { transform: translate(3px, 3px); box-shadow: none; }
.card {
  background: var(--paper); border: 3px solid var(--ink); box-shadow: var(--shadow);
  padding: 18px 20px; margin: 16px 0;
}
.ep { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
.method {
  background: var(--ink); color: var(--lime); font-weight: 900; font-size: 12px;
  padding: 4px 10px; letter-spacing: .08em; border: 3px solid var(--ink);
}
.path { font-size: 16px; font-weight: 900; }
.desc { font-size: 13.5px; margin-bottom: 10px; }
table { width: 100%; border-collapse: collapse; font-size: 13.5px; margin: 8px 0; background: var(--paper); }
th { text-align: left; font-weight: 900; text-transform: uppercase; font-size: 11.5px; letter-spacing: .06em; padding: 7px 10px; border: 2px solid var(--ink); background: var(--yellow); }
td { padding: 7px 10px; border: 2px solid var(--ink); vertical-align: top; }
td code, p code, li code { background: var(--yellow); border: 2px solid var(--ink); padding: 0 5px; font-size: 12.5px; font-weight: 700; }
pre {
  background: var(--ink); color: #f5efe2; border: 3px solid var(--ink); box-shadow: var(--shadow);
  padding: 16px 18px; overflow-x: auto; font-size: 13px; line-height: 1.7; margin: 14px 0; position: relative;
}
pre code { background: none; border: none; padding: 0; color: inherit; font-size: 13px; font-weight: 400; }
pre .copy { position: absolute; top: 10px; right: 10px; }
.try {
  display: inline-block; margin-top: 6px; background: var(--ink); color: var(--lime);
  border: 3px solid var(--ink); font-size: 12px; font-weight: 900; text-transform: uppercase;
  letter-spacing: .04em; padding: 5px 12px; text-decoration: none; box-shadow: var(--shadow-sm);
}
.try:hover { background: var(--pink); color: var(--ink); text-decoration: none; transform: translate(1px, 1px); box-shadow: 2px 2px 0 var(--ink); }
.k { color: var(--lime); font-weight: 700; } .s { color: var(--yellow); } .c { color: #9c948a; } .n { color: var(--pink); font-weight: 700; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; margin: 16px 0; }
.mini { border: 3px solid var(--ink); box-shadow: var(--shadow); padding: 15px 16px; background: var(--pink); }
.mini:nth-child(2) { background: var(--blue); }
.mini:nth-child(3) { background: var(--lime); }
.mini:nth-child(4) { background: var(--orange); color: var(--paper); }
.mini h4 { font-size: 14px; font-weight: 900; text-transform: uppercase; margin-bottom: 6px; }
.mini p { font-size: 13px; font-weight: 700; }
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin: 16px 0; padding: 0; list-style: none; }
.steps li { background: var(--paper); border: 3px solid var(--ink); box-shadow: var(--shadow); padding: 16px; font-size: 13.5px; }
.steps li b.num {
  display: inline-block; background: var(--ink); color: var(--lime); font-weight: 900;
  font-size: 18px; padding: 2px 10px; margin-bottom: 10px; border: 3px solid var(--ink);
}
footer.site {
  background: var(--ink); color: #f5efe2; border-top: 3px solid var(--ink);
  margin-top: 60px; padding: 26px 36px; font-size: 14px; font-weight: 700;
  display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
}
footer.site .credit { background: var(--ink); color: var(--lime); font-weight: 900; font-size: 15px; }
footer.site a { color: var(--lime); text-decoration-color: var(--lime); }
footer.site a:hover { background: var(--lime); color: var(--ink); }
@media (max-width: 920px) {
  nav.side { display: none; }
  main { padding: 28px 16px 60px; }
  .topbar nav { margin-left: 0; }
}
</style>
</head>
<body>
<header class="topbar">
  <div class="brand">
    <svg viewBox="0 0 24 24" fill="none"><path d="M3 21L21 3M14 4c3 1 5 3 6 6M17 3c2 1 3 2 4 4" stroke="#b8f135" stroke-width="2.5" stroke-linecap="round"/><circle cx="7.5" cy="16.5" r="1.6" fill="#ffd525"/><circle cx="10.5" cy="13.5" r="1.6" fill="#ffd525"/></svg>
    FLUTE
  </div>
  <nav>
    <a href="#overview">Overview</a>
    <a href="#endpoints">Endpoints</a>
    <a href="#player">Player guide</a>
    <a href="#discord">Discord</a>
  </nav>
</header>
<div class="wrap">
<nav class="side">
  <div class="group">Start</div>
  <a class="item" href="#overview">Overview</a>
  <a class="item" href="#quickstart">Quick start</a>
  <div class="group">Reference</div>
  <a class="item" href="#endpoints">Endpoints</a>
  <a class="item" href="#responses">Response shapes</a>
  <a class="item" href="#lyrics">Live and synced lyrics</a>
  <div class="group">Guides</div>
  <a class="item" href="#web">Web apps</a>
  <a class="item" href="#player">Music player with lyrics</a>
  <a class="item" href="#discord">Discord bots</a>
  <a class="item" href="#python">Python and anything else</a>
  <div class="group">More</div>
  <a class="item" href="#caching">Caching and limits</a>
  <a class="item" href="#errors">Errors</a>
</nav>
<main>

<h1 id="overview">Flute API</h1>
<p class="sub">Free SoundCloud music API with live and synced lyrics. Search tracks and artists, fetch full metadata, resolve stream URLs, render waveforms and display time synced lyrics from lrclib. Pure JSON over HTTP, open CORS, no API key.</p>

<div class="pills">
  <span class="pill">GET only REST</span>
  <span class="pill">Open CORS</span>
  <span class="pill">Free forever</span>
  <span class="pill">Edge cached</span>
  <span class="pill">Synced LRC lyrics</span>
</div>

<div class="basebox">
  <code id="base">{{BASE}}</code>
  <button class="copy" onclick="copyText('{{BASE}}', this)">Copy</button>
</div>
<p class="sub" style="font-size:13.5px">Every endpoint below is relative to this base URL. Send plain GET requests, read JSON back.</p>

<h2 id="quickstart">Quick start</h2>
<ol class="steps">
  <li><b class="num">1</b><br><b>Pick any endpoint</b> from the list below, for example <code>/api/search?q=lofi</code></li>
  <li><b class="num">2</b><br><b>Call it with GET</b> from your app with fetch, axios, requests, curl or any HTTP client. No headers or keys are required.</li>
  <li><b class="num">3</b><br><b>Read the JSON response.</b> Successful calls return HTTP 200 with the data. Errors return <code>{ "error": "message" }</code>.</li>
</ol>
<pre><button class="copy" onclick="copyText(this.parentElement.innerText, this)">Copy</button><code><span class="c">// Try it right now in any browser console</span>
<span class="k">const</span> res = <span class="k">await</span> fetch(<span class="s">'{{BASE}}/api/search?q=lofi&amp;limit=3'</span>)
<span class="k">const</span> data = <span class="k">await</span> res.json()
console.log(data.results[0].title)</code></pre>

<h2 id="endpoints">Endpoints</h2>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/search</span></div>
  <div class="desc">Search SoundCloud for tracks, artists, albums or playlists.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>q</code> required</td><td>Search query</td></tr>
  <tr><td><code>type</code></td><td>tracks (default), users, albums or playlists</td></tr>
  <tr><td><code>limit</code></td><td>Results per call, 1 to 50, default 20</td></tr>
  <tr><td><code>offset</code></td><td>Pagination offset</td></tr></table>
  <a class="try" href="{{BASE}}/api/search?q=lofi&limit=3" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/resolve</span></div>
  <div class="desc">Turn any SoundCloud URL into full data. Works for tracks, artist profiles and playlists.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>url</code> required</td><td>Any soundcloud.com URL</td></tr></table>
  <a class="try" href="{{BASE}}/api/resolve?url=https://soundcloud.com/coldplay/viva-la-vida" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/track</span></div>
  <div class="desc">Full track details: title, artist, description, genre, tags, artwork, durations, play, like, repost and comment counts, license, release date, label and publisher metadata.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> required</td><td>Numeric track id</td></tr></table>
  <a class="try" href="{{BASE}}/api/track?id=2444399448" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/track/comments</span>&nbsp;<span class="method">GET</span><span class="path">/api/track/related</span></div>
  <div class="desc">Comments with authors and timestamps, plus related tracks for building a queue.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> required</td><td>Numeric track id</td></tr>
  <tr><td><code>limit</code></td><td>1 to 50</td></tr></table>
  <a class="try" href="{{BASE}}/api/track/related?id=2444399448&limit=5" target="_blank">Try related live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/stream</span></div>
  <div class="desc">Playable stream URL plus every available transcoding with protocol, preset, quality and mime type. Most tracks are HLS. Official label uploads can be DRM encrypted, those return a clear error.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> required</td><td>Numeric track id</td></tr></table>
  <a class="try" href="{{BASE}}/api/stream?id=2444399448" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/waveform</span></div>
  <div class="desc">Waveform sample array for rendering a seekable waveform, typically 1800 values from 0 to 100.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> required</td><td>Numeric track id</td></tr></table>
  <a class="try" href="{{BASE}}/api/waveform?id=2444399448" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/artist</span></div>
  <div class="desc">Full artist profile: name, username, bio, city, country, avatar and banner images, verified and pro badges, follower, track, playlist and like counts.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> or <code>url</code> required</td><td>Numeric artist id or profile URL</td></tr></table>
  <a class="try" href="{{BASE}}/api/artist?url=https://soundcloud.com/coldplay" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/artist/tracks</span>&nbsp;<span class="method">GET</span><span class="path">/api/artist/top</span></div>
  <div class="desc">Artist uploads with pagination, or their top tracks.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> or <code>url</code> required</td><td>Numeric artist id or profile URL</td></tr>
  <tr><td><code>limit</code> <code>offset</code></td><td>Pagination</td></tr></table>
  <a class="try" href="{{BASE}}/api/artist/top?id=36531414&limit=5" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/artist/playlists</span>&nbsp;<span class="method">GET</span><span class="path">/api/artist/likes</span></div>
  <div class="desc">Albums and playlists of an artist returned separately, plus their liked tracks.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> or <code>url</code> required</td><td>Numeric artist id or profile URL</td></tr></table>
  <a class="try" href="{{BASE}}/api/artist/playlists?id=36531414" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/playlist</span></div>
  <div class="desc">Full album or playlist including its track list, artwork, duration and set type.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> required</td><td>Numeric playlist id</td></tr></table>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/lyrics</span>&nbsp;<span class="method">GET</span><span class="path">/api/lyrics/search</span></div>
  <div class="desc">Plain and synced LRC lyrics from lrclib. Synced lyrics carry timestamps like [01:22.50] so you can highlight lines in real time.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>track</code> required</td><td>Song title</td></tr>
  <tr><td><code>artist</code> required on /api/lyrics</td><td>Artist name</td></tr>
  <tr><td><code>album</code> <code>duration</code></td><td>Optional hints that improve matching</td></tr></table>
  <a class="try" href="{{BASE}}/api/lyrics?track=Yellow&artist=Coldplay" target="_blank">Try it live &#8599;</a>
</div>

<div class="card">
  <div class="ep"><span class="method">GET</span><span class="path">/api/player</span></div>
  <div class="desc">Everything a music player needs in one call: track, artist, stream URL, waveform, plain and synced lyrics, and related tracks for the queue. Sections that are unavailable come back as null instead of failing the request. /api/enrich is an alias.</div>
  <table><tr><th>Param</th><th>Description</th></tr>
  <tr><td><code>id</code> or <code>url</code> required</td><td>Numeric track id or SoundCloud track URL</td></tr></table>
  <a class="try" href="{{BASE}}/api/player?id=2444399448" target="_blank">Try it live &#8599;</a>
</div>

<h2 id="responses">Response shapes</h2>
<p class="sub" style="font-size:14px">All responses are JSON. This is the shape of the player response, the richest one:</p>
<pre><code>{
  <span class="k">"track"</span>: { <span class="k">"id"</span>, <span class="k">"title"</span>, <span class="k">"artist"</span>: { <span class="k">"id"</span>, <span class="k">"username"</span>, <span class="k">"name"</span>, <span class="k">"avatar"</span> }, <span class="k">"artwork"</span>, <span class="k">"artworkHd"</span>,
           <span class="k">"durationMs"</span>, <span class="k">"genre"</span>, <span class="k">"tags"</span>, <span class="k">"plays"</span>, <span class="k">"likes"</span>, <span class="k">"reposts"</span>, <span class="c">...</span> },
  <span class="k">"artist"</span>: { <span class="k">"id"</span>, <span class="k">"name"</span>, <span class="k">"bio"</span>, <span class="k">"city"</span>, <span class="k">"country"</span>, <span class="k">"followers"</span>, <span class="k">"tracks"</span>, <span class="k">"verified"</span>, <span class="c">...</span> },
  <span class="k">"stream"</span>: { <span class="k">"url"</span>, <span class="k">"protocol"</span>, <span class="k">"mimeType"</span>, <span class="k">"preset"</span>, <span class="k">"quality"</span>, <span class="k">"transcodings"</span>: [<span class="c">...</span>] },
  <span class="k">"waveform"</span>: { <span class="k">"samples"</span>: [<span class="n">0</span>, <span class="n">22</span>, <span class="n">117</span>, <span class="c">...</span>] },
  <span class="k">"lyrics"</span>: { <span class="k">"found"</span>: <span class="n">true</span>, <span class="k">"plain"</span>, <span class="k">"synced"</span>: <span class="s">"[00:35.66] Look at the stars..."</span> },
  <span class="k">"related"</span>: [ <span class="c">up to 10 tracks for your queue</span> ]
}</code></pre>

<h2 id="lyrics">Live and synced lyrics</h2>
<p class="sub" style="font-size:14px">/api/lyrics returns two formats. <code>plain</code> is the full text, ready to display at once. <code>synced</code> is LRC format where every line starts with a timestamp, so you can build karaoke style live lyrics:</p>
<pre><button class="copy" onclick="copyText(this.parentElement.innerText, this)">Copy</button><code>[00:12.30] First line of the song
[00:16.85] Second line of the song
[00:21.40] Third line of the song</code></pre>

<h2 id="web">Implementing in a web app</h2>
<p class="sub" style="font-size:14px">CORS is open, so you can call Flute directly from browser JavaScript with no backend of your own:</p>
<pre><button class="copy" onclick="copyText(this.parentElement.innerText, this)">Copy</button><code><span class="k">const</span> API = <span class="s">'{{BASE}}'</span>

<span class="c">// Search and render a result list</span>
<span class="k">async function</span> search(q) {
  <span class="k">const</span> { results } = <span class="k">await</span> fetch(API + <span class="s">'/api/search?q='</span> + encodeURIComponent(q)).then(r =&gt; r.json())
  <span class="k">return</span> results.map(t =&gt; ({ id: t.id, label: t.title, by: t.artist.name, art: t.artworkHd }))
}</code></pre>

<h2 id="player">Building a music player with live lyrics</h2>
<p class="sub" style="font-size:14px">One call to /api/player gives you the audio URL, metadata and synced lyrics. Streams are HLS, so in browsers pair the audio URL with hls.js (Safari plays HLS natively):</p>
<pre><button class="copy" onclick="copyText(this.parentElement.innerText, this)">Copy</button><code><span class="k">const</span> API = <span class="s">'{{BASE}}'</span>

<span class="c">// 1. Load everything in one request</span>
<span class="k">const</span> data = <span class="k">await</span> fetch(API + <span class="s">'/api/player?id=2444399448'</span>).then(r =&gt; r.json())

<span class="c">// 2. Play the audio (HLS via hls.js in browsers)</span>
<span class="k">const</span> audio = <span class="k">new</span> Audio()
<span class="k">if</span> (Hls.isSupported()) {
  <span class="k">const</span> hls = <span class="k">new</span> Hls()
  hls.loadSource(data.stream.url)
  hls.attachMedia(audio)
} <span class="k">else</span> {
  audio.src = data.stream.url
}
audio.play()

<span class="c">// 3. Parse LRC lyrics into timed lines</span>
<span class="k">function</span> parseLrc(synced) {
  <span class="k">return</span> synced.split(<span class="s">'\\n'</span>).map(line =&gt; {
    <span class="k">const</span> m = line.match(<span class="s">/\\[(\\d+):(\\d+(?:\\.\\d+)?)\\](.*)/</span>)
    <span class="k">return</span> m ? { time: (+m[1]) * 60 + (+m[2]), text: m[3].trim() } : <span class="n">null</span>
  }).filter(Boolean)
}

<span class="k">const</span> lines = data.lyrics?.synced ? parseLrc(data.lyrics.synced) : []

<span class="c">// 4. Highlight the active line while playing</span>
audio.addEventListener(<span class="s">'timeupdate'</span>, () =&gt; {
  <span class="k">const</span> active = lines.filter(l =&gt; l.time &lt;= audio.currentTime).pop()
  lyricElement.textContent = active ? active.text : <span class="s">''</span>
})

<span class="c">// 5. Draw the waveform on any canvas</span>
data.waveform.samples.forEach((v, i) =&gt; {
  ctx.fillRect(i * 2, 50 - v / 4, 1, v / 2)
})</code></pre>

<h2 id="discord">Implementing in a Discord bot</h2>
<p class="sub" style="font-size:14px">Flute is plain HTTP, so it works in any Discord library. Example slash command with discord.js v14 that replies with a rich embed and lyrics:</p>
<pre><button class="copy" onclick="copyText(this.parentElement.innerText, this)">Copy</button><code><span class="k">import</span> { SlashCommandBuilder, EmbedBuilder } <span class="k">from</span> <span class="s">'discord.js'</span>

<span class="k">const</span> API = <span class="s">'{{BASE}}'</span>

<span class="k">export const</span> data = <span class="k">new</span> SlashCommandBuilder()
  .setName(<span class="s">'song'</span>)
  .setDescription(<span class="s">'Get song info and lyrics'</span>)
  .addStringOption(o =&gt; o.setName(<span class="s">'query'</span>).setDescription(<span class="s">'Song to search'</span>).setRequired(<span class="n">true</span>))

<span class="k">export async function</span> execute(interaction) {
  <span class="k">const</span> q = interaction.options.getString(<span class="s">'query'</span>)
  <span class="k">const</span> { results } = <span class="k">await</span> fetch(API + <span class="s">'/api/search?q='</span> + encodeURIComponent(q) + <span class="s">'&amp;limit=1'</span>).then(r =&gt; r.json())
  <span class="k">if</span> (!results.length) <span class="k">return</span> interaction.reply(<span class="s">'No results'</span>)

  <span class="k">const</span> p = <span class="k">await</span> fetch(API + <span class="s">'/api/player?id='</span> + results[0].id).then(r =&gt; r.json())

  <span class="k">const</span> embed = <span class="k">new</span> EmbedBuilder()
    .setTitle(p.track.title)
    .setURL(p.track.permalink)
    .setDescription(<span class="s">'by **'</span> + p.track.artist.name + <span class="s">'**'</span>)
    .setThumbnail(p.track.artworkHd)
    .addFields(
      { name: <span class="s">'Plays'</span>, value: String(p.track.plays), inline: <span class="n">true</span> },
      { name: <span class="s">'Duration'</span>, value: Math.floor(p.track.durationMs / 60000) + <span class="s">' min'</span>, inline: <span class="n">true</span> }
    )
  <span class="k">if</span> (p.lyrics?.plain) embed.addFields({ name: <span class="s">'Lyrics'</span>, value: p.lyrics.plain.slice(0, 1000) })

  <span class="k">await</span> interaction.reply({ embeds: [embed] })
}</code></pre>
<p class="sub" style="font-size:13.5px">For voice playback, take <code>player.stream.url</code> and pass it to your audio pipeline, for example <code>@discordjs/voice</code> with <code>createAudioResource(url)</code>. The same endpoints work from discord.py, discord.go or any other library.</p>

<h2 id="python">Python and anything else</h2>
<p class="sub" style="font-size:14px">Any language that speaks HTTP can use Flute. Python example:</p>
<pre><button class="copy" onclick="copyText(this.parentElement.innerText, this)">Copy</button><code><span class="k">import</span> requests

API = <span class="s">'{{BASE}}'</span>

results = requests.get(f<span class="s">'{API}/api/search'</span>, params={<span class="s">'q'</span>: <span class="s">'coldplay'</span>, <span class="s">'limit'</span>: 5}).json()[<span class="s">'results'</span>]
player = requests.get(f<span class="s">'{API}/api/player'</span>, params={<span class="s">'id'</span>: results[0][<span class="s">'id'</span>]}).json()

print(player[<span class="s">'track'</span>][<span class="s">'title'</span>])
print(player[<span class="s">'lyrics'</span>][<span class="s">'synced'</span>][:<span class="n">200</span>])</code></pre>
<p class="sub" style="font-size:13.5px">The API is plain REST and JSON, so the same pattern applies to mobile apps, desktop software, game mods, Telegram bots, CLI tools and anything else with an HTTP client.</p>

<h2 id="caching">Caching and limits</h2>
<div class="grid">
  <div class="mini"><h4>Edge CDN caching</h4><p>Every response carries s-maxage headers. Popular requests are served from the CDN in milliseconds without touching the origin.</p></div>
  <div class="mini"><h4>Server memory caching</h4><p>Identical requests inside the cache window return instantly, and concurrent duplicates share one upstream call.</p></div>
  <div class="mini"><h4>Be kind</h4><p>There is no hard rate limit, but cache results on your side too and avoid hammering identical requests in tight loops.</p></div>
  <div class="mini"><h4>Stream URLs expire</h4><p>Stream links are signed and last roughly an hour. Fetch a fresh stream when playback fails.</p></div>
</div>

<h2 id="errors">Errors</h2>
<p class="sub" style="font-size:14px">Failures return a JSON error with a meaningful HTTP status:</p>
<pre><code>HTTP 404  { <span class="k">"error"</span>: <span class="s">"Route not found"</span> }
HTTP 500  { <span class="k">"error"</span>: <span class="s">"Missing id parameter"</span> }
HTTP 500  { <span class="k">"error"</span>: <span class="s">"Track streams are DRM encrypted and cannot be played"</span> }</code></pre>

</main>
</div>
<footer class="site">
  <span class="credit">FLUTE API</span>
  <span>Made by <b>Ayle</b>, provided by <b>AeroX Development</b></span>
  <span><a href="{{BASE}}/api/health">Health</a> &middot; <a href="{{BASE}}/api">JSON endpoint index</a></span>
</footer>
<script>
function copyText(text, btn) {
  const clean = text.replace(/^Copy\\n/, '')
  navigator.clipboard.writeText(clean.trim()).then(() => {
    const old = btn.textContent
    btn.textContent = 'Copied'
    setTimeout(() => { btn.textContent = old }, 1200)
  })
}
</script>
</body>
</html>`
