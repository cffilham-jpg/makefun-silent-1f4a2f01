import { gradeFor } from './state.js';

const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function safe(value) {
  return String(value).replace(/[&<>"']/g, (character) => escapeMap[character]);
}

function brandLockup() {
  return '<div class="brand-lockup"><span class="brand-seal" aria-hidden="true">S</span><div><div class="brand-name">SILENT</div><div class="brand-tag">A WORD SOUND DETECTIVE</div></div></div>';
}

function soundButton(audioOn) {
  const label = audioOn ? 'Sound on' : 'Sound off';
  const icon = audioOn ? '♪' : '×';
  return '<button class="button button-quiet sound-toggle" data-action="toggle-audio" aria-label="Toggle sound, currently ' + label.toLowerCase() + '"><span aria-hidden="true">' + icon + '</span> <span id="audio-label">' + label + '</span></button>';
}

function titleScreen(root, bestScore, audioOn) {
  const best = bestScore > 0 ? '<span class="best-badge">BEST ' + safe(bestScore.toLocaleString()) + '</span>' : '<span class="edition">THE QUIET LETTER CLUB</span>';
  const html = `
    <div class="shell screen-title">
      <header class="masthead">${brandLockup()}${best}</header>
      <section class="title-grid">
        <div class="title-copy">
          <p class="eyebrow">A 12-round sound hunt</p>
          <h1>SILENT</h1>
          <p class="title-subtitle">Find the Letter<br>That Lies</p>
          <p class="title-pitch">Every word has one consonant hiding in plain sight. <strong>It looks loud. It makes no sound.</strong> Can your ear catch the imposter?</p>
          <div class="title-foot"><span>12 words · 3 lives · 20 seconds each</span><span>Sound desk <b>№ 01</b></span></div>
        </div>
        <section class="how-card" aria-labelledby="how-title">
          <p class="card-kicker">The listening rule</p>
          <h2 id="how-title">One letter is all ink, no voice.</h2>
          <div class="twist-sample">
            <div class="sample-word"><strong>ISLAND</strong><span class="sample-sound">EYE-land</span></div>
            <p class="sample-rule">Say it slowly: the <b>S</b> is there to see, but nowhere to hear.</p>
          </div>
          <ol class="how-steps">
            <li><span class="step-dot">1</span><span>Listen for the consonant that <strong>makes no sound.</strong></span></li>
            <li><span class="step-dot">2</span><span>Pick its tile before the <strong>20-second bar</strong> runs out.</span></li>
            <li><span class="step-dot">3</span><span>Build a streak across <strong>12 rounds</strong> with three lives.</span></li>
          </ol>
          <button class="button button-primary" data-action="play"><span>Open the sound desk</span><span class="arrow" aria-hidden="true">→</span></button>
          <p class="control-note">Click a tile · ← → or A/D to move · Enter / Space to lock · 1–9 pick directly · M toggles sound</p>
        </section>
      </section>
      <div class="sr-only">${soundButton(audioOn)}</div>
    </div>`;
  root.innerHTML = html;
}

function lifeMarks(lives) {
  let marks = '';
  for (let index = 0; index < 3; index += 1) {
    marks += '<span class="heart' + (index >= lives ? ' empty' : '') + '" aria-hidden="true">♥</span>';
  }
  return marks;
}

function letterTiles(state, word) {
  let tiles = '';
  for (let index = 0; index < word.word.length; index += 1) {
    const letter = word.word[index];
    const feedback = state.feedback;
    const isSilent = state.phase === 'feedback' && index === word.silentIndex;
    const isWrongPick = feedback && !feedback.correct && index === feedback.pickedIndex;
    const isSelected = state.phase === 'choosing' && index === state.selectedIndex;
    const classes = ['letter-tile'];
    if (isSelected) classes.push('selected');
    if (isSilent) classes.push('ghost');
    if (isWrongPick) classes.push('wrong', 'missed');
    const label = 'Letter ' + letter + ', tile ' + (index + 1) + (isSelected ? ', selected' : '');
    tiles += '<button class="' + classes.join(' ') + '" data-tile="' + index + '" aria-label="' + safe(label) + '" aria-pressed="' + isSelected + '"' + (state.phase === 'feedback' ? ' disabled' : '') + '><span class="tile-letter">' + safe(letter) + '</span><span class="tile-index">' + (index + 1) + '</span></button>';
  }
  return tiles;
}

function feedbackLine(state, word) {
  if (state.phase !== 'feedback' || !state.feedback) return '';
  const feedback = state.feedback;
  const silentLetter = safe(word.word[word.silentIndex]);
  const chosen = feedback.pickedIndex >= 0 ? safe(word.word[feedback.pickedIndex]) : '';
  const heading = feedback.correct ? 'Good ear!' : (feedback.timedOut ? 'The clock got there first' : 'The liar was hiding');
  const message = feedback.correct
    ? '<strong>' + safe(word.word) + '</strong> sounds like <strong>' + safe(word.soundsLike) + '</strong> — the <strong>' + silentLetter + '</strong> makes no sound!'
    : (feedback.timedOut ? 'Time. ' : 'You picked ' + chosen + '. ') + '<strong>' + safe(word.word) + '</strong> sounds like <strong>' + safe(word.soundsLike) + '</strong> — the <strong>' + silentLetter + '</strong> makes no sound.';
  const points = feedback.correct ? '<span class="points-pop">+' + feedback.points + '</span>' : '<span class="points-pop">−1 LIFE</span>';
  return '<div class="feedback-panel ' + (feedback.correct ? 'correct' : 'incorrect') + '" role="status"><div class="feedback-copy"><p class="feedback-heading">' + heading + '</p><p class="feedback-line">' + message + '</p><p class="feedback-wait">Next word in a moment…</p></div>' + points + '</div>';
}

function playScreen(root, state, audioOn) {
  const word = state.rounds[state.roundIndex];
  const roundNumber = state.roundIndex + 1;
  const timerPercent = Math.max(0, Math.min(100, (state.secondsLeft / 20) * 100));
  const urgent = state.secondsLeft <= 5;
  const progressPercent = Math.min(100, (roundNumber / 12) * 100);
  const feedback = feedbackLine(state, word);
  const timerText = state.phase === 'feedback' ? 'ANSWER FOUND' : Math.ceil(state.secondsLeft) + ' SEC';
  const timerClass = urgent && state.phase === 'choosing' ? ' urgent' : '';
  const timerWidth = state.phase === 'feedback' ? '0%' : timerPercent + '%';
  const html = `
    <div class="shell screen-play">
      <header class="play-head">${brandLockup()}<div class="brand-lockup">${soundButton(audioOn)}<span class="round-label">ROUND ${roundNumber} / 12</span></div></header>
      <section class="play-board" aria-label="Word round">
        <div class="hud">
          <div class="hud-cell"><span class="hud-label">Score</span><strong class="hud-value">${safe(state.score.toLocaleString())}</strong></div>
          <div class="hud-cell"><span class="hud-label">Lives</span><span class="hud-lives" aria-label="${state.lives} of 3 lives">${lifeMarks(state.lives)}</span></div>
          <div class="hud-cell"><span class="hud-label">Streak</span><strong class="hud-value streak-value">${state.streak} <span aria-hidden="true">✦</span></strong></div>
          <div class="hud-cell"><span class="hud-label">Run progress</span><strong class="hud-value">${roundNumber}<span style="color:#8aa098;font-size:13px"> / 12</span></strong><div class="progress-track"><div class="progress-fill" style="width:${progressPercent}%"></div></div></div>
        </div>
        <section class="game-card" aria-label="Choose the silent consonant in ${safe(word.word)}">
          <div class="stage-topline"><p class="stage-prompt">Which consonant makes no sound?</p><span class="timer-copy${timerClass}">${timerText}</span></div>
          <div class="timer-track" aria-label="Time remaining"><div class="timer-fill${timerClass}" style="width:${timerWidth}"></div></div>
          <div class="word-tiles" role="group" aria-label="Letters in ${safe(word.word)}">${letterTiles(state, word)}</div>
          ${feedback || '<div class="stage-foot"><span>Choose the quiet consonant.</span><span><span class="keycap">←</span><span class="keycap">→</span> move <span class="keycap">↵</span> lock</span></div>'}
        </section>
      </section>
      <div class="stage-foot"><span>Trust your ear. Spelling can be a little theatrical.</span><span><span class="keycap">M</span> sound ${audioOn ? 'on' : 'off'}</span></div>
    </div>`;
  root.innerHTML = html;
}

function learnedCards(learned) {
  if (learned.length === 0) return '<p class="empty-learned">No words were solved this run. Every quiet letter is still waiting for you.</p>';
  let cards = '';
  for (const entry of learned) {
    const silentLetter = safe(entry.word[entry.silentIndex]);
    cards += '<article class="learned-item"><div class="learned-word"><strong>' + safe(entry.word) + '</strong><span class="learned-silent" aria-label="silent ' + silentLetter + '">' + silentLetter + ' silent</span></div><span class="learned-sound">' + safe(entry.soundsLike) + '</span></article>';
  }
  return cards;
}

function endScreen(root, state, bestScore, audioOn) {
  const totalLearned = state.learned.length;
  const grade = gradeFor(state.score);
  const best = Math.max(bestScore, state.score);
  const html = `
    <div class="shell screen-end">
      <header class="end-head">${brandLockup()}<span class="edition">THE SOUND DESK · RUN COMPLETE</span></header>
      <section class="end-card">
        <div class="end-summary">
          <p class="eyebrow">Round complete</p>
          <h1>Your ear did the talking.</h1>
          <div class="grade-line"><div class="final-grade" aria-label="Grade ${grade}">${grade}</div><div><span class="score-label">Final score</span><strong class="final-score">${safe(state.score.toLocaleString())}</strong></div></div>
          <p class="end-stats"><strong>${state.correctCount} / 12</strong> quiet letters found<br><strong>${state.bestStreak}</strong> best streak · <strong>${totalLearned}</strong> words heard</p>
          <div class="end-actions"><button class="button button-primary" data-action="play-again"><span>Play again</span><span class="arrow" aria-hidden="true">↻</span></button><p class="end-best">Personal best: <strong>${safe(best.toLocaleString())}</strong></p></div>
        </div>
        <section class="learned-panel" aria-labelledby="learned-heading">
          <div class="learned-head"><h2 id="learned-heading">Words you heard</h2><span class="learned-count">${totalLearned} learned</span></div>
          <div class="learned-list">${learnedCards(state.learned)}</div>
        </section>
      </section>
      <div class="stage-foot"><span>Every spelling has a story. Keep listening.</span>${soundButton(audioOn)}</div>
    </div>`;
  root.innerHTML = html;
}

export function render(root, state, bestScore = 0, audioOn = true) {
  if (state.screen === 'title') titleScreen(root, bestScore, audioOn);
  else if (state.screen === 'play') playScreen(root, state, audioOn);
  else endScreen(root, state, bestScore, audioOn);
}
