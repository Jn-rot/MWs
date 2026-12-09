const audio = document.querySelector('#hiddenVideo');
const startAt = 0.27;

function renderLyrics() {
  if (typeof window.renderCaliforniaLyrics === 'function') window.renderCaliforniaLyrics();
}

function startAudio() {
  if (!audio.paused) return;

  audio.muted = false;
  audio.volume = 1;
  const playback = audio.play();
  if (playback && typeof playback.catch === 'function') {
    playback.catch((error) => console.error('No se pudo iniciar el audio:', error));
  }
}

if (audio.readyState >= 1) {
  audio.currentTime = startAt;
} else {
  audio.addEventListener('loadedmetadata', () => {
    audio.currentTime = startAt;
    renderLyrics();
  }, { once: true });
}

audio.addEventListener('timeupdate', renderLyrics);
audio.addEventListener('playing', renderLyrics);
audio.addEventListener('seeked', renderLyrics);

document.addEventListener('click', startAudio);
document.addEventListener('touchstart', startAudio, { passive: true });
document.addEventListener('keydown', startAudio);

window.hiddenVideoPlayer = {
  getCurrentTime: () => audio.currentTime,
};
