let player;

function startVideo() {
  if (!player || typeof player.playVideo !== 'function') return;

  player.unMute();
  player.setVolume(100);
  player.seekTo(0.27, true);
  player.playVideo();
}

function startMuted() {
  if (!player || typeof player.playVideo !== 'function') return;

  player.mute();
  player.playVideo();
}

function onReady() {
  startVideo();

  window.setTimeout(() => {
    if (player && typeof player.getPlayerState === 'function' && player.getPlayerState() !== 1) startMuted();
  }, 600);
}

function onYouTubeIframeAPIReady() {
  player = new YT.Player('hiddenVideo', {
    events: {
      onReady,
    },
  });

  window.hiddenVideoPlayer = player;
  document.addEventListener('click', startVideo, { once: true });
  document.addEventListener('keydown', startVideo, { once: true });
}

window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

const apiScript = document.createElement('script');
apiScript.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(apiScript);
