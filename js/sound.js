/**
 * Sistema de som acústico para Xadrez (Web Audio API).
 * Simula o impacto real de peças de madeira sobre tabuleiro de madeira
 * usando transientes de ruído filtrado e ressonância de corpo — sem bipes de fliperama.
 */
(function (global) {
  'use strict';

  let ctx = null;
  let noiseBuffer = null;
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

  function getNoiseBuffer(audio) {
    if (noiseBuffer && noiseBuffer.sampleRate === audio.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(audio.sampleRate * 0.25);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    // Ruído rosa suave (menos estridente que ruído branco)
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Simula o som orgânico de uma peça de madeira batendo no tabuleiro.
   */
  function playWoodKnock(audio, startTime, {
    gain = 0.55,
    bodyFreq = 165,
    clickFreq = 720,
    decay = 0.065,
    q = 2.8
  } = {}) {
    // 1) Transiente de impacto (ruído filtrado em banda de madeira)
    const noise = audio.createBufferSource();
    noise.buffer = getNoiseBuffer(audio);

    const bandpass = audio.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(clickFreq, startTime);
    bandpass.Q.setValueAtTime(q, startTime);

    const lowpass = audio.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2200, startTime);

    const noiseGain = audio.createGain();
    noiseGain.gain.setValueAtTime(0.001, startTime);
    noiseGain.gain.linearRampToValueAtTime(gain, startTime + 0.003);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + decay);

    noise.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(noiseGain);
    noiseGain.connect(audio.destination);
    noise.start(startTime);
    noise.stop(startTime + decay + 0.01);

    // 2) Ressonância grave do tampo de madeira (thump abafado)
    const thumpOsc = audio.createOscillator();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(bodyFreq * 1.35, startTime);
    thumpOsc.frequency.exponentialRampToValueAtTime(bodyFreq * 0.65, startTime + decay * 0.9);

    const thumpGain = audio.createGain();
    thumpGain.gain.setValueAtTime(0.001, startTime);
    thumpGain.gain.linearRampToValueAtTime(gain * 0.42, startTime + 0.004);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, startTime + decay * 1.15);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(audio.destination);
    thumpOsc.start(startTime);
    thumpOsc.stop(startTime + decay * 1.2);
  }

  /**
   * Nota acústica suave (estilo marimba/piano abafado) para alertas sutis.
   */
  function playSoftAcousticNote(audio, startTime, freq, duration = 0.28, volume = 0.09) {
    const osc1 = audio.createOscillator();
    const osc2 = audio.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startTime);

    const g1 = audio.createGain();
    const g2 = audio.createGain();

    g1.gain.setValueAtTime(0.001, startTime);
    g1.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    g2.gain.setValueAtTime(0.001, startTime);
    g2.gain.linearRampToValueAtTime(volume * 0.22, startTime + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0008, startTime + duration * 0.5);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(filter);
    g2.connect(filter);
    filter.connect(audio.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.02);
    osc2.stop(startTime + duration + 0.02);
  }

  const Sound = {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    move() {
      if (!enabled) return;
      const audio = getContext();
      if (!audio) return;
      const now = audio.currentTime;
      // Pequena variação orgânica para não soar mecânico
      const jitter = (Math.random() - 0.5) * 28;
      playWoodKnock(audio, now, {
        gain: 0.62,
        bodyFreq: 160 + jitter * 0.4,
        clickFreq: 680 + jitter,
        decay: 0.058,
        q: 2.5
      });
    },
    capture() {
      if (!enabled) return;
      const audio = getContext();
      if (!audio) return;
      const now = audio.currentTime;
      // Estalo seco peça-com-peça seguido de batida mais pesada no tabuleiro
      playWoodKnock(audio, now, {
        gain: 0.65,
        bodyFreq: 240,
        clickFreq: 1250,
        decay: 0.04,
        q: 3.2
      });
      playWoodKnock(audio, now + 0.028, {
        gain: 0.8,
        bodyFreq: 135,
        clickFreq: 540,
        decay: 0.075,
        q: 2.0
      });
    },
    castle() {
      if (!enabled) return;
      const audio = getContext();
      if (!audio) return;
      const now = audio.currentTime;
      playWoodKnock(audio, now, {
        gain: 0.58,
        bodyFreq: 155,
        clickFreq: 640,
        decay: 0.055
      });
      playWoodKnock(audio, now + 0.14, {
        gain: 0.66,
        bodyFreq: 180,
        clickFreq: 760,
        decay: 0.062
      });
    },
    check() {
      if (!enabled) return;
      const audio = getContext();
      if (!audio) return;
      const now = audio.currentTime;
      // Batida firme + toque acústico grave e discreto (sem parecer alerta de arcade)
      playWoodKnock(audio, now, {
        gain: 0.72,
        bodyFreq: 150,
        clickFreq: 850,
        decay: 0.068
      });
      playSoftAcousticNote(audio, now + 0.045, 330, 0.24, 0.085);
      playSoftAcousticNote(audio, now + 0.125, 293.66, 0.28, 0.075);
    },
    gameOver() {
      if (!enabled) return;
      const audio = getContext();
      if (!audio) return;
      const now = audio.currentTime;
      // Acorde suave de marimba/piano abafado
      playSoftAcousticNote(audio, now, 261.63, 0.55, 0.08);
      playSoftAcousticNote(audio, now + 0.08, 329.63, 0.55, 0.075);
      playSoftAcousticNote(audio, now + 0.16, 392.0, 0.68, 0.08);
    },
    notify() {
      if (!enabled) return;
      const audio = getContext();
      if (!audio) return;
      const now = audio.currentTime;
      playSoftAcousticNote(audio, now, 440, 0.2, 0.065);
      playSoftAcousticNote(audio, now + 0.09, 554.37, 0.25, 0.06);
    }
  };

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.Sound = Sound;
})(window);
