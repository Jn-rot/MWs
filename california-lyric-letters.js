const SYNCED_LYRICS = "[00:06.51]California, en tu piel\n[00:14.11]Estás sola como ayer\n[00:21.58]No será tan fácil olvidar\n[00:28.80]Que eras tú, siempre fuiste tú\n[00:38.15]Amor es tan corto el cariño\n[00:44.85]Pero mi amor es tan largo el olvido\n[00:52.05]Corazón, te olvido en la mañana\n[01:03.06]\n[01:11.65]California, te lloré\n[01:19.18]En las olas te olvidé\n[01:26.02]No será tan fácil olvidar\n[01:33.62]Que eras tú, siempre fuiste tú\n[01:43.13]Amor es tan corto el cariño\n[01:49.78]Pero mi amor es tan largo el olvido\n[01:57.13]Corazón, te olvido en la mañana\n[02:08.69]\n[02:15.30]Amor es tan corto el cariño\n[02:21.82]Pero mi amor es tan largo el olvido\n[02:29.53]Corazón, te olvido en la mañana\n[02:38.38]California\n[02:45.37]California\n[02:55.56]";

const lyricOutput = document.querySelector('#lyricLetters');

function parseTimestamp(value) {
  const match = value.match(/^(\d+):(\d+(?:\.\d+)?)$/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

function parseCues(source) {
  const timedLines = [];

  source.split('\n').forEach((line) => {
    const match = line.match(/^\[(\d+:\d+(?:\.\d+)?)\](.*)$/);
    if (!match) return;
    timedLines.push({
      start: parseTimestamp(match[1]),
      text: match[2].trim(),
    });
  });

  const cues = [];

  timedLines.forEach((line, index) => {
    if (!line.text) return;
    const nextLine = timedLines.slice(index + 1).find((item) => item.start > line.start);
    cues.push({
      start: line.start,
      end: nextLine ? nextLine.start : line.start + 6,
      text: line.text,
    });
  });

  return cues;
}

const lyricCues = parseCues(SYNCED_LYRICS);

function activeCue(time) {
  return lyricCues.find((cue) => time >= cue.start && time < cue.end);
}

function nextCue(time) {
  return lyricCues.find((cue) => time < cue.start);
}

let renderedKey = '';
let letterElements = [];
let debugOutput = null;
let renderError = '';
let renderTestActive = false;

function renderDebug() {
  if (!debugOutput || typeof window.mwsDebug !== 'function') return;
  debugOutput.textContent = JSON.stringify(window.mwsDebug(), null, 2);
}

function renderAt(time) {
  time = Number(time);
  if (!Number.isFinite(time)) time = 0;

  const playingCue = activeCue(time);
  const cue = playingCue || nextCue(time) || lyricCues[lyricCues.length - 1];
  const text = cue ? cue.text : '';
  const letters = Array.from(text);
  let revealed = 0;

  if (playingCue) {
    const duration = Math.max(0.1, playingCue.end - playingCue.start);
    const progress = Math.max(0, Math.min(1, (time - playingCue.start) / duration));
    revealed = Math.floor(progress * letters.length);
  } else if (!nextCue(time) && lyricCues.length > 0) {
    revealed = letters.length;
  }

  const key = cue ? `${cue.start}|${cue.end}|${cue.text}` : '';
  const needsRebuild =
    renderedKey !== key ||
    letterElements.length !== letters.length ||
    letterElements.some((letter) => letter.parentNode !== lyricOutput);

  if (needsRebuild) {
    const newLetterElements = letters.map((character) => {
      const letter = document.createElement('span');
      letter.className = 'lyric-letter';
      letter.textContent = character;
      return letter;
    });

    lyricOutput.textContent = '';
    newLetterElements.forEach((letter) => lyricOutput.appendChild(letter));
    letterElements = newLetterElements;
    renderedKey = key;
  }

  letterElements.forEach((letter, index) => {
    const isOn = index < revealed || letters[index] === ' ';
    const isCurrent = Boolean(playingCue) && index === revealed - 1;
    if (isOn) letter.classList.add('is-on'); else letter.classList.remove('is-on');
    if (isCurrent) letter.classList.add('is-current'); else letter.classList.remove('is-current');
    letter.style.opacity = isOn ? '1' : '0.18';
  });

  lyricOutput.dataset.time = time.toFixed(3);
  lyricOutput.dataset.cue = cue ? cue.text : '';
  lyricOutput.dataset.playing = String(Boolean(playingCue));
  lyricOutput.dataset.revealed = String(revealed);
  lyricOutput.dataset.onCount = String(letterElements.filter((letter) => letter.classList.contains('is-on')).length);
  lyricOutput.dataset.renderedKey = renderedKey;
  renderDebug();
}

function renderLyrics() {
  if (renderTestActive) return;

  try {
    const player = window.hiddenVideoPlayer;
    const time = player && typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
    renderError = '';
    renderAt(time);
  } catch (error) {
    renderError = error && error.stack ? error.stack : String(error);
    console.error(error);
    if (debugOutput) debugOutput.textContent = renderError;
  }
}

renderLyrics();
window.renderCaliforniaLyrics = renderLyrics;
window.renderCaliforniaAt = renderAt;

window.mwsDebug = () => {
  const audio = document.querySelector('#hiddenVideo');
  return {
    audioPaused: audio ? audio.paused : null,
    audioCurrentTime: audio ? audio.currentTime : null,
    audioDuration: audio ? audio.duration : null,
    audioReadyState: audio ? audio.readyState : null,
    audioError: audio && audio.error ? { code: audio.error.code, message: audio.error.message } : null,
    renderedKey,
    renderedLetters: letterElements.length,
    renderedOnCount: letterElements.filter((letter) => letter.classList.contains('is-on')).length,
    outputDataset: { ...lyricOutput.dataset },
    renderError,
  };
};

if (window.location.search.includes('debug')) {
  debugOutput = document.createElement('pre');
  debugOutput.id = 'mwsDebugOutput';
  debugOutput.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:45vh;overflow:auto;background:#000;color:#0f0;font:10px/1.3 monospace;z-index:9999;padding:8px;margin:0;';
  document.body.appendChild(debugOutput);

  const renderTestOutput = document.createElement('pre');
  renderTestOutput.id = 'mwsDebugTestOutput';
  renderTestOutput.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:45vh;overflow:auto;background:#111;color:#fff;font:10px/1.3 monospace;z-index:10000;padding:8px;margin:0;display:none;';
  document.body.appendChild(renderTestOutput);

  const debugControls = document.createElement('div');
  debugControls.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:10001;display:flex;gap:8px;padding:8px;background:#111;';
  const renderTestButton = document.createElement('button');
  renderTestButton.type = 'button';
  renderTestButton.textContent = 'Probar letras';
  const audioTestButton = document.createElement('button');
  audioTestButton.type = 'button';
  audioTestButton.textContent = 'Probar audio 0:06.51';

  renderTestButton.addEventListener('click', () => {
    const audio = document.querySelector('#hiddenVideo');
    renderTestActive = true;
    if (audio) audio.pause();
    renderAt(7.5);
    renderTestOutput.style.display = 'block';
    debugOutput.style.display = 'none';
    renderTestOutput.textContent = JSON.stringify({
      renderedKey,
      renderedOnCount: letterElements.filter((letter) => letter.classList.contains('is-on')).length,
      outputDataset: { ...lyricOutput.dataset },
      renderError,
    }, null, 2);
  });

  audioTestButton.addEventListener('click', () => {
    const audio = document.querySelector('#hiddenVideo');
    renderTestActive = false;
    if (audio) {
      audio.pause();
      audio.currentTime = 6.51;
    }
    renderAt(6.51);
    if (audio) {
      audio.muted = false;
      audio.volume = 1;
      const playback = audio.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    }
    renderTestOutput.style.display = 'block';
    debugOutput.style.display = 'none';
    renderTestOutput.textContent = JSON.stringify({
      audioCurrentTime: audio ? audio.currentTime : null,
      audioPaused: audio ? audio.paused : null,
      renderedKey,
      outputDataset: { ...lyricOutput.dataset },
      renderError,
    }, null, 2);
  });

  debugControls.appendChild(renderTestButton);
  debugControls.appendChild(audioTestButton);
  document.body.appendChild(debugControls);
  renderLyrics();
}

window.setInterval(renderLyrics, 50);
