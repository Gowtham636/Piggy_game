// Original chimes and a soft looping tune, synthesized with Web Audio.
(function () {
  let ac = null, master = null, timer = null, nextNote = 0, step = 0;

  function note(freq, at, dur, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + dur + 0.05);
  }

  const hz = semitone => 261.63 * Math.pow(2, semitone / 12);
  const MELODY = [12, 16, 19, 16, 21, 19, 16, null, 14, 17, 21, 17, 19, 16, 12, null];
  const BASS = [0, -3, 5, 7];

  function schedule() {
    if (ac.state !== 'running') return;
    if (nextNote < ac.currentTime) nextNote = ac.currentTime + 0.05;
    while (nextNote < ac.currentTime + 0.3) {
      const m = MELODY[step % MELODY.length];
      if (m !== null) note(hz(m), nextNote, 0.7, 'sine', 0.05);
      if (step % 8 === 0) note(hz(BASS[(step / 8) % BASS.length] - 12), nextNote, 2.4, 'triangle', 0.05);
      nextNote += 0.34;
      step++;
    }
  }

  const SFX = {
    tap: [[19, 0, 0.09]],
    step: [[7, 0, 0.05]],
    bump: [[-10, 0, 0.12]],
    collect: [[16, 0, 0.15], [23, 0.08, 0.25]],
    bad: [[3, 0, 0.18], [-3, 0.14, 0.35]],
    pop: [[14, 0, 0.08], [21, 0.05, 0.1]],
    gate: [[12, 0, 0.3], [16, 0.12, 0.3], [19, 0.24, 0.5]],
    win: [[12, 0, 0.25], [16, 0.13, 0.25], [19, 0.26, 0.25], [24, 0.39, 0.7]]
  };

  G.audio = {
    muted: false,
    unlock() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createGain();
        master.gain.value = this.muted ? 0 : 1;
        master.connect(ac.destination);
        timer = setInterval(schedule, 120);
      }
      if (ac.state === 'suspended') ac.resume();
    },
    play(name) {
      if (!ac || this.muted) return;
      for (const [s, delay, dur] of SFX[name] || []) {
        note(hz(s), ac.currentTime + delay, dur, 'sine', name === 'step' ? 0.04 : 0.16);
      }
    },
    setMuted(value) {
      this.muted = value;
      if (master) master.gain.value = value ? 0 : 1;
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (ac) document.hidden ? ac.suspend() : ac.resume();
  });
})();
