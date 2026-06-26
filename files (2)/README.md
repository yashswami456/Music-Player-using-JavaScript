# Turntable — JavaScript Music Player

A music player interface styled like a vinyl turntable: the album art sits in a spinning platter, a tonearm lifts and lowers with play/pause, and the progress bar reads like a record groove. Built with plain HTML, CSS, and JavaScript — no frameworks, no build step.

**[Live demo](#)** — replace with your GitHub Pages link after deploying (see below).

## Features

- **Playback controls** — play, pause, next, previous
- **Now playing info** — song title, artist, current time, total duration
- **Progress bar** — click or drag to seek to any point in the track
- **Volume control** — fader with a live numeric readout and a mute-aware icon
- **Playlist ("the crate")** — click any track to play it; the active track shows a small animated equalizer
- **Shuffle** — randomizes play order without repeating a track until the shuffled set finishes
- **Autoplay** — automatically advances to the next track when one ends (toggle on/off)
- **Visual feedback** — platter spins while playing, tonearm lifts when paused, hover states throughout
- **Keyboard shortcuts** — `Space` toggles play/pause, `Shift + →` / `Shift + ←` skip tracks
- **Fully responsive** — stacks into a single column on narrower screens
- **Respects `prefers-reduced-motion`**

## Files

```
.
├── index.html     # markup: deck, now-playing panel, playlist
├── style.css      # all styling, responsive rules
├── player.js      # playback logic, playlist rendering, controls
└── README.md
```

## Using your own music

Open `player.js` and edit the `PLAYLIST` array near the top:

```js
const PLAYLIST = [
  { title: "Track Name", artist: "Artist Name", src: "audio/track1.mp3", art: "images/cover1.jpg" },
  // ...
];
```

- `src` — path to your audio file. Works with local files (put them in an `audio/` folder next to `index.html`) or a direct remote URL. Supported formats depend on the browser, but MP3 and OGG are safest.
- `art` — path or URL to the cover image shown on the platter and in the playlist thumbnail.
- The duration shown next to each playlist row fills in automatically once metadata loads — no need to type it manually anywhere.

### A note on the default tracks

The sample playlist uses free demo MP3s hosted by [SoundHelix](https://www.soundhelix.com), commonly used for exactly this kind of demo. They're fine to keep for testing, but swap them for your own music before treating this as a finished product.

## Running locally

No build tools required:

- Open `index.html` directly in a browser, **or**
- Serve it locally (recommended — some browsers restrict audio loading from local files):
  ```bash
  python3 -m http.server 8000
  ```
  then visit `http://localhost:8000`

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", set **Source** to `Deploy from a branch`, choose your default branch and `/ (root)`.
4. Save — your player will be live at `https://<username>.github.io/<repo-name>/` within a minute or two.

## Browser support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). Uses the native `<audio>` element, CSS Grid, and CSS custom properties. Autoplay-on-load is intentionally avoided (most browsers block audio autoplay before any user interaction) — the first track loads but waits for the listener to press play.
