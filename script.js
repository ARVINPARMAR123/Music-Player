const CLIENT_ID = "6b2220c0";

const API_URL = "https://api.jamendo.com/v3.0/tracks/";

const audio = document.getElementById("audio");

const playBtn = document.getElementById("play");

const nextBtn = document.getElementById("next");

const prevBtn = document.getElementById("prev");

const title = document.getElementById("title");

const artist = document.getElementById("artist");

const cover = document.getElementById("cover");

const progress = document.getElementById("progress");

const volume = document.getElementById("volume");

const currentTimeEl = document.getElementById("currentTime");

const durationEl = document.getElementById("duration");

const playlist = document.getElementById("playlist");

const loading = document.getElementById("loading");

const errorMessage = document.getElementById("errorMessage");

const songCount = document.getElementById("songCount");

const searchInput = document.getElementById("searchInput");

const searchBtn = document.getElementById("searchBtn");

const refreshBtn = document.getElementById("refreshBtn");

const volumeIcon = document.getElementById("volumeIcon");

const playingAnimation = document.getElementById("playingAnimation");

let songs = [];

let currentSong = 0;

let isPlaying = false;

async function fetchSongs(searchTerm = "romantic") {
  showLoading();

  hideError();

  try {
    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      format: "json",
      limit: "30",
      offset: "0",
      order: "popularity_week_desc",
      fuzzytags: searchTerm,
      audioformat: "mp32",
      imagesize: "500",
    });

    const response = await fetch(`${API_URL}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    console.log("Jamendo API Response:", data);

    if (!data.results || data.results.length === 0) {
      throw new Error("No music found. Try another search.");
    }

    songs = data.results.map((song) => ({
      id: song.id,
      title: song.name,
      artist: song.artist_name,
      src: song.audio,
      cover: song.image || song.album_image,
      duration: Number(song.duration) || 0,
      downloadAllowed: song.audiodownload_allowed,
    }));

    console.log("Converted Songs:", songs);

    // Reset current song
    currentSong = 0;
    isPlaying = false;
    audio.pause();

    // Load first song
    loadSong(currentSong);

    // Create playlist
    createPlaylist();
  } catch (error) {
    console.error("Music API Error:", error);
    showError(error.message || "Unable to load music.");
  } finally {
    hideLoading();
  }
}

function loadSong(index) {
  if (!songs.length) {
    return;
  }

  const song = songs[index];

  title.textContent = song.title;
  artist.textContent = song.artist;
  cover.src = song.cover;
  audio.src = song.src;
  progress.value = 0;
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = formatTime(song.duration);

  highlightSong();
  updatePlayButton(false);
}

async function playSong() {
  if (!audio.src) {
    return;
  }

  try {
    await audio.play();

    isPlaying = true;
    updatePlayButton(true);

    playingAnimation.classList.add("active");
  } catch (error) {
    console.error("Audio Play Error:", error);

    showError("Unable to play this track.");
  }
}

function pauseSong() {
  audio.pause();

  isPlaying = false;
  updatePlayButton(false);
  playingAnimation.classList.remove("active");
}

playBtn.addEventListener("click", () => {
  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
});

nextBtn.addEventListener("click", () => {
  if (!songs.length) {
    return;
  }

  currentSong++;
  if (currentSong >= songs.length) {
    currentSong = 0;
  }

  loadSong(currentSong);
  playSong();
});

prevBtn.addEventListener("click", () => {
  if (!songs.length) {
    return;
  }

  currentSong--;
  if (currentSong < 0) {
    currentSong = songs.length - 1;
  }

  loadSong(currentSong);
  playSong();
});

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) {
    return;
  }

  const percentage = (audio.currentTime / audio.duration) * 100;
  progress.value = percentage;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
});

progress.addEventListener("input", () => {
  if (!audio.duration) {
    return;
  }

  audio.currentTime = (progress.value / 100) * audio.duration;
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);

  updateVolumeIcon();
});

volumeIcon.addEventListener("click", () => {
  if (audio.volume > 0) {
    audio.dataset.previousVolume = audio.volume;
    audio.volume = 0;
    volume.value = 0;
  } else {
    const previous = Number(audio.dataset.previousVolume) || 1;
    audio.volume = previous;
    volume.value = previous;
  }

  updateVolumeIcon();
});

function updateVolumeIcon() {
  if (audio.volume === 0) {
    volumeIcon.className = "fas fa-volume-xmark";
  } else if (audio.volume < 0.5) {
    volumeIcon.className = "fas fa-volume-low";
  } else {
    volumeIcon.className = "fas fa-volume-high";
  }
}

audio.addEventListener("ended", () => {
  if (!songs.length) {
    return;
  }

  currentSong++;
  if (currentSong >= songs.length) {
    currentSong = 0;
  }

  loadSong(currentSong);
  playSong();
});

function createPlaylist() {
  playlist.innerHTML = "";

  songCount.textContent = `${songs.length} songs`;

  songs.forEach((song, index) => {
    const div = document.createElement("div");
    div.classList.add("song");
    div.innerHTML = `

        <img
          src="${song.cover}"
          alt="${escapeHTML(song.title)}"
          loading="lazy"
        >

        <div class="song-info">
          <strong>
            ${escapeHTML(song.title)}
          </strong>

          <span>
            ${escapeHTML(song.artist)}
          </span>
        </div>

        <span class="song-duration">
          ${formatTime(song.duration)}
        </span>

      `;

    div.addEventListener("click", () => {
      currentSong = index;
      loadSong(currentSong);
      playSong();
    });

    playlist.appendChild(div);
  });

  highlightSong();
}

function highlightSong() {
  document.querySelectorAll(".song").forEach((item, index) => {
    item.classList.toggle("active", index === currentSong);
  });
}

function updatePlayButton(playing) {
  if (playing) {
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
  } else {
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
  }
}

function formatTime(time) {
  if (!time || isNaN(time)) {
    return "0:00";
  }

  const minutes = Math.floor(time / 60);

  const seconds = Math.floor(time % 60);

  return `${minutes}:${seconds < 10 ? "0" + seconds : seconds}`;
}

searchBtn.addEventListener("click", () => {
  const searchTerm = searchInput.value.trim();

  if (!searchTerm) {
    fetchSongs("romantic");

    return;
  }

  fetchSongs(searchTerm);
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchBtn.click();
  }
});

refreshBtn.addEventListener("click", () => {
  fetchSongs("romantic");
});

function showLoading() {
  loading.style.display = "flex";
}

function hideLoading() {
  loading.style.display = "none";
}

function showError(message) {
  errorMessage.textContent = message;

  errorMessage.style.display = "block";
}

function hideError() {
  errorMessage.style.display = "none";
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

fetchSongs("romantic");
