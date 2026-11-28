// Premium Offline Web Audio Synth Engine (100% compatible mobile & desktop)
class NeonAudioEngine {
  constructor() {
    this.ctx = null;
    this.sampleRate = 44100;
    this.buffers = {};
    this.bgmSource = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.bgmPausedAt = 0;
    this.bgmStartedAt = 0;
    this.bgmPlaying = false;
    this.wantBgm = false;
    this.isSoundEnabled = (localStorage.getItem('neon_tetris_sfx') ?? 'true') === 'true';
    this.isMusicEnabled = (localStorage.getItem('neon_tetris_music') ?? 'true') === 'true';
    this.isVibrationEnabled = (localStorage.getItem('neon_tetris_vibe') ?? 'true') === 'true';
    this.initialized = false;
    this._bindGlobalUnlock();
  }

  _bindGlobalUnlock() {
    const unlock = () => {
      this.ensureInit().then((ok) => {
        if (ok && this.wantBgm && this.isMusicEnabled && !this.bgmPlaying) {
          this._playBgmNow(this.bgmPausedAt || 0);
        }
      });
    };
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((evt) => {
      window.addEventListener(evt, unlock, { passive: true });
    });
  }

  async ensureInit() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.sampleRate = this.ctx.sampleRate || 44100;

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.65;
        this.bgmGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      if (!this.initialized) {
        // Silent 1-sample unlock for iOS Safari / Android WebView
        const silent = this.ctx.createBuffer(1, 1, this.sampleRate);
        const s = this.ctx.createBufferSource();
        s.buffer = silent;
        s.connect(this.ctx.destination);
        s.start(0);

        this._buildAllBuffers();
        this.initialized = true;
      }
      return this.ctx.state === 'running';
    } catch (_) {
      return false;
    }
  }

  _createBuffer(duration, renderFn) {
    const sr = this.sampleRate;
    const totalSamples = Math.max(1, Math.floor(sr * duration));
    const buffer = this.ctx.createBuffer(1, totalSamples, sr);
    const data = buffer.getChannelData(0);
    renderFn(data, totalSamples, sr);
    return buffer;
  }

  _buildAllBuffers() {
    // 1. MOVE — warm retro-modern click
    this.buffers.move = this._createBuffer(0.055, (data, n, sr) => {
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const freq = 550 - 300 * t;
        phase += (2 * Math.PI * freq) / sr;
        const sine = Math.sin(phase);
        const pn = (phase % (2 * Math.PI)) / (2 * Math.PI);
        const tri = pn < 0.5 ? 4 * pn - 1 : 3 - 4 * pn;
        const wave = sine * 0.7 + tri * 0.3;
        data[i] = Math.max(-1, Math.min(1, wave * Math.exp(-t * 14) * 0.48));
      }
    });

    // 2. ROTATE — smooth ascending spin
    this.buffers.rotate = this._createBuffer(0.085, (data, n, sr) => {
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const freq = 350 + 420 * t;
        phase += (2 * Math.PI * freq) / sr;
        const sine = Math.sin(phase);
        const pn = (phase % (2 * Math.PI)) / (2 * Math.PI);
        const tri = pn < 0.5 ? 4 * pn - 1 : 3 - 4 * pn;
        const wave = sine * 0.8 + tri * 0.2;
        data[i] = Math.max(-1, Math.min(1, wave * Math.exp(-t * 7.5) * 0.48));
      }
    });

    // 3. HOLD — crisp futuristic swap blip
    this.buffers.hold = this._createBuffer(0.11, (data, n, sr) => {
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const freq = t < 0.45 ? 440 : 660;
        phase += (2 * Math.PI * freq) / sr;
        const wave = Math.sin(phase) * 0.75 + Math.sin(phase * 2) * 0.25;
        data[i] = Math.max(-1, Math.min(1, wave * Math.exp(-t * 9) * 0.45));
      }
    });

    // 4. DROP — heavy low impact thud + noise transient
    this.buffers.drop = this._createBuffer(0.16, (data, n, sr) => {
      let phase = 0;
      let seed = 42;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const freq = 160 * Math.exp(-t * 12) + 40;
        phase += (2 * Math.PI * freq) / sr;
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const noise = (seed / 0x7fffffff) * 2 - 1;
        const noiseAmp = t < 0.15 ? Math.exp(-t * 60) : 0;
        const wave = Math.sin(phase) * 0.85 + noise * 0.15 * noiseAmp;
        data[i] = Math.max(-1, Math.min(1, wave * Math.exp(-t * 9.5) * 0.58));
      }
    });

    // 5. LOCK — crisp mechanical latch click
    this.buffers.lock = this._createBuffer(0.065, (data, n, sr) => {
      let phase = 0;
      let seed = 123;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const freq = 350 - 200 * t;
        phase += (2 * Math.PI * freq) / sr;
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const noise = (seed / 0x7fffffff) * 2 - 1;
        const wave = Math.sin(phase) * 0.6 + noise * 0.4 * Math.exp(-t * 120);
        data[i] = Math.max(-1, Math.min(1, wave * Math.exp(-t * 17) * 0.42));
      }
    });

    // 6. CLEAR (1 line) — additive A5 bell chime
    this.buffers.clear = this._createBuffer(0.45, (data, n, sr) => {
      let p1 = 0, p2 = 0, p3 = 0;
      const f1 = 880, f2 = 880 * 1.5, f3 = 1760;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        p1 += (2 * Math.PI * f1) / sr;
        p2 += (2 * Math.PI * f2) / sr;
        p3 += (2 * Math.PI * f3) / sr;
        const wave =
          Math.sin(p1) * 0.6 +
          Math.sin(p2) * 0.25 * Math.exp(-t * 4) +
          Math.sin(p3) * 0.15 * Math.exp(-t * 8);
        data[i] = Math.max(-1, Math.min(1, wave * Math.exp(-t * 4.5) * 0.58));
      }
    });

    // 7. CLEAR DOUBLE — ascending dual chime
    this.buffers.clear_double = this._createBuffer(0.6, (data, n, sr) => {
      let n1p1 = 0, n1p2 = 0, n2p1 = 0, n2p2 = 0;
      const f1 = 1109, f2 = 1318.5;
      const trig2 = Math.floor(sr * 0.08);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        let wave = 0;
        n1p1 += (2 * Math.PI * f1) / sr;
        n1p2 += (2 * Math.PI * f1 * 1.5) / sr;
        wave += (Math.sin(n1p1) * 0.6 + Math.sin(n1p2) * 0.4 * Math.exp(-t * 5)) * Math.exp(-t * 4);
        if (i >= trig2) {
          n2p1 += (2 * Math.PI * f2) / sr;
          n2p2 += (2 * Math.PI * f2 * 1.5) / sr;
          const nt = (i - trig2) / sr;
          wave += (Math.sin(n2p1) * 0.6 + Math.sin(n2p2) * 0.4 * Math.exp(-nt * 5)) * Math.exp(-nt * 4);
        }
        data[i] = Math.max(-1, Math.min(1, wave * 0.48));
      }
    });

    // 8. CLEAR TRIPLE — major triad arpeggio chime run
    this.buffers.clear_triple = this._createBuffer(0.8, (data, n, sr) => {
      const freqs = [880, 1109, 1318.5, 1760];
      const trigs = [0, Math.floor(sr * 0.08), Math.floor(sr * 0.16), Math.floor(sr * 0.24)];
      const p1 = [0, 0, 0, 0];
      const p2 = [0, 0, 0, 0];
      for (let i = 0; i < n; i++) {
        let wave = 0;
        for (let k = 0; k < 4; k++) {
          if (i >= trigs[k]) {
            p1[k] += (2 * Math.PI * freqs[k]) / sr;
            p2[k] += (2 * Math.PI * freqs[k] * 1.5) / sr;
            const nt = (i - trigs[k]) / sr;
            wave += (Math.sin(p1[k]) * 0.6 + Math.sin(p2[k]) * 0.4 * Math.exp(-nt * 5)) * Math.exp(-nt * 3.5);
          }
        }
        data[i] = Math.max(-1, Math.min(1, wave * 0.4));
      }
    });

    // 9. TETRIS (4 lines) — triumphant supersaw chord fanfare
    this.buffers.tetris = this._createBuffer(1.2, (data, n, sr) => {
      const chords = [
        [220, 440, 554.37, 659.25],
        [293.66, 587.33, 698.46, 880],
        [329.63, 659.25, 830.61, 987.77],
        [440, 880, 1109, 1318.5, 1760],
      ];
      const trigs = [0, 0.18, 0.36, 0.54];
      const phases = Array.from({ length: 5 }, () => [0, 0, 0]);
      const detunes = [0.993, 1.0, 1.007];
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        let step = 0;
        for (let s = 0; s < trigs.length; s++) {
          if (t >= trigs[s]) step = s;
        }
        const active = chords[step];
        let wave = 0;
        for (let v = 0; v < active.length && v < 5; v++) {
          const freq = active[v];
          for (let o = 0; o < 3; o++) {
            phases[v][o] += (2 * Math.PI * freq * detunes[o]) / sr;
            const saw = ((phases[v][o] % (2 * Math.PI)) / Math.PI) - 1;
            wave += saw * 0.18;
          }
        }
        const env = t < 0.1 ? t / 0.1 : Math.max(0, 1 - (t - 0.1) / 1.1);
        wave = wave / active.length;
        data[i] = Math.max(-1, Math.min(1, wave * env * 0.55));
      }
    });

    // 10. LEVEL UP — heroic pulse chorus fanfare
    this.buffers.levelup = this._createBuffer(0.85, (data, n, sr) => {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const trigs = [0, 0.1, 0.2, 0.3, 0.45, 0.6];
      let p1 = 0, p2 = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        let idx = 0;
        for (let k = 0; k < trigs.length; k++) {
          if (t >= trigs[k]) idx = k;
        }
        const freq = notes[idx];
        p1 += (2 * Math.PI * freq * 0.995) / sr;
        p2 += (2 * Math.PI * freq * 1.005) / sr;
        const wave = ((Math.sin(p1) >= 0 ? 1 : -1) + (Math.sin(p2) >= 0 ? 1 : -1)) * 0.5;
        const dtNote = t - trigs[idx];
        const env = idx < 5 ? Math.exp(-dtNote * 8) : Math.max(0, Math.min(1, 1 - dtNote / 0.25));
        data[i] = Math.max(-1, Math.min(1, wave * env * 0.42));
      }
    });

    // 11. GAME OVER — melancholic descending vibrato
    this.buffers.gameover = this._createBuffer(1.5, (data, n, sr) => {
      const notes = [523.25, 415.3, 349.23, 261.63];
      const trigs = [0, 0.3, 0.6, 0.9];
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        let idx = 0;
        for (let k = 0; k < trigs.length; k++) {
          if (t >= trigs[k]) idx = k;
        }
        phase += (2 * Math.PI * notes[idx]) / sr;
        const vib = Math.sin(2 * Math.PI * 5 * t) * 4;
        const pn = (((phase + vib / sr) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
        const wave = pn < 0.5 ? 4 * pn - 1 : 3 - 4 * pn;
        const env = Math.max(0, 1 - t / 1.5);
        data[i] = Math.max(-1, Math.min(1, wave * env * 0.5));
      }
    });

    // 12. BGM — Multi-channel Korobeiniki with Echo, Sub-bass & 150 BPM Drums
    this.buffers.music = this._buildMusicBuffer();
  }

  _buildMusicBuffer() {
    const score = [
      [659.25, 0.4], [493.88, 0.2], [523.25, 0.2],
      [587.33, 0.4], [523.25, 0.2], [493.88, 0.2],
      [440.00, 0.4], [440.00, 0.2], [523.25, 0.2],
      [659.25, 0.4], [587.33, 0.2], [523.25, 0.2],
      [493.88, 0.6], [523.25, 0.2],
      [587.33, 0.4], [659.25, 0.4],
      [523.25, 0.4], [440.00, 0.4], [440.00, 0.4],
      [0, 0.2],
      [587.33, 0.6], [698.46, 0.2],
      [880.00, 0.4], [783.99, 0.2], [698.46, 0.2],
      [659.25, 0.6], [523.25, 0.2],
      [659.25, 0.4], [587.33, 0.2], [523.25, 0.2],
      [493.88, 0.4], [493.88, 0.2], [523.25, 0.2],
      [587.33, 0.4], [659.25, 0.4],
      [523.25, 0.4], [440.00, 0.4], [440.00, 0.4],
      [0, 0.4],
    ];

    const bassFreqs = [
      110.0, 82.41, 82.41, 73.42, 110.0, 110.0, 110.0, 110.0, 110.0,
      130.81, 98.0, 130.81, 82.41, 82.41, 82.41, 82.41, 110.0, 110.0, 110.0, 0.0,
      146.83, 146.83, 174.61, 130.81, 130.81, 130.81, 130.81, 130.81, 98.0, 130.81,
      82.41, 82.41, 82.41, 82.41, 82.41, 110.0, 110.0, 110.0, 0.0,
    ];

    const totalDuration = score.reduce((acc, s) => acc + s[1], 0);
    return this._createBuffer(totalDuration, (data, n, sr) => {
      const melodyBuf = new Float32Array(n);
      let mainPhase = 0;
      let bassPhase = 0;
      let noteIdx = 0;
      let noteStart = 0;
      let seed = 777;
      const nextNoise = () => {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return (seed / 0x7fffffff) * 2 - 1;
      };
      const delay1 = Math.floor(sr * 0.3);
      const delay2 = Math.floor(sr * 0.6);

      for (let i = 0; i < n; i++) {
        const t = i / sr;
        if (t >= noteStart + score[noteIdx][1]) {
          noteStart += score[noteIdx][1];
          noteIdx = (noteIdx + 1) % score.length;
        }
        const [noteFreq, noteDur] = score[noteIdx];
        const noteProg = (t - noteStart) / noteDur;

        // 1. Melody pulse
        let mainSample = 0;
        if (noteFreq > 0) {
          mainPhase += (2 * Math.PI * noteFreq) / sr;
          let env = 1;
          if (noteProg > 0.8) env = (1 - noteProg) / 0.2;
          else if (noteProg < 0.05) env = noteProg / 0.05;
          mainSample = (Math.sin(mainPhase) >= 0 ? 1 : -1) * 0.13 * env;
        }
        melodyBuf[i] = mainSample;

        // 2. Multi-tap echo
        let echo = 0;
        if (i >= delay1) echo += melodyBuf[i - delay1] * 0.35;
        if (i >= delay2) echo += melodyBuf[i - delay2] * 0.18;

        // 3. Sub-bass (Triangle + Saw)
        let bassSample = 0;
        const bf = bassFreqs[noteIdx];
        if (bf > 0) {
          bassPhase += (2 * Math.PI * (bf / 2)) / sr;
          const pn = (bassPhase % (2 * Math.PI)) / (2 * Math.PI);
          const tri = pn < 0.5 ? 4 * pn - 1 : 3 - 4 * pn;
          const saw = pn * 2 - 1;
          const bEnv = noteProg > 0.9 ? (1 - noteProg) / 0.1 : 0.85;
          bassSample = (tri * 0.75 + saw * 0.25) * 0.12 * bEnv;
        }

        // 4. 150 BPM Synth Drums
        let kick = 0, snare = 0, hat = 0;
        const tk = t % 0.8;
        if (tk < 0.12) {
          const kf = 160 * Math.exp(-tk * 35) + 40;
          kick = Math.sin(2 * Math.PI * kf * tk) * Math.exp(-tk * 20) * 0.18;
        }
        const ts = ((t - 0.4) % 0.8 + 0.8) % 0.8;
        if (ts < 0.16 && t >= 0.4) {
          snare = (nextNoise() * 0.75 + Math.sin(2 * Math.PI * 180 * ts) * 0.25) * Math.exp(-ts * 18) * 0.13;
        }
        const th = ((t - 0.2) % 0.4 + 0.4) % 0.4;
        if (th < 0.04 && t >= 0.2) {
          hat = nextNoise() * Math.exp(-th * 90) * 0.055;
        }

        data[i] = Math.max(-1, Math.min(1, mainSample + echo + bassSample + kick + snare + hat));
      }
    });
  }

  vibrate(pattern) {
    if (!this.isVibrationEnabled) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  playSFX(key, pitch = 1.0) {
    if (!this.isSoundEnabled) return;
    this.ensureInit().then((ok) => {
      if (!ok) return;
      const buf = this.buffers[key];
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = pitch;
        src.connect(this.sfxGain);
        src.start(0);
      } catch (_) {}
    });
  }

  _playBgmNow(offset = 0) {
    if (!this.isMusicEnabled || !this.ctx || !this.buffers.music) return;
    this._stopBgmNode();
    const buf = this.buffers.music;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.bgmGain);
    const startOffset = offset % buf.duration;
    src.start(0, startOffset);
    this.bgmSource = src;
    this.bgmStartedAt = this.ctx.currentTime - startOffset;
    this.bgmPlaying = true;
  }

  _stopBgmNode() {
    if (this.bgmSource) {
      try { this.bgmSource.stop(); } catch (_) {}
      this.bgmSource = null;
    }
    this.bgmPlaying = false;
  }

  startBgm(offset = 0) {
    this.wantBgm = true;
    this.bgmPausedAt = offset;
    if (!this.isMusicEnabled) return;
    this.ensureInit().then((ok) => {
      if (ok && this.wantBgm && this.isMusicEnabled) {
        this._playBgmNow(offset);
      }
    });
  }

  pauseBgm() {
    this.wantBgm = false;
    if (!this.bgmPlaying || !this.ctx) return;
    this.bgmPausedAt = this.ctx.currentTime - this.bgmStartedAt;
    this._stopBgmNode();
  }

  resumeBgm() {
    this.wantBgm = true;
    if (!this.isMusicEnabled) return;
    this.ensureInit().then((ok) => {
      if (ok && this.wantBgm && this.isMusicEnabled && !this.bgmPlaying) {
        this._playBgmNow(this.bgmPausedAt || 0);
      }
    });
  }

  stopBgm() {
    this.wantBgm = false;
    this._stopBgmNode();
    this.bgmPausedAt = 0;
  }

  setMusicEnabled(enabled) {
    this.isMusicEnabled = enabled;
    try { localStorage.setItem('neon_tetris_music', String(enabled)); } catch (_) {}
    if (!enabled) this._stopBgmNode();
    else if (this.wantBgm) this.resumeBgm();
  }

  setSoundEnabled(enabled) {
    this.isSoundEnabled = enabled;
    try { localStorage.setItem('neon_tetris_sfx', String(enabled)); } catch (_) {}
  }

  setVibrationEnabled(enabled) {
    this.isVibrationEnabled = enabled;
    try { localStorage.setItem('neon_tetris_vibe', String(enabled)); } catch (_) {}
  }
}

window.AudioEngine = new NeonAudioEngine();
