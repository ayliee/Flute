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
  --bg: #0b0f14;
  --panel: #111823;
  --panel2: #0e141d;
  --border: #1e2a3a;
  --text: #e6edf5;
  --muted: #8b98a9;
  --accent: #2dd4bf;
  --accent2: #f97316;
  --code: #0a0e13;
  --get: #22c55e;
  --radius: 10px;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { background: var(--bg); color: var(--text); font: 15px/1.65 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { display: flex; max-width: 1200px; margin: 0 auto; }
nav { width: 230px; flex-shrink: 0; position: sticky; top: 0; height: 100vh; overflow-y: auto; padding: 28px 18px; border-right: 1px solid var(--border); }
nav .logo { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 20px; margin-bottom: 4px; }
nav .logo svg { width: 26px; height: 26px; }
nav .tag { font-size: 11.5px; color: var(--muted); margin-bottom: 22px; }
nav a.item { display: block; padding: 6px 10px; border-radius: 7px; color: var(--muted); font-size: 13.5px; margin-bottom: 1px; }
nav a.item:hover { background: var(--panel); color: var(--text); text-decoration: none; }
nav .group { font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin: 16px 0 6px; padding-left: 10px; }
main { flex: 1; min-width: 0; padding: 42px 40px 80px; }
h1 { font-size: 34px; line-height: 1.2; margin-bottom: 10px; }
h2 { font-size: 22px; margin: 46px 0 14px; padding-top: 10px; }
h3 { font-size: 16.5px; margin: 24px 0 8px; }
p.sub { color: var(--muted); font-size: 16px; max-width: 640px; }
.pills { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0; }
.pill { font-size: 12.5px; padding: 4px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--panel); color: var(--muted); }
.pill b { color: var(--accent); font-weight: 600; }
.basebox { display: flex; align-items: center; gap: 10px; background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 14px; margin: 18px 0; max-width: 640px; }
.basebox code { flex: 1; font-size: 14px; color: var(--accent); overflow-x: auto; white-space: nowrap; }
button.copy { background: var(--panel2); color: var(--text); border: 1px solid var(--border); border-radius: 7px; padding: 5px 12px; font-size: 12.5px; cursor: pointer; }
button.copy:hover { border-color: var(--accent); color: var(--accent); }
.card { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px 20px; margin: 14px 0; }
.ep { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 6px; }
.method { background: rgba(34,197,94,.12); color: var(--get); font-weight: 700; font-size: 11.5px; padding: 3px 9px; border-radius: 6px; letter-spacing: .05em; }
.path { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 14.5px; font-weight: 600; }
.desc { color: var(--muted); font-size: 13.5px; margin-bottom: 10px; }
table { width: 100%; border-collapse: collapse; font-size: 13.5px; margin: 8px 0; }
th { text-align: left; color: var(--muted); font-weight: 600; padding: 6px 10px; border-bottom: 1px solid var(--border); }
td { padding: 6px 10px; border-bottom: 1px solid var(--border); vertical-align: top; }
td code, p code, li code { background: var(--code); border: 1px solid var(--border); padding: 1px 6px; border-radius: 5px; font-size: 12.5px; color: var(--accent); }
pre { background: var(--code); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; overflow-x: auto; font-size: 13px; line-height: 1.6; margin: 10px 0; position: relative; }
pre code { background: none; border: none; padding: 0; color: #cbd5e1; font-size: 13px; }
pre .copy { position: absolute; top: 8px; right: 8px; }
.try { font-size: 12.5px; display: inline-block; margin-top: 4px; }
.k { color: #7dd3fc; } .s { color: #86efac; } .c { color: #64748b; } .n { color: #fdba74; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin: 14px 0; }
.mini { background: var(--panel2); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }
.mini h4 { font-size: 14px; margin-bottom: 4px; }
.mini p { font-size: 13px; color: var(--muted); }
ol.steps { padding-left: 22px; margin: 10px 0; }
ol.steps li { margin-bottom: 10px; }
.credits { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; }
.profile { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.profile img.avatar { width: 84px; height: 84px; border-radius: 50%; border: 2px solid var(--border); background: var(--panel2); }
.profile .who p { margin: 0; }
.profile .name { font-size: 17px; font-weight: 700; }
.profile .handle { color: var(--muted); font-size: 13.5px; }
.profile .statusline { display: flex; align-items: center; gap: 7px; color: var(--muted); font-size: 13px; margin-top: 5px; }
.dot { width: 9px; height: 9px; border-radius: 50%; background: #6b7280; display: inline-block; }
.dot.online { background: #22c55e; }
.dot.idle { background: #f59e0b; }
.dot.dnd { background: #ef4444; }
.clan { font-size: 11px; font-weight: 700; color: var(--accent); border: 1px solid var(--border); border-radius: 5px; padding: 1px 6px; margin-left: 6px; }
.sources { color: var(--muted); font-size: 13.5px; margin-top: 14px; }
footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid var(--border); color: var(--muted); font-size: 13px; }
@media (max-width: 860px) {
  nav { display: none; }
  main { padding: 26px 18px 60px; }
}
</style>
</head>
<body>
<div class="wrap">
<nav>
  <div class="logo">
    <svg viewBox="0 0 24 24" fill="none"><path d="M3 21L21 3M14 4c3 1 5 3 6 6M17 3c2 1 3 2 4 4" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round"/><circle cx="7.5" cy="16.5" r="1.4" fill="#f97316"/><circle cx="10.5" cy="13.5" r="1.4" fill="#f97316"/></svg>
    Flute
  </div>
  <div class="tag">SoundCloud music API with lyrics</div>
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
  <a class="item" href="#credits">Credits</a>
</nav>
<main>

<h1 id="overview">Flute API</h1>
<p class="sub">Free SoundCloud music API with live and synced lyrics. Search tracks and artists, fetch full metadata, resolve stream URLs, render waveforms and display time synced lyrics from lrclib. Pure JSON over HTTP, open CORS, no API key.</p>

<div class="pills">
  <span class="pill"><b>GET</b> only REST</span>
  <span class="pill"><b>Open</b> CORS, use from any browser</span>
  <span class="pill"><b>Free</b> no key, no signup</span>
  <span class="pill"><b>Cached</b> edge CDN plus memory</span>
  <span class="pill"><b>Synced</b> LRC lyrics included</span>
</div>

<div class="basebox">
  <code id="base">{{BASE}}</code>
  <button class="copy" onclick="copyText('{{BASE}}', this)">Copy</button>
</div>
<p class="sub" style="font-size:13.5px">Every endpoint below is relative to this base URL. Send plain GET requests, read JSON back.</p>

<h2 id="quickstart">Quick start</h2>
<ol class="steps">
  <li><b>Pick any endpoint</b> from the list below, for example <code>/api/search?q=lofi</code></li>
  <li><b>Call it with GET</b> from your app with fetch, axios, requests, curl or any HTTP client. No headers or keys are required.</li>
  <li><b>Read the JSON response.</b> Successful calls return HTTP 200 with the data. Errors return <code>{ "error": "message" }</code>.</li>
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
  <span class="k">return</span> synced.split(<span class="s">'\n'</span>).map(line =&gt; {
    <span class="k">const</span> m = line.match(<span class="s">/\[(\d+):(\d+(?:\.\d+)?)\](.*)/</span>)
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

<h2 id="credits">Credits</h2>
<div class="card credits">
  <div class="profile">
    <a href="https://discord.com/users/544047377540186114" target="_blank">
      <img class="avatar" id="creatorAvatar" src="https://cdn.discordapp.com/avatars/544047377540186114/c430d8b11fab6bb1d2f0f4fcef0f1e76.png?size=128" alt="Discord avatar of the creator">
    </a>
    <div class="who">
      <p class="name"><a href="https://discord.com/users/544047377540186114" target="_blank" id="creatorName">discord.com/users/544047377540186114</a><span class="clan" id="creatorClan" hidden></span></p>
      <p class="handle" id="creatorHandle">The creator of Flute</p>
      <p class="statusline"><span class="dot" id="creatorDot"></span><span id="creatorStatus">Live Discord presence loads from the Lanyard API</span></p>
    </div>
  </div>
  <p class="sources">Lyrics provided by <a href="https://lrclib.net" target="_blank">lrclib.net</a>. Music data from SoundCloud. Live presence from <a href="https://lanyard.rest" target="_blank">Lanyard</a>. For personal, educational and research purposes.</p>
</div>

<footer>
  Flute API &middot; <a href="{{BASE}}/api/health">Health</a> &middot; <a href="{{BASE}}/api">JSON endpoint index</a>
</footer>

</main>
</div>
<script>
function copyText(text, btn) {
  const clean = text.replace(/^Copy\\n/, '')
  navigator.clipboard.writeText(clean.trim()).then(() => {
    const old = btn.textContent
    btn.textContent = 'Copied'
    setTimeout(() => { btn.textContent = old }, 1200)
  })
}

fetch('/api/credits')
  .then(r => r.json())
  .then(c => {
    const u = c.creator
    if (!u || !u.live) return
    if (u.avatar) document.getElementById('creatorAvatar').src = u.avatar
    if (u.displayName) document.getElementById('creatorName').textContent = u.displayName
    if (u.username) document.getElementById('creatorHandle').textContent = '@' + u.username + ' on Discord, creator of Flute'
    if (u.clan) {
      const clan = document.getElementById('creatorClan')
      clan.textContent = u.clan
      clan.hidden = false
    }
    if (u.status) {
      document.getElementById('creatorDot').className = 'dot ' + u.status
      document.getElementById('creatorStatus').textContent = u.status + ' on Discord right now, presence via the Lanyard API'
    }
  })
  .catch(() => {})
</script>
</body>
</html>`
