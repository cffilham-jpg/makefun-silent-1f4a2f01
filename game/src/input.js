import { answer, chooseLetter, moveSelection, startRun } from './state.js';

function playAnswerTone(audio, result) {
  if (!result) return;
  if (result.correct) audio.correct();
  else audio.wrong();
}

function announce(state, word, status) {
  const live = document.querySelector('#status');
  if (!live) return;
  if (state.phase !== 'feedback' || !state.feedback) {
    live.textContent = status;
    return;
  }
  const letter = word.word[word.silentIndex];
  live.textContent = state.feedback.correct
    ? 'Correct. ' + word.word + ' sounds like ' + word.soundsLike + '. The ' + letter + ' makes no sound. ' + state.feedback.points + ' points.'
    : 'Not quite. ' + word.word + ' sounds like ' + word.soundsLike + '. The ' + letter + ' makes no sound. One life lost.';
}

export function bindInput(root, state, actions) {
  const { audio, redraw } = actions;
  let lastHoveredTile = null;

  function submit(index) {
    const word = state.rounds[state.roundIndex];
    const result = chooseLetter(state, index);
    playAnswerTone(audio, result);
    announce(state, word, 'Letter ' + (index + 1) + ' selected.');
    redraw();
  }

  function toggleAudio() {
    audio.unlock();
    audio.toggle();
    redraw();
  }

  function begin() {
    startRun(state);
    redraw();
  }

  root.addEventListener('pointerover', (event) => {
    const tile = event.target.closest('.letter-tile');
    if (tile && tile !== lastHoveredTile && state.phase === 'choosing') audio.click();
    lastHoveredTile = tile;
  });

  root.addEventListener('pointerleave', () => { lastHoveredTile = null; }, true);

  root.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    const action = event.target.closest('[data-action]');
    if (!tile && !action) return;
    audio.unlock();
    if (tile) {
      submit(Number(tile.dataset.tile));
      return;
    }
    if (action.dataset.action === 'play' || action.dataset.action === 'play-again') begin();
    else if (action.dataset.action === 'toggle-audio') toggleAudio();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'm') {
      event.preventDefault();
      audio.unlock();
      audio.toggle();
      redraw();
      return;
    }
    if (state.screen === 'end' && key === 'r') {
      event.preventDefault();
      audio.unlock();
      begin();
      return;
    }
    if (state.screen !== 'play') return;
    if (key === 'arrowleft' || key === 'a') {
      event.preventDefault();
      if (state.phase === 'choosing') {
        moveSelection(state, -1);
        audio.click();
        redraw();
      }
      return;
    }
    if (key === 'arrowright' || key === 'd') {
      event.preventDefault();
      if (state.phase === 'choosing') {
        moveSelection(state, 1);
        audio.click();
        redraw();
      }
      return;
    }
    if (event.code === 'Space' || key === 'enter') {
      event.preventDefault();
      audio.unlock();
      const word = state.rounds[state.roundIndex];
      const result = answer(state, state.selectedIndex);
      playAnswerTone(audio, result);
      announce(state, word, 'Answer locked.');
      redraw();
      return;
    }
    if (/^[1-9]$/.test(key) && state.phase === 'choosing') {
      const index = Number(key) - 1;
      const word = state.rounds[state.roundIndex];
      if (index < word.word.length) {
        event.preventDefault();
        audio.unlock();
        audio.click();
        submit(index);
      }
    }
  });
}
