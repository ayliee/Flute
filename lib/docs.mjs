// Self contained documentation page for Flute. Drop in as lib/docs.mjs
// Endpoints are data: add one here and the nav, filter and tester follow.

const P = (name, desc, value = '', opts = {}) => ({ name, desc, value, ...opts })

const TRACK = '2444399448'
const ARTIST = '36531414'

const limit = (def) => P('limit', `1 to 50, default ${def}`, '5')
const cursor = P('cursor', 'Value of "cursor" from the previous page')
const trackId = P('id', 'Numeric track id', TRACK, { required: true })
const artist = [
  P('id', 'Numeric artist id (this or url)', ARTIST),
  P('url', 'Profile URL (this or id)')
]

const GROUPS = [
  { name: 'Discover', items: [
    { path: '/api/search', desc: 'Search tracks, users, albums or playlists.', returns: '{ query, type, results[] }', cache: '10 min',
      params: [P('q', 'Search text', 'lofi', { required: true }), P('type', 'What to search', 'tracks', { options: ['tracks', 'users', 'albums', 'playlists'] }), limit(20), P('offset', '0 to 5000', '0')] },
    { path: '/api/resolve', desc: 'Turn a SoundCloud link into data.', returns: '{ kind, id, track | artist | playlist }', cache: '30 min',
      params: [P('url', 'https://soundcloud.com/... link', 'https://soundcloud.com/coldplay', { required: true })] }
  ] },
  { name: 'Tracks', items: [
    { path: '/api/track', desc: 'Full track details.', returns: '{ track }', cache: '30 min', params: [trackId] },
    { path: '/api/track/comments', desc: 'Comments with authors and positions.', returns: '{ comments[], next, cursor }', cache: '5 min', params: [trackId, limit(20), cursor] },
    { path: '/api/track/related', desc: 'Similar tracks, useful for a queue.', returns: '{ tracks[] }', cache: '15 min', params: [trackId, limit(10)] },
    { path: '/api/stream', desc: 'Signed stream URL. Check "preview": true means a short clip, not the full song.', returns: '{ stream: { url, preview, protocol, mimeType, preset, quality, durationMs, transcodings[] } }', cache: '5 min', params: [trackId] },
    { path: '/api/waveform', desc: 'Samples for drawing a seek bar. Values run from 0 to "height".', returns: '{ trackId, width, height, samples[] }', cache: '1 day', params: [trackId] }
  ] },
  { name: 'Artists', items: [
    { path: '/api/artist', desc: 'Artist profile.', returns: '{ artist }', cache: '6 hours', params: artist },
    { path: '/api/artist/tracks', desc: 'Uploads, newest first.', returns: '{ tracks[], next, cursor }', cache: '30 min', params: [...artist, limit(20), cursor] },
    { path: '/api/artist/top', desc: 'Most popular tracks.', returns: '{ tracks[] }', cache: '30 min', params: [...artist, limit(10)] },
    { path: '/api/artist/playlists', desc: 'Albums and playlists, split apart.', returns: '{ albums[], playlists[], next, cursor }', cache: '30 min', params: [...artist, limit(20), cursor] },
    { path: '/api/artist/likes', desc: 'Liked tracks.', returns: '{ tracks[], next, cursor }', cache: '15 min', params: [...artist, limit(20), cursor] }
  ] },
  { name: 'Playlists', items: [
    { path: '/api/playlist', desc: 'An album or playlist with its tracks.', returns: '{ playlist: { ..., tracks[] } }', cache: '30 min', params: [P('id', 'Numeric playlist id', '', { required: true })] }
  ] },
  { name: 'Lyrics', items: [
    { path: '/api/lyrics', desc: 'Plain and time synced lyrics from LRCLIB.', returns: '{ found, id, trackName, artistName, albumName, duration, instrumental, plain, synced }', cache: '1 day (misses 5 min)',
      params: [P('track', 'Song title', 'Yellow', { required: true }), P('artist', 'Artist name', 'Coldplay', { required: true }), P('album', 'Narrows the match'), P('duration', 'Length in seconds')] },
    { path: '/api/lyrics/search', desc: 'All LRCLIB matches. Give at least a track title.', returns: '{ lyrics[] }', cache: '6 hours',
      params: [P('track', 'Song title', 'Yellow', { required: true }), P('artist', 'Artist name', 'Coldplay'), P('album', 'Album name')] }
  ] },
  { name: 'Player', items: [
    { path: '/api/player', desc: 'Track, artist, stream, waveform, lyrics and related tracks in one call. A failed part is null and listed in "errors". /api/enrich is an alias.', returns: '{ track, artist, stream, waveform, lyrics, related[], partial?, errors? }', cache: '5 min (partial 1 min)',
      params: [P('id', 'Numeric track id (this or url)', TRACK), P('url', 'Track URL (this or id)')] }
  ] },
  { name: 'Service', items: [
    { path: '/api/health', desc: 'Health check and cache size. Also at /health.', returns: '{ ok, name, cache: { entries, pending } }', cache: 'never', params: [] },
    { path: '/api', desc: 'Machine readable endpoint list.', returns: '{ name, description, docs, endpoints[] }', cache: '1 day', params: [] }
  ] }
]

