import { createAudio } from './audio.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { createState, elapse, getBestScore, saveBestScore, chooseLetter } from './state.js';
import { pickRounds, readSeed, WORDS } from './words.js';
import { prepareShot } from './shots.js';

const app = document.querySelector('#app');
const audio = createAudio();
const rounds = pickRounds(readSeed());
const state = createState(rounds);
let bestScore = getBestScore();

function draw() {
  render(app, state, bestScore, audio.enabled);
  publishSnapshot();
}

function publishSnapshot() {
  const word = state.rounds[state.roundIndex] ?? null;
  window.__game = {
    state,
    words: WORDS,
    currentWord: word,
    silentIndex: word ? word.silentIndex : -1,
    answer(index) {
      const before = state.rounds[state.roundIndex];
      const result = chooseLetter(state, index);
      if (result) {
        if (result.correct) audio.correct();
        else audio.wrong();
        draw();
      }
      return { result, word: before };
    },
  };
}

function updateTimer() {
  if (state.phase !== 'choosing') return;
  const fill = app.querySelector('.timer-fill');
  const copy = app.querySelector('.timer-copy');
  if (!fill || !copy) return;
  const percent = Math.max(0, Math.min(100, state.secondsLeft / 20 * 100));
  const urgent = state.secondsLeft <= 5;
  fill.style.width = percent + '%';
  fill.classList.toggle('urgent', urgent);
  copy.classList.toggle('urgent', urgent);
  copy.textContent = Math.ceil(state.secondsLeft) + ' SEC';
}

function showError(message) {
  const status = document.querySelector('#status');
  if (status) status.textContent = 'Game error: ' + message;
  document.title = 'ERROR';
}

window.onerror = (message) => {
  showError(String(message || 'Unknown browser error'));
  return false;
};
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  showError(reason && reason.message ? reason.message : String(reason));
});

bindInput(app, state, { audio, redraw: draw });

const query = new URLSearchParams(window.location.search);
const shot = query.get('shot');
const shotMode = shot === 'start' || shot === 'play' || shot === 'feedback' || shot === 'end';
if (shotMode) prepareShot(state, shot);
draw();
if (shotMode) document.title = 'SHOT-READY';

let previousTime = performance.now();
let previousPhase = state.phase;
let previousRound = state.roundIndex;
let previousScreen = state.screen;

function frame(now) {
  const deltaSeconds = Math.min(0.25, Math.max(0, (now - previousTime) / 1000));
  previousTime = now;
  const wasChoosing = state.phase === 'choosing';
  if (!shotMode) elapse(state, deltaSeconds);
  if (wasChoosing && state.phase === 'feedback' && state.feedback && state.feedback.timedOut) audio.wrong();
  const changed = state.phase !== previousPhase || state.roundIndex !== previousRound || state.screen !== previousScreen;
  if (state.screen === 'end' && previousScreen !== 'end') bestScore = saveBestScore(state.score);
  if (changed) draw();
  else updateTimer();
  previousPhase = state.phase;
  previousRound = state.roundIndex;
  previousScreen = state.screen;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
