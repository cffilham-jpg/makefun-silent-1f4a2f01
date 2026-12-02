export function createAudio() {
  let context = null;
  let master = null;
  let enabled = true;

  function prepare() {
    if (context || !enabled || typeof window === 'undefined') return;
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return;
    context = new AudioContextType();
    master = context.createGain();
    master.gain.value = 0.22;
    master.connect(context.destination);
  }

  function unlock() {
    prepare();
    if (context && context.state === 'suspended') {
      const resumed = context.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    }
  }

  function tone(frequency, duration, wave, volume = 0.22, delay = 0) {
    if (!enabled) return;
    unlock();
    if (!context || !master) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) unlock();
    if (master && context) {
      const value = enabled ? 0.22 : 0.0001;
      master.gain.setTargetAtTime(value, context.currentTime, 0.025);
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function click() {
    tone(430, 0.045, 'sine', 0.12);
  }

  function correct() {
    tone(660, 0.16, 'sine', 0.18, 0);
    tone(880, 0.2, 'sine', 0.15, 0.09);
    tone(1100, 0.25, 'triangle', 0.1, 0.18);
  }

  function wrong() {
    tone(190, 0.2, 'triangle', 0.16, 0);
    tone(135, 0.24, 'sine', 0.13, 0.1);
  }

  return {
    unlock,
    toggle,
    setEnabled,
    click,
    correct,
    wrong,
    get enabled() { return enabled; },
  };
}