const ERRORS = [
  [400, 'A parameter is missing or invalid'],
  [403, 'The stream is DRM protected'],
  [404, 'No such route, track, stream or waveform'],
  [405, 'Only GET, HEAD and OPTIONS are accepted'],
  [429, 'Flute or upstream rate limit reached. Wait for the Retry-After header, then retry'],
  [502, 'SoundCloud or LRCLIB failed'],
  [504, 'SoundCloud or LRCLIB timed out'],
  [500, 'Unexpected server error']
]

function samples(base) {
  return {
    quick: [
      ['curl', String.raw`curl '${base}/api/search?q=lofi&limit=3'`],
      ['JavaScript', String.raw`const res = await fetch('${base}/api/search?q=lofi&limit=3')
const data = await res.json()
if (!res.ok) throw new Error(data.error)
console.log(data.results.map(t => t.title))`],
      ['Python', String.raw`import requests

res = requests.get('${base}/api/search', params={'q': 'lofi', 'limit': 3}, timeout=20)
res.raise_for_status()
for track in res.json()['results']:
    print(track['title'])`]
    ],
    player: [['Browser (ES module)', String.raw`// Page needs: <audio controls></audio> <p id="line"></p>
import Hls from 'https://cdn.jsdelivr.net/npm/hls.js@1/+esm'

const API = '${base}'
const audio = document.querySelector('audio')
const line = document.querySelector('#line')
let hls

export async function load(id) {
  const res = await fetch(API + '/api/player?id=' + id)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  if (!data.stream) throw new Error(data.errors?.stream ?? 'No playable stream')

  hls?.destroy()
  if (data.stream.protocol === 'hls' && Hls.isSupported()) {
    hls = new Hls()
    hls.loadSource(data.stream.url)
    hls.attachMedia(audio)
  } else {
    audio.src = data.stream.url
  }

  const lines = parseLrc(data.lyrics?.synced)
  audio.ontimeupdate = () => {
    line.textContent = lines.findLast(l => l.time <= audio.currentTime)?.text ?? ''
  }
}

function parseLrc(text) {
  return (text ?? '').split('\n').flatMap(row => {
    const m = row.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)/)
    return m ? [{ time: m[1] * 60 + Number(m[2]), text: m[3].trim() }] : []
  })
}`]],
    discord: [['discord.js v14', String.raw`import { SlashCommandBuilder, EmbedBuilder } from 'discord.js'

const API = '${base}'

async function flute(path, params) {
  const url = API + path + '?' + new URLSearchParams(params)
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  return data
}

export const data = new SlashCommandBuilder()
  .setName('song')
  .setDescription('Song info and lyrics')
  .addStringOption(o => o.setName('query').setDescription('Song to search').setRequired(true))

export async function execute(interaction) {
  // Without this Discord drops the interaction after 3 seconds
  await interaction.deferReply()
  try {
    const q = interaction.options.getString('query')
    const { results } = await flute('/api/search', { q, limit: 1 })
    if (!results.length) return interaction.editReply('No results.')

    const { track, lyrics } = await flute('/api/player', { id: results[0].id })
    const embed = new EmbedBuilder()
      .setTitle(track.title.slice(0, 256))
      .setURL(track.permalink)
      .setDescription('by ' + track.artist.name + ' on SoundCloud')
      .setThumbnail(track.artworkHd)
    if (lyrics?.plain) embed.addFields({ name: 'Lyrics', value: lyrics.plain.slice(0, 1024) })

    await interaction.editReply({ embeds: [embed] })
  } catch (err) {
    await interaction.editReply('Could not load that song: ' + err.message)
  }
}`]]
  }
}

