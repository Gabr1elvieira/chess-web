/**
 * Efeitos sonoros sintetizados via Web Audio API (sem arquivos MP3 externos).
 */
(function (global) {
  'use strict';

  let ctx = null;
  let enabled = true;

  function getContext() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.12, endFreq = null) {
    if (!enabled) return;
    const audio = getContext();
    if (!audio) return;

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, audio.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + duration);
  }

  const Sound = {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    move() {
      playTone(210, 0.065, 'triangle', 0.16, 120);
    },
    capture() {
      playTone(170, 0.09, 'sawtooth', 0.14, 75);
      setTimeout(() => playTone(280, 0.05, 'triangle', 0.1, 140), 25);
    },
    castle() {
      playTone(220, 0.06, 'triangle', 0.14, 150);
      setTimeout(() => playTone(270, 0.07, 'triangle', 0.14, 180), 90);
    },
    check() {
      playTone(520, 0.11, 'sine', 0.15, 440);
      setTimeout(() => playTone(660, 0.14, 'sine', 0.14, 580), 100);
    },
    gameOver() {
      playTone(440, 0.14, 'triangle', 0.15);
      setTimeout(() => playTone(349, 0.14, 'triangle', 0.15), 140);
      setTimeout(() => playTone(261, 0.28, 'triangle', 0.16), 280);
    },
    notify() {
      playTone(587, 0.09, 'sine', 0.1);
      setTimeout(() => playTone(880, 0.12, 'sine', 0.1), 90);
    }
  };

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.Sound = Sound;
})(window);
