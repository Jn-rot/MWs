const audio = document.querySelector('#hiddenVideo');
const audioToggle = document.querySelector('#audioToggle');
const audioStatus = document.querySelector('#audioStatus');
const startAt = 0.27;

function renderLyrics() {
  if (typeof window.renderCaliforniaLyrics === 'function') window.renderCaliforniaLyrics();
}

function toggleAudio() {
  if (!audio.paused) {
    audio.pause();
    return;
  }

  if (audio.ended) audio.currentTime = startAt;
  audio.muted = false;
  audio.volume = 1;
  const playback = audio.play();
  if (playback && typeof playback.catch === 'function') {
    playback.catch((error) => {
      audioStatus.textContent = 'No se pudo reproducir la música. Inténtalo otra vez.';
      console.error('No se pudo iniciar el audio:', error);
    });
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
audio.addEventListener('playing', () => {
  audioToggle.textContent = 'Pausar música';
  audioStatus.textContent = 'Reproduciendo. La letra comienza con la voz, alrededor de 00:06.';
  renderLyrics();
});
audio.addEventListener('seeked', renderLyrics);
audio.addEventListener('pause', () => {
  audioToggle.textContent = audio.ended ? 'Reproducir de nuevo' : 'Continuar música';
  audioStatus.textContent = audio.ended ? 'La música terminó.' : 'Música pausada.';
  renderLyrics();
});
audio.addEventListener('error', () => {
  audioStatus.textContent = 'No se pudo cargar el archivo de música.';
});
audioToggle.addEventListener('click', toggleAudio);

window.hiddenVideoPlayer = {
  getCurrentTime: () => audio.currentTime,
};