const esc = (value) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const slug = (path) => 'ep' + path.replace(/\//g, '-')

function field(p) {
  const control = p.options
    ? `<select name="${p.name}">${p.options.map(o => `<option${o === p.value ? ' selected' : ''}>${o}</option>`).join('')}</select>`
    : `<input name="${p.name}" value="${esc(p.value)}" autocomplete="off" spellcheck="false"${p.required ? ' required' : ''}>`
  return `<label><span><code>${p.name}</code>${p.required ? '<b>required</b>' : ''}<small>${esc(p.desc)}</small></span>${control}</label>`
}

function endpoint(e) {
  return `<details class="ep" id="${slug(e.path)}" data-find="${esc((e.path + ' ' + e.desc).toLowerCase())}">
<summary><span class="get">GET</span><code>${e.path}</code><span class="what">${esc(e.desc)}</span></summary>
<div class="body">
<p>${esc(e.desc)}</p>
<p class="meta">Returns <code>${esc(e.returns)}</code><br>Edge cache: ${e.cache}</p>
<form data-path="${e.path}">
${e.params.map(field).join('\n')}
<div class="actions"><button class="primary">Send</button><button type="button" data-copy-url>Copy URL</button><span class="status" role="status"></span></div>
</form>
<pre class="out" hidden></pre>
</div>
</details>`
}

function tabs(list) {
  const buttons = list.length > 1
    ? list.map(([name], i) => `<button type="button" aria-pressed="${i === 0}" data-tab="${i}">${name}</button>`).join('')
    : `<span>${list[0][0]}</span>`
  return `<div class="code"><div class="bar">${buttons}<button type="button" class="copy">Copy</button></div>
${list.map(([, code], i) => `<pre data-pane="${i}"${i ? ' hidden' : ''}><code>${esc(code)}</code></pre>`).join('')}</div>`
}

const CSS = `
:root{--bg:#fbfbfa;--panel:#fff;--text:#1c1c1a;--dim:#6b6b66;--line:#e6e6e1;--accent:#c2410c;--code:#f4f4f1}
:root[data-theme=dark]{--bg:#111110;--panel:#181817;--text:#ececea;--dim:#9a9a94;--line:#2b2b29;--accent:#fb8a4c;--code:#1d1d1b}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:72px}
body{background:var(--bg);color:var(--text);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px}
a{color:inherit;text-underline-offset:3px}
header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;height:56px;padding:0 20px;background:var(--bg);border-bottom:1px solid var(--line)}
header strong{font-size:16px}header span{color:var(--dim);font-size:13px}
header .theme{margin-left:auto}
button,input,select{font:inherit;font-size:13px;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:6px 10px}
button{cursor:pointer}button:hover{border-color:var(--dim)}
button.primary{background:var(--accent);border-color:var(--accent);color:var(--bg);font-weight:600}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.layout{display:grid;grid-template-columns:220px minmax(0,760px);gap:48px;justify-content:center;padding:0 20px}
nav{position:sticky;top:56px;align-self:start;height:calc(100vh - 56px);overflow-y:auto;padding:24px 0}
nav input{width:100%;margin-bottom:12px}
nav h4{font-size:12px;font-weight:600;color:var(--dim);margin:16px 0 4px}
nav a{display:block;text-decoration:none;font-size:13px;padding:2px 0;color:var(--text)}
nav a:hover{color:var(--accent)}
main{padding:32px 0 96px;min-width:0}
h1{font-size:32px;line-height:1.2;letter-spacing:-.02em;margin-bottom:8px}
h2{font-size:20px;letter-spacing:-.01em;margin:48px 0 12px}
h3{font-size:13px;font-weight:600;color:var(--dim);margin:24px 0 8px}
p{margin-bottom:12px}.lead{color:var(--dim);font-size:16px;max-width:60ch}
ul{padding-left:20px;margin-bottom:12px}
.base{display:flex;gap:8px;align-items:center;margin:20px 0}
.base code{flex:1;background:var(--code);border:1px solid var(--line);border-radius:6px;padding:8px 12px;overflow-x:auto;white-space:nowrap}
.ep{background:var(--panel);border:1px solid var(--line);border-radius:8px;margin-bottom:8px}
summary{display:flex;gap:10px;align-items:baseline;padding:10px 14px;cursor:pointer;list-style:none}
summary::-webkit-details-marker{display:none}
.get{font:600 11px ui-monospace,monospace;color:var(--accent)}
.what{color:var(--dim);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
details[open] .what{display:none}
.body{border-top:1px solid var(--line);padding:14px}
.meta{font-size:13px;color:var(--dim)}
label{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}
label small{display:block;color:var(--dim);font-size:12px}
label b{margin-left:8px;font-size:11px;font-weight:600;color:var(--accent)}
label input,label select{width:100%;min-width:0}
.actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px}
.status{font-size:12px;color:var(--dim)}
pre{background:var(--code);padding:14px;overflow:auto;line-height:1.55}
.out{margin-top:12px;max-height:360px;border-radius:6px;border:1px solid var(--line)}
.code{border:1px solid var(--line);border-radius:8px;overflow:hidden;margin:12px 0}
.bar{display:flex;gap:4px;align-items:center;padding:6px 8px;background:var(--panel);border-bottom:1px solid var(--line)}
.bar button{border-color:transparent;padding:3px 9px}
.bar button[aria-pressed=true]{background:var(--code);border-color:var(--line)}
.bar span{font-size:13px;color:var(--dim);padding:3px 4px}
.bar .copy{margin-left:auto}
table{width:100%;border-collapse:collapse;font-size:14px}
td{border-top:1px solid var(--line);padding:8px 8px 8px 0;vertical-align:top}
footer{margin-top:64px;padding-top:16px;border-top:1px solid var(--line);color:var(--dim);font-size:13px}
[hidden]{display:none!important}
@media(max-width:820px){
  .layout{grid-template-columns:minmax(0,1fr);gap:0;padding:0 14px}
  nav{position:static;height:auto;padding:16px 0 0}
  nav .links{display:none}
  header span{display:none}
  label{grid-template-columns:1fr;gap:4px}
}
`

// Runs in the browser. It is serialised into the page, so it uses nothing from above.
function client() {
  const $ = (selector, root = document) => root.querySelector(selector)
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
  const base = document.body.dataset.base

  function flash(button, text) {
    const before = button.dataset.label || (button.dataset.label = button.textContent)
    button.textContent = text
    setTimeout(() => { button.textContent = before }, 1200)
  }

  function copy(text, button) {
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(() => flash(button, 'Copied'), () => flash(button, 'Copy failed'))
  }

  // Long arrays such as waveform samples would bury the rest of the response
  function shorten(value) {
    if (Array.isArray(value)) {
      const head = value.slice(0, 6).map(shorten)
      return value.length > 6 ? [...head, '... ' + (value.length - 6) + ' more'] : head
    }
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shorten(v)]))
    }
    return value
  }

  function target(form) {
    const query = new URLSearchParams()
    for (const [key, value] of new FormData(form)) if (value.trim()) query.set(key, value.trim())
    const text = query.toString()
    return form.dataset.path + (text ? '?' + text : '')
  }

  document.addEventListener('submit', async (event) => {
    event.preventDefault()
    const form = event.target
    const status = $('.status', form)
    const out = form.nextElementSibling
    const send = $('.primary', form)
    send.disabled = true
    status.textContent = 'Loading...'
    const started = performance.now()
    try {
      const res = await fetch(target(form))
      const text = await res.text()
      let shown = text
      try { shown = JSON.stringify(shorten(JSON.parse(text)), null, 2) } catch {}
      out.textContent = shown
      out.hidden = false
      status.textContent = res.status + ' in ' + Math.round(performance.now() - started) + ' ms'
    } catch (error) {
      status.textContent = 'Request failed: ' + error.message
    } finally {
      send.disabled = false
    }
  })

  document.addEventListener('click', (event) => {
    const el = event.target
    if (el.matches('[data-copy-url]')) copy(base + target(el.closest('form')), el)
    if (el.matches('[data-copy-base]')) copy(base, el)
    if (el.matches('.bar .copy')) copy($('pre:not([hidden])', el.closest('.code')).textContent, el)
    if (el.matches('[data-tab]')) {
      const box = el.closest('.code')
      $$('[data-tab]', box).forEach(b => b.setAttribute('aria-pressed', b === el))
      $$('[data-pane]', box).forEach(p => { p.hidden = p.dataset.pane !== el.dataset.tab })
    }
    if (el.matches('nav a[href^="#ep"]')) $(el.getAttribute('href')).open = true
    if (el.matches('.theme')) {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = next
      try { localStorage.setItem('flute-theme', next) } catch {}
    }
  })

  $('#find').addEventListener('input', (event) => {
    const needle = event.target.value.trim().toLowerCase()
    $$('.ep').forEach(ep => { ep.hidden = !ep.dataset.find.includes(needle) })
    $$('[data-group]').forEach(group => { group.hidden = !$('.ep:not([hidden])', group) })
  })

  if (location.hash.startsWith('#ep')) {
    const open = document.getElementById(location.hash.slice(1))
    if (open) open.open = true
  }
}

