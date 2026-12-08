const audio = document.querySelector('#hiddenVideo');
const startAt = 0.27;

function startAudio() {
  audio.muted = false;
  audio.volume = 1;
  audio.play().catch(() => {});
}

if (audio.readyState >= 1) {
  audio.currentTime = startAt;
} else {
  audio.addEventListener('loadedmetadata', () => {
    audio.currentTime = startAt;
  }, { once: true });
}

document.addEventListener('click', startAudio, { once: true });
document.addEventListener('keydown', startAudio, { once: true });

window.hiddenVideoPlayer = {
  getCurrentTime: () => audio.currentTime,
};

startAudio();
