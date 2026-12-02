function remember(state, throughIndex) {
  state.learned = state.rounds.slice(0, throughIndex + 1).map((entry) => ({
    word: entry.word,
    silentIndex: entry.silentIndex,
    soundsLike: entry.soundsLike,
    note: entry.note,
  }));
}

export function prepareShot(state, shot) {
  if (shot === 'start') {
    state.screen = 'title';
    return state;
  }
  if (shot === 'play') {
    state.screen = 'play';
    state.roundIndex = 3;
    state.score = 1240;
    state.lives = 2;
    state.streak = 3;
    state.bestStreak = 4;
    state.correctCount = 5;
    state.secondsLeft = 13.4;
    state.selectedIndex = Math.min(2, state.rounds[3].word.length - 1);
    state.phase = 'choosing';
    state.feedback = null;
    state.feedbackSeconds = 0;
    remember(state, 2);
    return state;
  }
  if (shot === 'feedback') {
    state.screen = 'play';
    state.roundIndex = 5;
    state.score = 1645;
    state.lives = 2;
    state.streak = 4;
    state.bestStreak = 4;
    state.correctCount = 7;
    state.secondsLeft = 0;
    state.selectedIndex = state.rounds[5].silentIndex;
    state.phase = 'feedback';
    state.feedback = {
      correct: true,
      points: 185,
      pickedIndex: state.rounds[5].silentIndex,
      silentIndex: state.rounds[5].silentIndex,
      timedOut: false,
    };
    state.feedbackSeconds = 1.55;
    remember(state, 5);
    return state;
  }
  if (shot === 'end') {
    state.screen = 'end';
    state.roundIndex = state.rounds.length - 1;
    state.score = 1285;
    state.lives = 1;
    state.streak = 0;
    state.bestStreak = 5;
    state.correctCount = 9;
    state.secondsLeft = 0;
    state.phase = 'finished';
    state.feedback = null;
    state.feedbackSeconds = 0;
    remember(state, state.rounds.length - 1);
    return state;
  }
  return state;
}