const THEME_BOOT = `(function(){var t;try{t=localStorage.getItem('flute-theme')}catch(e){}
document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()`

export function docsPage(base) {
  const code = samples(base)
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flute API docs</title>
<link rel="icon" href="data:,">
<meta name="description" content="Flute: SoundCloud music data with plain and synced lyrics over a JSON API.">
<script>${THEME_BOOT}</script>
<style>${CSS}</style>
</head>
<body data-base="${esc(base)}">
<header><strong>Flute</strong><span>API documentation</span><button type="button" class="theme">Theme</button></header>
<div class="layout">
<nav aria-label="Contents">
<input id="find" type="search" placeholder="Filter endpoints" aria-label="Filter endpoints">
<div class="links">
<h4>Start</h4><a href="#start">Quick start</a><a href="#conventions">Conventions</a>
${GROUPS.map(g => `<h4>${g.name}</h4>${g.items.map(e => `<a href="#${slug(e.path)}">${e.path}</a>`).join('')}`).join('\n')}
<h4>Guides</h4><a href="#player">Player with lyrics</a><a href="#discord">Discord bot</a><a href="#errors">Errors</a><a href="#usage">Usage rules</a>
</div>
</nav>
<main>
<h1 id="start">Flute API</h1>
<p class="lead">SoundCloud search, track data and streams with plain and synced lyrics. JSON over GET, open CORS, no key.</p>
<div class="base"><code>${esc(base)}</code><button type="button" data-copy-base>Copy</button></div>
${tabs(code.quick)}

<h2 id="conventions">Conventions</h2>
<ul>
<li>Success is HTTP 200 with JSON. Failure is another status with <code>{ "error": "message" }</code>.</li>
<li>Search pages with <code>offset</code>. Artist lists and comments page with <code>cursor</code>: send back the one you received, and stop when it is <code>null</code>.</li>
<li>Stream URLs are signed and expire. Ask for a fresh one when playback fails, and do not store them.</li>
<li>Fields that SoundCloud does not provide are <code>null</code>.</li>
</ul>

<h2 id="endpoints">Endpoints</h2>
<p class="meta">Open one, edit the values and press Send to call this server.</p>
${GROUPS.map(g => `<section data-group><h3>${g.name}</h3>${g.items.map(endpoint).join('\n')}</section>`).join('\n')}

<h2 id="player">Player with synced lyrics</h2>
<p>Most streams are HLS. Safari plays it natively; other browsers need hls.js. Browsers only start audio after a user gesture, so let the listener press play.</p>
${tabs(code.player)}

<h2 id="discord">Discord bot</h2>
<p>A slash command that replies with the track and its lyrics. Voice playback also needs FFmpeg alongside <code>@discordjs/voice</code>.</p>
${tabs(code.discord)}

<h2 id="errors">Errors</h2>
<table>${ERRORS.map(([status, text]) => `<tr><td><code>${status}</code></td><td>${esc(text)}</td></tr>`).join('')}</table>

<h2 id="usage">Usage rules</h2>
<p>When you show or play a track, credit the uploader, name SoundCloud as the source and link to the track's <code>permalink</code>. Do not download or keep audio. Flute is unofficial and not affiliated with SoundCloud, and using it may conflict with SoundCloud's terms.</p>

<footer>Made by Ayle, provided by AeroX Development. <a href="/api/health">Health</a> &middot; <a href="/api">Endpoint index</a></footer>
</main>
</div>
<script>(${client.toString()})()</script>
</body>
</html>`
}
