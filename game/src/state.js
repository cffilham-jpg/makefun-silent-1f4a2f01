export const ROUND_LIMIT = 12;
export const LIFE_LIMIT = 3;
export const ROUND_SECONDS = 20;

export function createState(rounds) {
  return {
    screen: 'title',
    rounds: rounds.slice(0, ROUND_LIMIT),
    roundIndex: 0,
    score: 0,
    lives: LIFE_LIMIT,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    secondsLeft: ROUND_SECONDS,
    selectedIndex: 0,
    phase: 'choosing',
    feedback: null,
    learned: [],
    feedbackSeconds: 0,
  };
}

export function startRun(state) {
  state.screen = 'play';
  state.roundIndex = 0;
  state.score = 0;
  state.lives = LIFE_LIMIT;
  state.streak = 0;
  state.bestStreak = 0;
  state.correctCount = 0;
  state.secondsLeft = ROUND_SECONDS;
  state.selectedIndex = 0;
  state.phase = 'choosing';
  state.feedback = null;
  state.learned = [];
  state.feedbackSeconds = 0;
  return state;
}

export function currentWord(state) {
  return state.rounds[state.roundIndex] ?? null;
}

export function moveSelection(state, amount) {
  if (state.screen !== 'play' || state.phase !== 'choosing') return state.selectedIndex;
  const word = currentWord(state);
  if (!word) return 0;
  const length = word.word.length;
  state.selectedIndex = (state.selectedIndex + amount + length) % length;
  return state.selectedIndex;
}

export function chooseLetter(state, index) {
  if (state.screen !== 'play' || state.phase !== 'choosing') return false;
  const word = currentWord(state);
  if (!word || index < 0 || index >= word.word.length) return false;
  state.selectedIndex = index;
  return answer(state, index);
}

export function answer(state, index = state.selectedIndex, timedOut = false) {
  if (state.screen !== 'play' || state.phase !== 'choosing') return null;
  const word = currentWord(state);
  if (!word) return null;
  const isCorrect = !timedOut && index === word.silentIndex;
  const pickedIndex = timedOut ? -1 : index;
  if (isCorrect) {
    const nextStreak = state.streak + 1;
    const streakBonus = Math.min(100, (nextStreak - 1) * 15);
    const speedBonus = Math.floor(Math.max(0, state.secondsLeft) * 5);
    const points = 100 + streakBonus + speedBonus;
    state.score += points;
    state.streak = nextStreak;
    state.bestStreak = Math.max(state.bestStreak, nextStreak);
    state.correctCount += 1;
    state.feedback = { correct: true, points, pickedIndex, silentIndex: word.silentIndex, timedOut: false };
  } else {
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
    state.feedback = { correct: false, points: 0, pickedIndex, silentIndex: word.silentIndex, timedOut };
  }
  state.learned.push({ word: word.word, silentIndex: word.silentIndex, soundsLike: word.soundsLike, note: word.note });
  state.phase = 'feedback';
  state.feedbackSeconds = 1.55;
  return state.feedback;
}

export function elapse(state, deltaSeconds) {
  if (state.screen !== 'play') return state;
  const delta = Number.isFinite(deltaSeconds) ? Math.max(0, deltaSeconds) : 0;
  if (state.phase === 'choosing') {
    state.secondsLeft = Math.max(0, state.secondsLeft - delta);
    if (state.secondsLeft === 0) answer(state, -1, true);
  } else if (state.phase === 'feedback') {
    state.feedbackSeconds = Math.max(0, state.feedbackSeconds - delta);
    if (state.feedbackSeconds === 0) advanceRound(state);
  }
  return state;
}

export function advanceRound(state) {
  if (state.screen !== 'play' || state.phase !== 'feedback') return state;
  if (state.lives <= 0 || state.roundIndex + 1 >= state.rounds.length) {
    state.screen = 'end';
    state.phase = 'finished';
    return state;
  }
  state.roundIndex += 1;
  state.selectedIndex = 0;
  state.secondsLeft = ROUND_SECONDS;
  state.phase = 'choosing';
  state.feedback = null;
  state.feedbackSeconds = 0;
  return state;
}

export function gradeFor(score) {
  if (score >= 1500) return 'S';
  if (score >= 1100) return 'A';
  if (score >= 700) return 'B';
  return 'C';
}

export function getBestScore() {
  try {
    return Number(localStorage.getItem('silent-best-score')) || 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  const best = Math.max(Number.isFinite(score) ? score : 0, getBestScore());
  try {
    localStorage.setItem('silent-best-score', String(best));
  } catch {
    return best;
  }
  return best;
}
