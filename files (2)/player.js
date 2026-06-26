/* ============================================================
   Turntable — player logic
   - play / pause / next / previous
   - progress bar (seek) + volume fader
   - playlist with click-to-play
   - shuffle + autoplay (auto-advance to next track)
   ============================================================ */

(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. PLAYLIST DATA
     Swap `src` for your own audio files (e.g. "audio/track1.mp3")
     and `art` for your own cover images.
     These default tracks are free demo MP3s from SoundHelix
     (https://www.soundhelix.com), used here under their terms —
     credit: SoundHelix.
  --------------------------------------------------------- */
  const PLAYLIST = [
    { title: "Song One",   artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", art: "https://picsum.photos/id/1062/300/300" },
    { title: "Song Two",   artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", art: "https://picsum.photos/id/1025/300/300" },
    { title: "Song Three", artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", art: "https://picsum.photos/id/110/300/300" },
    { title: "Song Four",  artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", art: "https://picsum.photos/id/96/300/300" },
    { title: "Song Five",  artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", art: "https://picsum.photos/id/1080/300/300" },
    { title: "Song Six",   artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3", art: "https://picsum.photos/id/145/300/300" },
  ];

  /* ---------------------------------------------------------
     2. ELEMENT REFS
  --------------------------------------------------------- */
  const audio        = document.getElementById("audio");
  const platter       = document.getElementById("platter");
  const tonearm        = document.getElementById("tonearm");
  const albumArt       = document.getElementById("albumArt");
  const songTitle      = document.getElementById("songTitle");
  const songArtist     = document.getElementById("songArtist");
  const seek           = document.getElementById("seek");
  const currentTimeEl  = document.getElementById("currentTime");
  const durationEl     = document.getElementById("duration");
  const playBtn        = document.getElementById("playBtn");
  const prevBtn        = document.getElementById("prevBtn");
  const nextBtn        = document.getElementById("nextBtn");
  const shuffleBtn     = document.getElementById("shuffleBtn");
  const repeatBtn      = document.getElementById("repeatBtn");
  const volume         = document.getElementById("volume");
  const volumeValue    = document.getElementById("volumeValue");
  const volIcon        = document.getElementById("volIcon");
  const playlistEl     = document.getElementById("playlist");
  const trackCountEl   = document.getElementById("trackCount");

  const iconPlay  = playBtn.querySelector(".icon-play");
  const iconPause = playBtn.querySelector(".icon-pause");

  /* ---------------------------------------------------------
     3. STATE
  --------------------------------------------------------- */
  let currentIndex   = 0;
  let isShuffle       = false;
  let isAutoplayNext  = true;   // auto-advance to next track when one ends
  let playOrder        = PLAYLIST.map((_, i) => i);

  /* ---------------------------------------------------------
     4. HELPERS
  --------------------------------------------------------- */
  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  function shuffleOrder() {
    const arr = PLAYLIST.map((_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function orderPosition(index) {
    return playOrder.indexOf(index);
  }

  /* ---------------------------------------------------------
     5. RENDER PLAYLIST
  --------------------------------------------------------- */
  function renderPlaylist() {
    playlistEl.innerHTML = PLAYLIST.map((track, i) => `
      <li>
        <button class="track ${i === currentIndex ? "is-active" : ""}" data-index="${i}" aria-label="Play ${track.title} by ${track.artist}">
          <span class="track__num">${String(i + 1).padStart(2, "0")}</span>
          <img class="track__thumb" src="${track.art}" alt="">
          <span class="track__info">
            <span class="track__title">${track.title}</span>
            <span class="track__artist">${track.artist}</span>
          </span>
          ${i === currentIndex
            ? `<span class="track__eq"><span></span><span></span><span></span></span>`
            : `<span class="track__dur" data-dur="${i}">--:--</span>`}
        </button>
      </li>
    `).join("");

    trackCountEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(PLAYLIST.length).padStart(2, "0")}`;
  }

  /* ---------------------------------------------------------
     6. LOAD / PLAY TRACK
  --------------------------------------------------------- */
  function loadTrack(index, { autoplay = false } = {}) {
    currentIndex = index;
    const track = PLAYLIST[index];

    audio.src = track.src;
    albumArt.src = track.art;
    albumArt.alt = `${track.title} cover art`;
    songTitle.textContent = track.title;
    songArtist.textContent = track.artist;
    seek.value = 0;
    seek.style.setProperty("--pct", "0%");
    currentTimeEl.textContent = "0:00";
    durationEl.textContent = "0:00";

    renderPlaylist();

    if (autoplay) {
      audio.play().catch(() => {});
    }
  }

  function setPlayingUI(playing) {
    iconPlay.style.display  = playing ? "none" : "block";
    iconPause.style.display = playing ? "block" : "none";
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    platter.classList.toggle("is-spinning", playing);
    tonearm.classList.toggle("is-lifted", !playing);
  }

  function togglePlay() {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  function playNext() {
    const pos = orderPosition(currentIndex);
    const nextPos = (pos + 1) % playOrder.length;
    loadTrack(playOrder[nextPos], { autoplay: true });
  }

  function playPrev() {
    // if more than 3s into the track, restart it; otherwise go to previous
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const pos = orderPosition(currentIndex);
    const prevPos = (pos - 1 + playOrder.length) % playOrder.length;
    loadTrack(playOrder[prevPos], { autoplay: true });
  }

  /* ---------------------------------------------------------
     7. EVENTS — transport
  --------------------------------------------------------- */
  playBtn.addEventListener("click", togglePlay);
  nextBtn.addEventListener("click", playNext);
  prevBtn.addEventListener("click", playPrev);

  audio.addEventListener("play",  () => setPlayingUI(true));
  audio.addEventListener("pause", () => setPlayingUI(false));

  audio.addEventListener("ended", () => {
    if (isAutoplayNext) {
      playNext();
    } else {
      setPlayingUI(false);
    }
  });

  audio.addEventListener("loadedmetadata", () => {
    durationEl.textContent = formatTime(audio.duration);
    seek.max = audio.duration || 0;
  });

  audio.addEventListener("timeupdate", () => {
    if (!isFinite(audio.duration)) return;
    seek.value = audio.currentTime;
    const pct = (audio.currentTime / audio.duration) * 100;
    seek.style.setProperty("--pct", `${pct}%`);
    currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  seek.addEventListener("input", () => {
    audio.currentTime = Number(seek.value);
  });

  /* ---------------------------------------------------------
     8. EVENTS — shuffle / autoplay toggle
  --------------------------------------------------------- */
  shuffleBtn.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("is-active", isShuffle);
    shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
    playOrder = isShuffle ? shuffleOrder() : PLAYLIST.map((_, i) => i);
  });

  repeatBtn.addEventListener("click", () => {
    isAutoplayNext = !isAutoplayNext;
    repeatBtn.classList.toggle("is-active", isAutoplayNext);
    repeatBtn.setAttribute("aria-pressed", String(isAutoplayNext));
  });
  repeatBtn.classList.add("is-active"); // autoplay-next is on by default

  /* ---------------------------------------------------------
     9. EVENTS — volume
  --------------------------------------------------------- */
  function updateVolumeUI(val) {
    audio.volume = val / 100;
    volumeValue.textContent = val;
    volume.style.setProperty("--vpct", `${val}%`);

    if (val === 0) {
      volIcon.innerHTML = `<path d="M4 9v6h4l5 5V4L8 9H4z" fill="currentColor"/>`;
    } else if (val < 50) {
      volIcon.innerHTML = `<path d="M4 9v6h4l5 5V4L8 9H4z" fill="currentColor"/><path d="M16 9.5a3 3 0 0 1 0 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    } else {
      volIcon.innerHTML = `<path d="M4 9v6h4l5 5V4L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    }
  }

  volume.addEventListener("input", () => updateVolumeUI(Number(volume.value)));

  /* ---------------------------------------------------------
     10. EVENTS — playlist clicks
  --------------------------------------------------------- */
  playlistEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".track");
    if (!btn) return;
    const index = Number(btn.dataset.index);
    loadTrack(index, { autoplay: true });
  });

  /* ---------------------------------------------------------
     11. KEYBOARD SHORTCUTS (space = play/pause, arrows = seek/track)
  --------------------------------------------------------- */
  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement.tagName;
    if (tag === "INPUT") return; // let sliders handle their own arrow keys

    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (e.code === "ArrowRight" && e.shiftKey) {
      playNext();
    } else if (e.code === "ArrowLeft" && e.shiftKey) {
      playPrev();
    }
  });

  /* ---------------------------------------------------------
     12. INIT
  --------------------------------------------------------- */
  updateVolumeUI(Number(volume.value));
  loadTrack(0, { autoplay: false });
})();
