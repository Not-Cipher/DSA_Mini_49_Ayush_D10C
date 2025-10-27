import DoublyLinkedList from './dsa/DoublyLinkedList.js';
import UpNextQueue from './dsa/UpNextQueue.js';
import HistoryStack from './dsa/HistoryStack.js';
import RecentlyPlayedLRU from './dsa/RecentlyPlayedLRU.js';
import { fisherYatesShuffle } from './dsa/FisherYatesShuffle.js';

const playlist = new DoublyLinkedList();
const upNext = new UpNextQueue();
const history = new HistoryStack(10);
const recentlyPlayed = new RecentlyPlayedLRU(5);

let shuffleBag = [];
let shuffleOn = false;
let isPlaying = false;
const audioEl = document.getElementById('audio-player');

const playlistList = document.getElementById('playlist-list');
const upNextList = document.getElementById('upnext-list');
const historyList = document.getElementById('history-list');
const recentList = document.getElementById('recent-list');

const playBtn = document.getElementById('play-btn');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const progressBar = document.getElementById('progress');
const currentTimeLabel = document.getElementById('current-time');
const durationLabel = document.getElementById('duration');

document.getElementById('file-input').addEventListener('change', (e) => {
  for (const file of e.target.files) {
    const url = URL.createObjectURL(file);
    playlist.append({ title: file.name, url: url });
  }
  if (!playlist.cursor) playlist.moveToIndex(0);
  render();
});

playBtn.onclick = togglePlay;
nextBtn.onclick = nextTrack;
prevBtn.onclick = prevTrack;
shuffleBtn.onclick = () => { shuffleOn = !shuffleOn; shuffleBag = []; render(); };
audioEl.onended = () => nextTrack();

progressBar.addEventListener('input', e => {
  audioEl.currentTime = e.target.value;
});

audioEl.addEventListener('timeupdate', updateProgressBar);
audioEl.addEventListener('loadedmetadata', () => {
  durationLabel.textContent = formatTime(audioEl.duration);
  progressBar.max = audioEl.duration || 1;
});
audioEl.addEventListener('play', () => { isPlaying = true; updatePlayIcon(); });
audioEl.addEventListener('pause', () => { isPlaying = false; updatePlayIcon(); });

function togglePlay() {
  if (!playlist.cursor) return;
  if (audioEl.src !== playlist.cursor.value.url) playTrack(playlist.cursor.value);
  else if (audioEl.paused) audioEl.play();
  else audioEl.pause();
}

function playTrack(track) {
  if (!track) return;
  if (audioEl.src !== track.url) audioEl.src = track.url;
  audioEl.play();
  document.getElementById('track-title').textContent = track.title;
  document.getElementById('track-artist').textContent = track.artist || 'Unknown Artist';
  document.getElementById('cover-art').src = 'https://i.imgur.com/lQ4dgcH.png';
  recentlyPlayed.put(track.title, track);
  history.push(track);
  render();
}

function nextTrack() {
  let next = null;
  if (!upNext.isEmpty()) {
    next = upNext.dequeue();
    playlist.moveToValue(next.title);
  } else if (shuffleOn) {
    if (shuffleBag.length === 0) shuffleBag = fisherYatesShuffle(playlist.toArray());
    next = shuffleBag.shift();
    playlist.moveToValue(next.title);
  } else {
    playlist.next();
    next = playlist.cursor ? playlist.cursor.value : null;
  }
  playTrack(next);
}

function prevTrack() {
  const prev = history.pop();
  if (prev) {
    playlist.moveToValue(prev.title);
    playTrack(prev);
  } else {
    playlist.prev();
    playTrack(playlist.cursor ? playlist.cursor.value : null);
  }
}

function render() {
  playlistList.innerHTML = "";
  playlist.toArray().forEach((track, i) => {
    const li = document.createElement('li');
    li.textContent = track.title;
    if (playlist.cursor && playlist.cursor.value.title === track.title) li.classList.add("current");
    playlistList.appendChild(li);
    li.onclick = () => { playlist.moveToIndex(i); playTrack(track); };
    li.ondblclick = () => { upNext.enqueue(track); render(); };
  });
  upNextList.innerHTML = ""; upNext.toArray().forEach(track => { const li = document.createElement('li'); li.textContent = track.title; upNextList.appendChild(li); });
  historyList.innerHTML = ""; history.toArray().forEach(track => { const li = document.createElement('li'); li.textContent = track.title; historyList.appendChild(li); });
  recentList.innerHTML = ""; recentlyPlayed.toArray().forEach(track => { const li = document.createElement('li'); li.textContent = track.title; recentList.appendChild(li); });
  shuffleBtn.classList.toggle('selected', shuffleOn);
  updateProgressBar();
}

function updateProgressBar() {
  if (audioEl.src) {
    progressBar.max = audioEl.duration || 1;
    progressBar.value = audioEl.currentTime || 0;
    currentTimeLabel.textContent = formatTime(audioEl.currentTime);
    durationLabel.textContent = formatTime(audioEl.duration);
  } else {
    progressBar.value = 0;
    currentTimeLabel.textContent = "0:00";
    durationLabel.textContent = "0:00";
  }
}

function updatePlayIcon() {
  const svg = isPlaying 
    ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'
    : '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  playBtn.innerHTML = svg;
}


function formatTime(sec) {
  sec = Math.floor(sec || 0);
  let m = Math.floor(sec / 60);
  let s = sec % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

render();

