const songs = [
  {
    title: "Shape Of You",
    artist: "Ed Sheeran",
    src: "songs/song1.mp3",
    cover: "images/cover1.jpg",
  },

  {
    title: "Believer",
    artist: "Imagine Dragons",
    src: "songs/song2.mp3",
    cover: "images/cover2.jpg",
  },
  {
    title: "Perfect",
    artist: "Ed Sheeran",
    src: "songs/song3.mp3",
    cover: "images/cover3.jpg",
  },
];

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

let currentSong = 0;
let isPlaying = false;

loadSong(currentSong);

function loadSong(index) {
  title.textContent = songs[index].title;

  artist.textContent = songs[index].artist;

  audio.src = songs[index].src;

  cover.src = songs[index].cover;

  highlightSong();
}

function playSong() {
  audio.play();

  isPlaying = true;

  playBtn.innerHTML = '<i class="fas fa-pause"></i>';
}

function pauseSong() {
  audio.pause();

  isPlaying = false;

  playBtn.innerHTML = '<i class="fas fa-play"></i>';
}

playBtn.addEventListener("click", () => {
  isPlaying ? pauseSong() : playSong();
});

nextBtn.addEventListener("click", () => {
  currentSong++;

  if (currentSong >= songs.length) {
    currentSong = 0;
  }

  loadSong(currentSong);
  playSong();
});

prevBtn.addEventListener("click", () => {
  currentSong--;

  if (currentSong < 0) {
    currentSong = songs.length - 1;
  }

  loadSong(currentSong);
  playSong();
});

audio.addEventListener("timeupdate", () => {
  progress.value = (audio.currentTime / audio.duration) * 100 || 0;

  currentTimeEl.textContent = formatTime(audio.currentTime);

  durationEl.textContent = formatTime(audio.duration);
});

progress.addEventListener("input", () => {
  audio.currentTime = (progress.value / 100) * audio.duration;
});

volume.addEventListener("input", () => {
  audio.volume = volume.value;
});

function formatTime(time) {
  if (isNaN(time)) return "0:00";

  let min = Math.floor(time / 60);

  let sec = Math.floor(time % 60);

  return `${min}:${sec < 10 ? "0" + sec : sec}`;
}

audio.addEventListener("ended", () => {
  currentSong++;

  if (currentSong >= songs.length) {
    currentSong = 0;
  }

  loadSong(currentSong);

  playSong();
});

songs.forEach((song, index) => {
  let div = document.createElement("div");

  div.classList.add("song");

  div.innerHTML = `${song.title} - ${song.artist}`;

  div.addEventListener("click", () => {
    currentSong = index;

    loadSong(index);

    playSong();
  });

  playlist.appendChild(div);
});

function highlightSong() {
  document.querySelectorAll(".song").forEach((item, i) => {
    item.classList.toggle("active", i === currentSong);
  });
}
