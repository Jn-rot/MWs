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

function renderAt(time) {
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

  if (renderedKey !== key) {
    renderedKey = key;
    lyricOutput.replaceChildren();
    letterElements = letters.map((character) => {
      const letter = document.createElement('span');
      letter.className = 'lyric-letter';
      letter.textContent = character;
      lyricOutput.appendChild(letter);
      return letter;
    });
  }

  letterElements.forEach((letter, index) => {
    letter.classList.toggle('is-on', index < revealed || letters[index] === ' ');
    letter.classList.toggle('is-current', Boolean(playingCue) && index === revealed - 1);
  });
}

function renderLyrics() {
  const player = window.hiddenVideoPlayer;
  const time = player && typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
  renderAt(time);
}

renderAt(0);
window.renderCaliforniaLyrics = renderLyrics;
window.renderCaliforniaAt = renderAt;
window.setInterval(renderLyrics, 50);
