(() => {
  'use strict';

  // =========================================================
  // CONFIG & 10 NEON THEMES (from GameConfig)
  // =========================================================
  const COLUMNS = 10;
  const VISIBLE_ROWS = 20;
  const INVISIBLE_ROWS = 2;
  const BOARD_ROWS = VISIBLE_ROWS + INVISIBLE_ROWS;
  const MAX_LEVEL = 10;
  const LINE_CLEAR_DURATION = 0.35;
  const LOCK_DELAY = 0.5;
  const MAX_LOCK_DELAY = 1.2;
  const DAS_DELAY = 0.18;
  const ARR_RATE = 0.04;

  const THEMES = [
    { bgDark: '#0F0E13', bgGrid: '#14121B', gridLine: 'rgba(122,92,255,0.12)', borderNeon: '#7A5CFF', block1: '#7A5CFF', block2: '#00E5FF' }, // 1 Cyber Violet
    { bgDark: '#090D0F', bgGrid: '#0D171A', gridLine: 'rgba(0,255,204,0.12)',  borderNeon: '#00FFCC', block1: '#00FFCC', block2: '#FFEE58' }, // 2 Acid Cyan
    { bgDark: '#100A13', bgGrid: '#1B101E', gridLine: 'rgba(255,0,127,0.12)',  borderNeon: '#FF007F', block1: '#FF007F', block2: '#76FF03' }, // 3 Synthwave Pink
    { bgDark: '#110707', bgGrid: '#1C0D0D', gridLine: 'rgba(255,51,0,0.12)',   borderNeon: '#FF3300', block1: '#FF3300', block2: '#AB47BC' }, // 4 Crimson Red
    { bgDark: '#0A0800', bgGrid: '#130F00', gridLine: 'rgba(255,215,0,0.18)',  borderNeon: '#FFD700', block1: '#FFD700', block2: '#FFF8E1' }, // 5 Premium Gold
    { bgDark: '#030C1A', bgGrid: '#07172A', gridLine: 'rgba(0,119,255,0.12)',  borderNeon: '#0077FF', block1: '#0077FF', block2: '#FFFFFF' }, // 6 Electric Blue
    { bgDark: '#061406', bgGrid: '#0A1F0A', gridLine: 'rgba(57,255,20,0.12)',  borderNeon: '#39FF14', block1: '#39FF14', block2: '#FFFF00' }, // 7 Toxic Green
    { bgDark: '#140026', bgGrid: '#1F003A', gridLine: 'rgba(157,0,255,0.12)',  borderNeon: '#9D00FF', block1: '#9D00FF', block2: '#FF00FF' }, // 8 Deep Purple
    { bgDark: '#1A0500', bgGrid: '#260A00', gridLine: 'rgba(255,69,0,0.12)',   borderNeon: '#FF4500', block1: '#FF4500', block2: '#FF0000' }, // 9 Inferno
    { bgDark: '#0A0A0A', bgGrid: '#141414', gridLine: 'rgba(229,228,226,0.18)',borderNeon: '#E5E4E2', block1: '#E5E4E2', block2: '#FFD700' }, // 10 ULTRA PLATINUM
  ];

  const LEVEL_THRESHOLDS = [0, 10, 25, 45, 70, 100, 135, 175, 220, 270];
  const GRAVITY_SPEEDS = [0.80, 0.72, 0.63, 0.55, 0.47, 0.40, 0.35, 0.31, 0.28, 0.25];
  const LINE_BASE_SCORES = [0, 100, 300, 500, 800];

  function getTheme(level) {
    return THEMES[Math.max(0, Math.min(THEMES.length - 1, level - 1))];
  }

  function getThemeBlockColor(type, level) {
    const t = getTheme(level);
    return (type === 'I' || type === 'O' || type === 'L' || type === 'J') ? t.block1 : t.block2;
  }

  // =========================================================
  // TETROMINOES & SRS WALL KICKS
  // =========================================================
  const SHAPES = {
    I: [
      [[0,1],[1,1],[2,1],[3,1]],
      [[2,0],[2,1],[2,2],[2,3]],
      [[0,2],[1,2],[2,2],[3,2]],
      [[1,0],[1,1],[1,2],[1,3]],
    ],
    O: [
      [[0,0],[1,0],[0,1],[1,1]],
      [[0,0],[1,0],[0,1],[1,1]],
      [[0,0],[1,0],[0,1],[1,1]],
      [[0,0],[1,0],[0,1],[1,1]],
    ],
    T: [
      [[1,0],[0,1],[1,1],[2,1]],
      [[1,0],[1,1],[2,1],[1,2]],
      [[0,1],[1,1],[2,1],[1,2]],
      [[1,0],[0,1],[1,1],[1,2]],
    ],
    L: [
      [[2,0],[0,1],[1,1],[2,1]],
      [[1,0],[1,1],[1,2],[2,2]],
      [[0,1],[1,1],[2,1],[0,2]],
      [[0,0],[1,0],[1,1],[1,2]],
    ],
    J: [
      [[0,0],[0,1],[1,1],[2,1]],
      [[1,0],[2,0],[1,1],[1,2]],
      [[0,1],[1,1],[2,1],[2,2]],
      [[1,0],[1,1],[0,2],[1,2]],
    ],
    S: [
      [[1,0],[2,0],[0,1],[1,1]],
      [[1,0],[1,1],[2,1],[2,2]],
      [[1,1],[2,1],[0,2],[1,2]],
      [[0,0],[0,1],[1,1],[1,2]],
    ],
    Z: [
      [[0,0],[1,0],[1,1],[2,1]],
      [[2,0],[1,1],[2,1],[1,2]],
      [[0,1],[1,1],[1,2],[2,2]],
      [[1,0],[0,1],[1,1],[0,2]],
    ],
  };

  const KICKS_3X3 = {
    '0->1': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
    '1->0': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
    '1->2': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
    '2->1': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
    '2->3': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    '3->2': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
    '3->0': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
    '0->3': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
  };

  const KICKS_I = {
    '0->1': [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
    '1->0': [[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
    '1->2': [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
    '2->1': [[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
    '2->3': [[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
    '3->2': [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
    '3->0': [[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
    '0->3': [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
  };

  const PIECE_TYPES = ['I', 'O', 'T', 'L', 'J', 'S', 'Z'];

  function createPiece(type) {
    return { type, rot: 0, x: type === 'O' ? 4 : 3, y: 0 };
  }

  function getPiecePoints(piece, x = piece.x, y = piece.y, rot = piece.rot) {
    return SHAPES[piece.type][rot].map(([dx, dy]) => [x + dx, y + dy]);
  }

  // =========================================================
  // GAME STATE
  // =========================================================
  const state = {
    mode: 'menu', // menu | playing | paused | gameover
    startingLevel: 1,
    level: 1,
    score: 0,
    displayedScore: 0,
    lines: 0,
    highScore: parseInt(localStorage.getItem('neon_tetris_highscore') || '0', 10) || 0,
    playerName: localStorage.getItem('neon_tetris_player') || 'PLAYER 1',
    isModern: (localStorage.getItem('neon_tetris_modern') ?? 'true') === 'true',
    isGhost: (localStorage.getItem('neon_tetris_ghost') ?? 'true') === 'true',
    quality: localStorage.getItem('neon_tetris_quality') || 'high',
    padMode: localStorage.getItem('neon_tetris_pad') || 'auto', // auto | on | off

    grid: [],
    bag: [],
    active: null,
    held: null,
    hasHeldThisTurn: false,
    gravityTimer: 0,
    softDropping: false,
    lockTimer: 0,
    totalLockTimer: 0,
    isLocking: false,

    isClearing: false,
    clearingRows: [],
    clearTimer: 0,

    floatingText: null,
    floatingTimer: 0,

    cellSize: 28,
    boardX: 0,
    boardY: 0,
    boardW: 0,
    boardH: 0,
  };

  // =========================================================
  // VISUAL EFFECTS & PARTICLES
  // =========================================================
  const effects = {
    shakeTime: 0, shakeDur: 1, shakeIntensity: 0, shakeX: 0, shakeY: 0,
    timeScale: 1, slowTimer: 0, slowDur: 0, slowTarget: 1,
    flashAlpha: 0, flashColor: '#FFFFFF',
    boardScale: 1, scaleTimer: 0, scaleDur: 0, scaleIntensity: 0,
    trails: [], lastPos: null, lastRot: null,
    stars: [], starTime: 0, particles: [],

    triggerShake(dur, intensity) {
      if (state.quality === 'low') return;
      let q = intensity;
      if (state.quality === 'ultra') q *= 1.3;
      if (state.quality === 'medium') q *= 0.6;
      this.shakeTime = dur;
      this.shakeDur = dur > 0 ? dur : 1;
      this.shakeIntensity = q;
    },

    triggerSlowMo(dur, scale = 0.2) {
      this.slowTimer = dur;
      this.slowDur = dur;
      this.slowTarget = scale;
      this.timeScale = scale;
    },

    triggerFlash(alpha, color = '#FFFFFF') {
      if (state.quality === 'low') return;
      this.flashAlpha = Math.max(0, Math.min(1, alpha));
      this.flashColor = color;
    },

    triggerBoardPulse(dur, intensity) {
      if (state.quality === 'low') return;
      this.scaleTimer = dur;
      this.scaleDur = dur;
      this.scaleIntensity = intensity;
    },

    spawnParticle(x, y, vx, vy, color, size, life) {
      const limit = state.quality === 'low' ? 30 : state.quality === 'medium' ? 80 : 200;
      if (this.particles.length >= limit) return;
      this.particles.push({ x, y, vx, vy, color, size, life, maxLife: life });
    },

    spawnShockwave(row, color) {
      const y = state.boardY + (row - INVISIBLE_ROWS) * state.cellSize + state.cellSize / 2;
      const cx = state.boardX + state.boardW / 2;
      const count = state.quality === 'low' ? 10 : 30;
      for (let i = 0; i < count; i++) {
        const speed = 250 + Math.random() * 350;
        const dir = Math.random() > 0.5 ? 1 : -1;
        this.spawnParticle(
          cx + (Math.random() - 0.5) * 30,
          y + (Math.random() - 0.5) * 4,
          dir * speed,
          (Math.random() - 0.5) * 15,
          color,
          1.5 + Math.random() * 2.5,
          0.15 + Math.random() * 0.25
        );
      }
    },

    spawnLineBurst(row, color) {
      const y = state.boardY + (row - INVISIBLE_ROWS) * state.cellSize + state.cellSize / 2;
      const perCol = state.quality === 'low' ? 1 : 3;
      for (let c = 0; c < COLUMNS; c++) {
        const x = state.boardX + c * state.cellSize + state.cellSize / 2;
        for (let p = 0; p < perCol; p++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 80;
          this.spawnParticle(
            x + (Math.random() - 0.5) * state.cellSize,
            y + (Math.random() - 0.5) * state.cellSize,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            color,
            3 + Math.random() * 3,
            0.35 + Math.random() * 0.35
          );
        }
      }
    },

    spawnElectricBurst(row, color) {
      const y = state.boardY + (row - INVISIBLE_ROWS) * state.cellSize + state.cellSize / 2;
      const count = state.quality === 'ultra' ? 5 : 2;
      for (let c = 0; c < COLUMNS; c += 2) {
        const x = state.boardX + c * state.cellSize + state.cellSize / 2;
        for (let p = 0; p < count; p++) {
          const ang = Math.random() * Math.PI;
          const spd = 100 + Math.random() * 150;
          this.spawnParticle(x, y, Math.cos(ang) * spd, -Math.sin(ang) * spd * 2, color, 1 + Math.random() * 2, 0.15 + Math.random() * 0.2);
        }
      }
    },

    spawnEnergyExplosion(row, color) {
      const y = state.boardY + (row - INVISIBLE_ROWS) * state.cellSize + state.cellSize / 2;
      const cx = state.boardX + state.boardW / 2;
      const count = state.quality === 'ultra' ? 40 : 18;
      for (let p = 0; p < count; p++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 50 + Math.random() * 250;
        this.spawnParticle(cx, y, Math.cos(ang) * spd, Math.sin(ang) * spd, color, 3 + Math.random() * 6, 0.4 + Math.random() * 0.4);
      }
    },

    spawnTetrisBlast(row, color) {
      const y = state.boardY + (row - INVISIBLE_ROWS) * state.cellSize + state.cellSize / 2;
      const count = state.quality === 'ultra' ? 7 : 4;
      for (let c = 0; c < COLUMNS; c++) {
        const x = state.boardX + c * state.cellSize + state.cellSize / 2;
        for (let p = 0; p < count; p++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 150 + Math.random() * 300;
          this.spawnParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, color, 2 + Math.random() * 4, 0.5 + Math.random() * 0.5);
        }
      }
    },

    initStars(w, h) {
      this.stars = [];
      const count = state.quality === 'low' ? 0 : state.quality === 'medium' ? 18 : state.quality === 'high' ? 42 : 75;
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          speed: 10 + Math.random() * 30,
          size: 1 + Math.random() * 2.4,
          opacity: 0.1 + Math.random() * 0.4,
          wobbleSpeed: 0.5 + Math.random() * 2,
          wobbleOff: Math.random() * Math.PI * 2,
        });
      }
    },

    update(dt, w, h) {
      this.starTime += dt;
      for (const s of this.stars) {
        s.x += Math.sin(this.starTime * s.wobbleSpeed + s.wobbleOff) * 0.45;
        s.y -= s.speed * dt;
        if (s.y < -10) { s.x = Math.random() * w; s.y = h + 10; }
      }

      if (state.quality !== 'low' && state.active && state.mode === 'playing' && !state.isClearing) {
        if (
          this.lastPos &&
          (this.lastPos[0] !== state.active.x || this.lastPos[1] !== state.active.y || this.lastRot !== state.active.rot)
        ) {
          this.trails.push({
            type: state.active.type,
            x: this.lastPos[0],
            y: this.lastPos[1],
            rot: this.lastRot,
            life: 0.15,
            maxLife: 0.15,
          });
        }
        this.lastPos = [state.active.x, state.active.y];
        this.lastRot = state.active.rot;
      } else {
        this.lastPos = null;
      }
      this.trails = this.trails.filter((tr) => { tr.life -= dt; return tr.life > 0; });

      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        if (this.shakeTime <= 0) { this.shakeX = 0; this.shakeY = 0; }
        else {
          const prog = Math.max(0, Math.min(1, this.shakeTime / this.shakeDur));
          const mag = this.shakeIntensity * prog;
          this.shakeX = (Math.random() * 2 - 1) * mag;
          this.shakeY = (Math.random() * 2 - 1) * mag;
        }
      }

      if (this.slowTimer > 0) {
        this.slowTimer -= dt;
        if (this.slowTimer <= 0) this.timeScale = 1;
        else {
          const prog = 1 - Math.max(0, Math.min(1, this.slowTimer / this.slowDur));
          this.timeScale = this.slowTarget + (1 - this.slowTarget) * prog * prog;
        }
      }

      if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.5);

      if (this.scaleTimer > 0) {
        this.scaleTimer -= dt;
        if (this.scaleTimer <= 0) this.boardScale = 1;
        else {
          const prog = Math.max(0, Math.min(1, this.scaleTimer / this.scaleDur));
          this.boardScale = 1 + this.scaleIntensity * Math.sin(prog * Math.PI);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    },

    reset() {
      this.shakeTime = 0; this.shakeX = 0; this.shakeY = 0;
      this.timeScale = 1; this.slowTimer = 0; this.flashAlpha = 0;
      this.boardScale = 1; this.scaleTimer = 0;
      this.trails = []; this.particles = []; this.lastPos = null;
    },
  };

  // =========================================================
  // BOARD & BAG HELPERS
  // =========================================================
  function resetGrid() {
    state.grid = Array.from({ length: BOARD_ROWS }, () => Array(COLUMNS).fill(null));
  }

  function refillBag() {
    const chunk = [...PIECE_TYPES];
    for (let i = chunk.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chunk[i], chunk[j]] = [chunk[j], chunk[i]];
    }
    state.bag.push(...chunk);
  }

  function pullNextPiece() {
    while (state.bag.length < 7) refillBag();
    return createPiece(state.bag.shift());
  }

  function isValidPoints(pts) {
    for (const [x, y] of pts) {
      if (x < 0 || x >= COLUMNS || y >= BOARD_ROWS) return false;
      if (y >= 0 && state.grid[y][x] !== null) return false;
    }
    return true;
  }

  function isOnGround(piece) {
    return !isValidPoints(getPiecePoints(piece, piece.x, piece.y + 1, piece.rot));
  }

  function getGhostOffset(piece) {
    let off = 0;
    while (isValidPoints(getPiecePoints(piece, piece.x, piece.y + off + 1, piece.rot))) off++;
    return off;
  }

  function showFloatingText(text, duration) {
    state.floatingText = text;
    state.floatingTimer = duration;
    const el = document.getElementById('floating-text');
    el.textContent = text;
    el.classList.remove('hidden');
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  }

  function calculateLevel(totalLines) {
    let lvl = state.startingLevel;
    for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
      if (totalLines >= LEVEL_THRESHOLDS[i]) lvl = i + 1;
    }
    return Math.max(state.startingLevel, Math.min(MAX_LEVEL, lvl));
  }

  function saveHighScore() {
    if (state.score > state.highScore) {
      state.highScore = state.score;
      try { localStorage.setItem('neon_tetris_highscore', String(state.highScore)); } catch (_) {}
    }
  }

  // =========================================================
  // CORE ACTIONS
  // =========================================================
  function moveHorizontal(dx) {
    if (state.mode !== 'playing' || state.isClearing || !state.active) return false;
    const pts = getPiecePoints(state.active, state.active.x + dx, state.active.y, state.active.rot);
    if (isValidPoints(pts)) {
      state.active.x += dx;
      if (state.isLocking) state.lockTimer = 0;
      window.AudioEngine.playSFX('move');
      return true;
    }
    return false;
  }

  function rotate(clockwise) {
    if (state.mode !== 'playing' || state.isClearing || !state.active) return;
    const p = state.active;
    const fromRot = p.rot;
    const toRot = clockwise ? (fromRot + 1) % 4 : (fromRot + 3) % 4;

    if (!state.isModern) {
      if (isValidPoints(getPiecePoints(p, p.x, p.y, toRot))) {
        p.rot = toRot;
        if (state.isLocking) state.lockTimer = 0;
        window.AudioEngine.playSFX('rotate');
      }
      return;
    }

    if (p.type === 'O') {
      window.AudioEngine.playSFX('rotate');
      return;
    }

    const key = `${fromRot}->${toRot}`;
    const kicks = (p.type === 'I' ? KICKS_I[key] : KICKS_3X3[key]) || [[0, 0]];
    for (const [kx, ky] of kicks) {
      if (isValidPoints(getPiecePoints(p, p.x + kx, p.y + ky, toRot))) {
        p.x += kx;
        p.y += ky;
        p.rot = toRot;
        if (state.isLocking) state.lockTimer = 0;
        window.AudioEngine.playSFX('rotate');
        return;
      }
    }
  }

  function hardDrop() {
    if (state.mode !== 'playing' || state.isClearing || !state.active) return;
    const dist = getGhostOffset(state.active);
    state.active.y += dist;
    state.score += dist * 2;
    saveHighScore();
    window.AudioEngine.playSFX('drop');
    window.AudioEngine.vibrate(22);
    effects.triggerShake(0.12, 4.0);
    lockActivePiece();
  }

  function holdPiece() {
    if (!state.isModern || state.mode !== 'playing' || state.isClearing || !state.active || state.hasHeldThisTurn) return;
    const curType = state.active.type;
    if (state.held) {
      const prevType = state.held;
      state.held = curType;
      state.active = createPiece(prevType);
    } else {
      state.held = curType;
      state.active = pullNextPiece();
    }
    state.hasHeldThisTurn = true;
    state.lockTimer = 0;
    state.totalLockTimer = 0;
    state.isLocking = false;
    window.AudioEngine.playSFX('hold');
    window.AudioEngine.vibrate(12);
    renderSidePanels();
  }

  function lockActivePiece() {
    const p = state.active;
    if (!p) return;
    const pts = getPiecePoints(p);
    let toppedOut = false;
    for (const [x, y] of pts) {
      if (y < INVISIBLE_ROWS) toppedOut = true;
      if (y >= 0 && y < BOARD_ROWS && x >= 0 && x < COLUMNS) {
        state.grid[y][x] = p.type;
      }
    }
    window.AudioEngine.playSFX('lock');

    const fullRows = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      if (state.grid[r].every((cell) => cell !== null)) fullRows.push(r);
    }

    state.lockTimer = 0;
    state.totalLockTimer = 0;
    state.isLocking = false;

    if (fullRows.length > 0) {
      state.isClearing = true;
      state.clearingRows = fullRows;
      state.clearTimer = 0;
      triggerLineClearEffects(fullRows);
      return;
    }

    if (toppedOut) {
      triggerGameOver();
      return;
    }

    spawnNextTurnPiece();
  }

  function spawnNextTurnPiece() {
    state.active = pullNextPiece();
    state.hasHeldThisTurn = false;
    state.gravityTimer = 0;
    renderSidePanels();
    if (!isValidPoints(getPiecePoints(state.active))) triggerGameOver();
  }

  function triggerLineClearEffects(rows) {
    const count = rows.length;
    const isUltra = state.level >= 10;
    const themeColor = getTheme(state.level).borderNeon;

    const sfxMap = { 1: 'clear', 2: 'clear_double', 3: 'clear_triple', 4: 'tetris' };
    window.AudioEngine.playSFX(sfxMap[Math.min(4, count)]);

    // Haptic vibration
    if (count === 1) window.AudioEngine.vibrate(25);
    else if (count === 2) window.AudioEngine.vibrate([30, 30, 30]);
    else if (count === 3) window.AudioEngine.vibrate([40, 25, 50]);
    else window.AudioEngine.vibrate([60, 30, 60, 30, 90]);

    if (count === 1) showFloatingText('NICE!', 1.0);
    else if (count === 2) showFloatingText('GOOD!', 1.5);
    else if (count === 3) showFloatingText('EXCELLENT!', 1.5);
    else showFloatingText('AMAZING!', 2.0);

    if (count === 1) effects.triggerShake(0.15, isUltra ? 4.0 : 2.5);
    else if (count === 2) effects.triggerShake(0.22, isUltra ? 6.0 : 4.0);
    else if (count === 3) effects.triggerShake(0.35, isUltra ? 10.0 : 6.5);
    else effects.triggerShake(isUltra ? 0.70 : 0.50, isUltra ? 18.0 : 12.0);

    if (count === 1) effects.triggerBoardPulse(0.20, 0.02);
    else if (count === 2) effects.triggerBoardPulse(0.25, 0.04);
    else if (count === 3) effects.triggerBoardPulse(0.30, 0.06);
    else effects.triggerBoardPulse(0.40, 0.10);

    const burstColor = count >= 4 ? '#FFFFFF' : count === 3 ? '#FF9900' : count === 2 ? '#00E5FF' : themeColor;
    effects.triggerFlash(count >= 4 ? 0.80 : count === 3 ? 0.50 : count === 2 ? 0.30 : 0.15, burstColor);

    for (const r of rows) {
      effects.spawnShockwave(r, burstColor);
      if (count === 1) effects.spawnLineBurst(r, themeColor);
      else if (count === 2) effects.spawnElectricBurst(r, '#00E5FF');
      else if (count === 3) effects.spawnEnergyExplosion(r, '#FF9900');
      else {
        effects.spawnTetrisBlast(r, '#FFFFFF');
        effects.spawnTetrisBlast(r, themeColor);
      }
      if (isUltra) effects.spawnLineBurst(r, '#FFD700');
    }

    if (count === 3) effects.triggerSlowMo(0.25, 0.3);
    else if (count >= 4) effects.triggerSlowMo(0.4, 0.15);
  }

  function finishLineClear() {
    const count = state.clearingRows.length;
    const prevLevel = state.level;

    let gained = LINE_BASE_SCORES[Math.min(4, count)] * state.level;
    if (state.level >= 10) gained = Math.floor(gained * 1.5);
    state.score += gained;
    state.lines += count;
    state.level = calculateLevel(state.lines);
    saveHighScore();

    if (state.level > prevLevel) {
      applyThemeCSS(state.level);
      window.AudioEngine.playSFX('levelup');
      window.AudioEngine.vibrate([50, 40, 80]);
      effects.triggerFlash(1.0, getTheme(state.level).borderNeon);
      effects.triggerShake(1.0, 16.0);
      showFloatingText('LEVEL UP', 2.5);
    }

    const rowSet = new Set(state.clearingRows);
    const remaining = state.grid.filter((_, idx) => !rowSet.has(idx));
    while (remaining.length < BOARD_ROWS) remaining.unshift(Array(COLUMNS).fill(null));
    state.grid = remaining;
    state.isClearing = false;
    state.clearingRows = [];
    state.clearTimer = 0;

    spawnNextTurnPiece();
    updateHudDOM();
  }

  // =========================================================
  // GAME LIFECYCLE
  // =========================================================
  function startGame() {
    resetGrid();
    state.bag = [];
    state.score = 0;
    state.displayedScore = 0;
    state.lines = 0;
    state.level = state.startingLevel;
    state.held = null;
    state.hasHeldThisTurn = false;
    state.isClearing = false;
    state.clearingRows = [];
    state.clearTimer = 0;
    state.gravityTimer = 0;
    state.softDropping = false;
    state.lockTimer = 0;
    state.totalLockTimer = 0;
    state.isLocking = false;
    state.floatingText = null;
    state.floatingTimer = 0;
    document.getElementById('floating-text').classList.add('hidden');

    effects.reset();
    state.active = pullNextPiece();
    state.mode = 'playing';

    applyThemeCSS(state.level);
    document.getElementById('menu-overlay').classList.add('hidden');
    document.getElementById('pause-overlay').classList.add('hidden');
    document.getElementById('gameover-overlay').classList.add('hidden');
    document.getElementById('hud-overlay').classList.remove('hidden');

    syncControlsVisibility();
    updateHudDOM();
    renderSidePanels();
    window.AudioEngine.startBgm();
  }

  function pauseGame() {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    window.AudioEngine.playSFX('rotate');
    window.AudioEngine.pauseBgm();
    document.getElementById('pause-ultra-badge').classList.toggle('hidden', state.level < 10);
    syncAudioButtons();
    document.getElementById('pause-overlay').classList.remove('hidden');
  }

  function resumeGame() {
    if (state.mode !== 'paused') return;
    window.AudioEngine.playSFX('rotate');
    state.mode = 'playing';
    document.getElementById('pause-overlay').classList.add('hidden');
    window.AudioEngine.resumeBgm();
  }

  function triggerGameOver() {
    state.mode = 'gameover';
    const isNewHS = state.score > 0 && state.score >= state.highScore;
    saveHighScore();
    window.AudioEngine.stopBgm();
    window.AudioEngine.playSFX('gameover');
    window.AudioEngine.vibrate([120, 60, 180]);

    const isUltra = state.level >= 10;
    document.getElementById('go-ultra-badge').classList.toggle('hidden', !isUltra);
    document.getElementById('go-ultra-bonus').classList.toggle('hidden', !isUltra);

    const hsBanner = document.getElementById('go-new-highscore');
    hsBanner.classList.toggle('hidden', !isNewHS);
    hsBanner.textContent = isUltra ? '★ NEW ULTRA HIGH SCORE! ★' : 'NEW HIGH SCORE!';

    document.getElementById('go-player').textContent = state.playerName;
    document.getElementById('go-score').textContent = String(state.score);
    document.getElementById('go-level').textContent = String(state.level);
    document.getElementById('go-lines').textContent = String(state.lines);
    document.getElementById('gameover-overlay').classList.remove('hidden');
  }

  function returnToMenu() {
    window.AudioEngine.playSFX('rotate');
    state.mode = 'menu';
    window.AudioEngine.stopBgm();
    applyThemeCSS(state.startingLevel);
    document.getElementById('hud-overlay').classList.add('hidden');
    document.getElementById('pause-overlay').classList.add('hidden');
    document.getElementById('gameover-overlay').classList.add('hidden');
    document.getElementById('menu-overlay').classList.remove('hidden');
    updateMenuUI();
  }

  // =========================================================
  // RENDERING
  // =========================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const holdCanvas = document.getElementById('hold-canvas');
  const holdCtx = holdCanvas.getContext('2d');
  const nextCanvas = document.getElementById('next-canvas');
  const nextCtx = nextCanvas.getContext('2d');

  function isGamepadShown() {
    if (state.padMode === 'on') return true;
    if (state.padMode === 'off') return false;
    return window.innerWidth < 820 || window.matchMedia('(pointer: coarse)').matches;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padShown = isGamepadShown();
    const topPad = 104;
    const bottomPad = padShown ? 138 : 22;
    const sidePad = w < 600 ? 84 : 200;

    const cellSize = Math.floor(
      Math.min((w - sidePad) / COLUMNS, (h - topPad - bottomPad) / VISIBLE_ROWS)
    );
    state.cellSize = Math.max(13, cellSize);
    state.boardW = state.cellSize * COLUMNS;
    state.boardH = state.cellSize * VISIBLE_ROWS;
    state.boardX = Math.floor((w - state.boardW) / 2 - (w < 600 ? 22 : 0));
    state.boardY = Math.floor(topPad + (h - topPad - bottomPad - state.boardH) / 2);

    effects.initStars(w, h);
  }

  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }

  function drawNeonCube(c, x, y, size, color, opacity = 1) {
    const pad = 1.5;
    const rx = x + pad, ry = y + pad, rw = size - pad * 2, rh = size - pad * 2;
    const low = state.quality === 'low';

    c.save();
    c.globalAlpha = opacity;
    if (!low) { c.shadowColor = color; c.shadowBlur = 9; }

    if (low) {
      c.fillStyle = color;
    } else {
      const grad = c.createLinearGradient(rx, ry, rx + rw, ry + rh);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(20, 18, 30, 0.72)');
      c.fillStyle = grad;
    }

    drawRoundedRect(c, rx, ry, rw, rh, 5);
    c.fill();

    c.shadowBlur = 0;
    if (!low) {
      c.strokeStyle = 'rgba(255,255,255,0.62)';
      c.lineWidth = 1.2;
      drawRoundedRect(c, rx + 1, ry + 1, rw - 2, rh - 2, 4);
      c.stroke();
    }
    c.restore();
  }

  function renderSidePanels() {
    holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
    if (state.held) {
      drawMiniPiece(holdCtx, state.held, holdCanvas.width / 2, holdCanvas.height / 2, 12, state.hasHeldThisTurn ? 0.35 : 1);
    }

    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    const next3 = state.bag.slice(0, 3);
    next3.forEach((type, idx) => {
      drawMiniPiece(nextCtx, type, nextCanvas.width / 2, 26 + idx * 50, 12, 1);
    });
  }

  function drawMiniPiece(c, type, cx, cy, size, opacity) {
    const pts = SHAPES[type][0];
    let minX = 9, maxX = -1, minY = 9, maxY = -1;
    for (const [x, y] of pts) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const pw = (maxX - minX + 1) * size;
    const ph = (maxY - minY + 1) * size;
    const ox = cx - pw / 2 - minX * size;
    const oy = cy - ph / 2 - minY * size;
    const color = getThemeBlockColor(type, state.level);
    for (const [x, y] of pts) drawNeonCube(c, ox + x * size, oy + y * size, size, color, opacity);
  }

  function renderFrame() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const lvl = state.mode === 'menu' ? state.startingLevel : state.level;
    const theme = getTheme(lvl);

    if (state.quality === 'low') {
      ctx.fillStyle = theme.bgDark;
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, theme.bgDark);
      bgGrad.addColorStop(0.65, theme.bgGrid);
      bgGrad.addColorStop(1, theme.bgDark);
      ctx.fillStyle = bgGrad;
    }
    ctx.fillRect(0, 0, w, h);

    for (const s of effects.stars) {
      ctx.save();
      ctx.globalAlpha = s.opacity;
      ctx.fillStyle = theme.borderNeon;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (state.mode === 'menu') return;

    ctx.save();
    if (effects.shakeX !== 0 || effects.shakeY !== 0) ctx.translate(effects.shakeX, effects.shakeY);

    if (effects.boardScale !== 1) {
      const cx = state.boardX + state.boardW / 2;
      const cy = state.boardY + state.boardH / 2;
      ctx.translate(cx, cy);
      ctx.scale(effects.boardScale, effects.boardScale);
      ctx.translate(-cx, -cy);
    }

    ctx.fillStyle = theme.bgGrid;
    ctx.fillRect(state.boardX, state.boardY, state.boardW, state.boardH);

    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = 1;
    for (let c = 1; c < COLUMNS; c++) {
      const gx = state.boardX + c * state.cellSize;
      ctx.beginPath(); ctx.moveTo(gx, state.boardY); ctx.lineTo(gx, state.boardY + state.boardH); ctx.stroke();
    }
    for (let r = 1; r < VISIBLE_ROWS; r++) {
      const gy = state.boardY + r * state.cellSize;
      ctx.beginPath(); ctx.moveTo(state.boardX, gy); ctx.lineTo(state.boardX + state.boardW, gy); ctx.stroke();
    }

    ctx.save();
    if (state.quality !== 'low') { ctx.shadowColor = theme.borderNeon; ctx.shadowBlur = 14; }
    ctx.strokeStyle = theme.borderNeon;
    ctx.lineWidth = 3;
    ctx.strokeRect(state.boardX, state.boardY, state.boardW, state.boardH);
    ctx.restore();

    const clearingSet = new Set(state.clearingRows);
    for (let r = INVISIBLE_ROWS; r < BOARD_ROWS; r++) {
      let alpha = 1;
      if (state.isClearing && clearingSet.has(r)) {
        alpha = 0.3 + 0.7 * Math.abs(Math.sin(2 * Math.PI * 15 * state.clearTimer));
      }
      for (let c = 0; c < COLUMNS; c++) {
        const type = state.grid[r][c];
        if (type) {
          drawNeonCube(ctx, state.boardX + c * state.cellSize, state.boardY + (r - INVISIBLE_ROWS) * state.cellSize, state.cellSize, getThemeBlockColor(type, state.level), alpha);
        }
      }
    }

    if (state.active && state.isGhost && !state.isClearing) {
      const gOff = getGhostOffset(state.active);
      if (gOff > 0) {
        const col = getThemeBlockColor(state.active.type, state.level);
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 2;
        for (const [x, y] of getPiecePoints(state.active, state.active.x, state.active.y + gOff, state.active.rot)) {
          if (y >= INVISIBLE_ROWS) {
            drawRoundedRect(ctx, state.boardX + x * state.cellSize + 2, state.boardY + (y - INVISIBLE_ROWS) * state.cellSize + 2, state.cellSize - 4, state.cellSize - 4, 4.5);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    if (state.active && !state.isClearing) {
      for (const tr of effects.trails) {
        const op = (tr.life / tr.maxLife) * 0.35;
        const col = getThemeBlockColor(tr.type, state.level);
        for (const [x, y] of getPiecePoints({ type: tr.type }, tr.x, tr.y, tr.rot)) {
          if (y >= INVISIBLE_ROWS) drawNeonCube(ctx, state.boardX + x * state.cellSize, state.boardY + (y - INVISIBLE_ROWS) * state.cellSize, state.cellSize, col, op);
        }
      }
      const activeCol = getThemeBlockColor(state.active.type, state.level);
      for (const [x, y] of getPiecePoints(state.active)) {
        if (y >= INVISIBLE_ROWS) drawNeonCube(ctx, state.boardX + x * state.cellSize, state.boardY + (y - INVISIBLE_ROWS) * state.cellSize, state.cellSize, activeCol, 1);
      }
    }

    for (const p of effects.particles) {
      const prog = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = prog;
      ctx.fillStyle = p.color;
      if (state.quality !== 'low') { ctx.shadowColor = p.color; ctx.shadowBlur = 6; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    if (effects.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = effects.flashAlpha;
      ctx.fillStyle = effects.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  // =========================================================
  // MAIN GAME LOOP
  // =========================================================
  const das = { dir: 0, timer: 0, arrTimer: 0 };
  let lastTime = performance.now();

  function tick(now) {
    const unscaledDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    effects.update(unscaledDt, window.innerWidth, window.innerHeight);

    // Smooth animated score counter
    if (state.displayedScore < state.score) {
      state.displayedScore = Math.min(state.score, state.displayedScore + Math.max(1, Math.ceil((state.score - state.displayedScore) * 0.22)));
      document.getElementById('hud-score').textContent = String(state.displayedScore);
    }

    if (state.floatingTimer > 0) {
      state.floatingTimer -= unscaledDt;
      const el = document.getElementById('floating-text');
      if (state.floatingTimer <= 0) {
        state.floatingTimer = 0;
        el.classList.add('hidden');
        el.style.opacity = '1';
      } else if (state.floatingTimer < 0.5) {
        el.style.opacity = String(state.floatingTimer / 0.5);
      }
    }

    if (state.mode === 'playing') {
      const dt = unscaledDt * effects.timeScale;

      if (das.dir !== 0 && !state.isClearing) {
        das.timer += unscaledDt;
        if (das.timer >= DAS_DELAY) {
          das.arrTimer += unscaledDt;
          while (das.arrTimer >= ARR_RATE) {
            das.arrTimer -= ARR_RATE;
            moveHorizontal(das.dir);
          }
        }
      }

      if (state.isClearing) {
        state.clearTimer += dt;
        if (state.clearTimer >= LINE_CLEAR_DURATION) finishLineClear();
      } else if (state.active) {
        const baseInterval = GRAVITY_SPEEDS[Math.min(MAX_LEVEL, state.level) - 1];
        const interval = state.softDropping ? Math.min(0.045, baseInterval * 0.1) : baseInterval;
        state.gravityTimer += dt;

        if (state.gravityTimer >= interval) {
          state.gravityTimer = 0;
          if (!isOnGround(state.active)) {
            state.active.y += 1;
            if (state.softDropping) {
              state.score += 1;
              saveHighScore();
              updateHudDOM();
            }
          }
        }

        if (isOnGround(state.active)) {
          state.isLocking = true;
          state.lockTimer += dt;
          state.totalLockTimer += dt;
          if (state.lockTimer >= LOCK_DELAY || state.totalLockTimer >= MAX_LOCK_DELAY) lockActivePiece();
        } else {
          state.isLocking = false;
          state.lockTimer = 0;
        }
      }
    }

    renderFrame();
    requestAnimationFrame(tick);
  }

  // =========================================================
  // UI BINDINGS & THEME APPLICATION
  // =========================================================
  function applyThemeCSS(level) {
    const t = getTheme(level);
    const root = document.documentElement.style;
    root.setProperty('--bg-dark', t.bgDark);
    root.setProperty('--bg-grid', t.bgGrid);
    root.setProperty('--border-neon', t.borderNeon);
    root.setProperty('--block-1', t.block1);
    root.setProperty('--block-2', t.block2);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', t.borderNeon);
  }

  function updateHudDOM() {
    const isUltra = state.level >= 10;
    document.getElementById('hud-highscore-label').textContent = `HIGH SCORE - ${state.playerName}`;
    document.getElementById('hud-highscore').textContent = String(state.highScore).padStart(6, '0');
    document.getElementById('hud-score').textContent = String(state.displayedScore);
    document.getElementById('hud-level').textContent = String(state.level);
    document.getElementById('hud-lines').textContent = String(state.lines);
    document.getElementById('hud-ultra-badge').classList.toggle('hidden', !isUltra);
    document.getElementById('hud-stats-bar').classList.toggle('ultra', isUltra);
  }

  function syncAudioButtons() {
    const mOn = window.AudioEngine.isMusicEnabled;
    const sOn = window.AudioEngine.isSoundEnabled;
    const vOn = window.AudioEngine.isVibrationEnabled;

    document.getElementById('btn-toggle-music').classList.toggle('muted', !mOn);
    document.getElementById('btn-toggle-sfx').classList.toggle('muted', !sOn);

    document.getElementById('btn-opt-music').textContent = `MUSIC: ${mOn ? 'ON' : 'OFF'}`;
    document.getElementById('btn-opt-sfx').textContent = `SFX: ${sOn ? 'ON' : 'OFF'}`;
    document.getElementById('btn-opt-vibe').textContent = `VIBE: ${vOn ? 'ON' : 'OFF'}`;

    document.getElementById('btn-pause-music').textContent = `MUSIC: ${mOn ? 'ON' : 'OFF'}`;
    document.getElementById('btn-pause-sfx').textContent = `SFX: ${sOn ? 'ON' : 'OFF'}`;
    document.getElementById('btn-pause-vibe').textContent = `VIBE: ${vOn ? 'ON' : 'OFF'}`;
  }

  function syncControlsVisibility() {
    const pad = document.getElementById('virtual-gamepad');
    pad.classList.remove('auto-hide', 'force-show', 'force-hide');
    if (state.padMode === 'on') pad.classList.add('force-show');
    else if (state.padMode === 'off') pad.classList.add('force-hide');
    else pad.classList.add('auto-hide');

    // Modern vs Classic controls parity
    document.getElementById('hold-card').classList.toggle('hidden', !state.isModern);
    document.getElementById('pad-hold-btn').style.visibility = state.isModern ? 'visible' : 'hidden';
    document.getElementById('pad-rot-ccw').classList.toggle('hidden', !state.isModern);
    resizeCanvas();
  }

  function updateMenuUI() {
    const isUltra = state.startingLevel === 10;
    document.getElementById('ultra-stars').classList.toggle('hidden', !isUltra);
    document.getElementById('title-subtitle').textContent = isUltra ? 'ULTRA' : 'ARCADE';
    document.getElementById('btn-play').textContent = isUltra ? '★ PLAY ULTRA ★' : 'PLAY ARCADE';
    document.getElementById('menu-highscore-card').classList.toggle('ultra', isUltra);
    document.getElementById('menu-player-name').textContent = state.playerName;
    document.getElementById('menu-highscore').textContent = String(state.highScore).padStart(6, '0');
    document.getElementById('player-name-input').value = state.playerName;

    document.querySelectorAll('.lvl-btn').forEach((btn) => {
      btn.classList.toggle('selected', parseInt(btn.dataset.level, 10) === state.startingLevel);
    });
    document.getElementById('btn-level-ultra').classList.toggle('selected', isUltra);

    document.getElementById('btn-opt-mode').textContent = `MODE: ${state.isModern ? 'MODERN' : 'CLASSIC'}`;
    document.getElementById('btn-opt-ghost').textContent = `GHOST: ${state.isGhost ? 'ON' : 'OFF'}`;
    document.getElementById('btn-opt-quality').textContent = `GFX: ${state.quality.toUpperCase()}`;
    document.getElementById('btn-opt-pad').textContent = `PAD: ${state.padMode.toUpperCase()}`;
    syncAudioButtons();
  }

  function initUI() {
    const grid = document.getElementById('level-grid');
    for (let i = 1; i <= 9; i++) {
      const btn = document.createElement('button');
      btn.className = 'lvl-btn';
      btn.dataset.level = String(i);
      btn.textContent = String(i);
      btn.style.setProperty('--lvl-color', getTheme(i).borderNeon);
      btn.addEventListener('click', () => {
        state.startingLevel = i;
        applyThemeCSS(i);
        updateMenuUI();
        window.AudioEngine.playSFX('move');
      });
      grid.appendChild(btn);
    }

    document.getElementById('btn-level-ultra').addEventListener('click', () => {
      state.startingLevel = 10;
      applyThemeCSS(10);
      updateMenuUI();
      window.AudioEngine.playSFX('rotate');
    });

    document.getElementById('btn-play').addEventListener('click', () => {
      window.AudioEngine.ensureInit();
      window.AudioEngine.playSFX('rotate');
      startGame();
    });

    document.getElementById('player-name-input').addEventListener('input', (e) => {
      state.playerName = (e.target.value || 'PLAYER 1').toUpperCase().slice(0, 10);
      document.getElementById('menu-player-name').textContent = state.playerName;
      try { localStorage.setItem('neon_tetris_player', state.playerName); } catch (_) {}
    });

    const toggleMusic = () => {
      window.AudioEngine.setMusicEnabled(!window.AudioEngine.isMusicEnabled);
      syncAudioButtons();
    };
    const toggleSfx = () => {
      window.AudioEngine.setSoundEnabled(!window.AudioEngine.isSoundEnabled);
      if (window.AudioEngine.isSoundEnabled) window.AudioEngine.playSFX('move');
      syncAudioButtons();
    };
    const toggleVibe = () => {
      window.AudioEngine.setVibrationEnabled(!window.AudioEngine.isVibrationEnabled);
      if (window.AudioEngine.isVibrationEnabled) window.AudioEngine.vibrate(20);
      syncAudioButtons();
    };

    document.getElementById('btn-toggle-music').addEventListener('click', toggleMusic);
    document.getElementById('btn-opt-music').addEventListener('click', toggleMusic);
    document.getElementById('btn-pause-music').addEventListener('click', toggleMusic);

    document.getElementById('btn-toggle-sfx').addEventListener('click', toggleSfx);
    document.getElementById('btn-opt-sfx').addEventListener('click', toggleSfx);
    document.getElementById('btn-pause-sfx').addEventListener('click', toggleSfx);

    document.getElementById('btn-opt-vibe').addEventListener('click', toggleVibe);
    document.getElementById('btn-pause-vibe').addEventListener('click', toggleVibe);

    document.getElementById('btn-opt-mode').addEventListener('click', () => {
      state.isModern = !state.isModern;
      try { localStorage.setItem('neon_tetris_modern', String(state.isModern)); } catch (_) {}
      window.AudioEngine.playSFX('move');
      updateMenuUI();
    });

    document.getElementById('btn-opt-ghost').addEventListener('click', () => {
      state.isGhost = !state.isGhost;
      try { localStorage.setItem('neon_tetris_ghost', String(state.isGhost)); } catch (_) {}
      window.AudioEngine.playSFX('move');
      updateMenuUI();
    });

    document.getElementById('btn-opt-quality').addEventListener('click', () => {
      const order = ['low', 'medium', 'high', 'ultra'];
      state.quality = order[(order.indexOf(state.quality) + 1) % order.length];
      try { localStorage.setItem('neon_tetris_quality', state.quality); } catch (_) {}
      effects.initStars(window.innerWidth, window.innerHeight);
      window.AudioEngine.playSFX('move');
      updateMenuUI();
    });

    document.getElementById('btn-opt-pad').addEventListener('click', () => {
      const order = ['auto', 'on', 'off'];
      state.padMode = order[(order.indexOf(state.padMode) + 1) % order.length];
      try { localStorage.setItem('neon_tetris_pad', state.padMode); } catch (_) {}
      window.AudioEngine.playSFX('move');
      updateMenuUI();
    });

    // HUD & Modal buttons
    document.getElementById('btn-pause').addEventListener('click', pauseGame);
    document.getElementById('btn-resume').addEventListener('click', resumeGame);
    document.getElementById('btn-restart-pause').addEventListener('click', () => { window.AudioEngine.playSFX('rotate'); startGame(); });
    document.getElementById('btn-menu-pause').addEventListener('click', returnToMenu);
    document.getElementById('btn-retry').addEventListener('click', () => { window.AudioEngine.playSFX('rotate'); startGame(); });
    document.getElementById('btn-menu-go').addEventListener('click', returnToMenu);
    document.getElementById('hold-card').addEventListener('click', holdPiece);

    // Virtual Gamepad buttons
    document.querySelectorAll('[data-action]').forEach((btn) => {
      const action = btn.dataset.action;
      const onDown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (action === 'left') { moveHorizontal(-1); das.dir = -1; das.timer = 0; das.arrTimer = 0; }
        else if (action === 'right') { moveHorizontal(1); das.dir = 1; das.timer = 0; das.arrTimer = 0; }
        else if (action === 'down') { state.softDropping = true; }
        else if (action === 'rotateCW') { rotate(true); }
        else if (action === 'rotateCCW') { rotate(false); }
        else if (action === 'hardDrop') { hardDrop(); }
        else if (action === 'hold') { holdPiece(); }
      };
      const onUp = (e) => {
        e.stopPropagation();
        if ((action === 'left' && das.dir === -1) || (action === 'right' && das.dir === 1)) das.dir = 0;
        if (action === 'down') state.softDropping = false;
      };
      btn.addEventListener('pointerdown', onDown);
      btn.addEventListener('pointerup', onUp);
      btn.addEventListener('pointercancel', onUp);
      btn.addEventListener('pointerleave', onUp);
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (state.mode === 'playing') pauseGame();
        else if (state.mode === 'paused') resumeGame();
        return;
      }
      if (e.code === 'KeyM') { toggleMusic(); return; }
      if (state.mode !== 'playing' || e.repeat) return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          e.preventDefault();
          moveHorizontal(-1); das.dir = -1; das.timer = 0; das.arrTimer = 0;
          break;
        case 'ArrowRight':
        case 'KeyD':
          e.preventDefault();
          moveHorizontal(1); das.dir = 1; das.timer = 0; das.arrTimer = 0;
          break;
        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          state.softDropping = true;
          break;
        case 'Space':
          e.preventDefault();
          hardDrop();
          break;
        case 'ArrowUp':
        case 'KeyX':
          e.preventDefault();
          rotate(true);
          break;
        case 'KeyZ':
          e.preventDefault();
          rotate(false);
          break;
        case 'KeyC':
        case 'ShiftLeft':
        case 'ShiftRight':
          e.preventDefault();
          holdPiece();
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && das.dir === -1) das.dir = 0;
      if ((e.code === 'ArrowRight' || e.code === 'KeyD') && das.dir === 1) das.dir = 0;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') state.softDropping = false;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') pauseGame();
    });

    // Arcade Touch Gesture Engine (exact match to Flutter main.dart)
    let ptrStartX = 0, ptrStartY = 0, dragX = 0, ptrDownMs = 0;
    let didHoriz = false, didDrop = false, ptrActive = false;

    canvas.addEventListener('pointerdown', (e) => {
      if (state.mode !== 'playing' || state.isClearing) return;
      ptrActive = true;
      ptrDownMs = performance.now();
      ptrStartX = e.clientX;
      ptrStartY = e.clientY;
      dragX = e.clientX;
      didHoriz = false;
      didDrop = false;
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!ptrActive || state.mode !== 'playing' || state.isClearing) return;
      const dxTotal = e.clientX - ptrStartX;
      const dyTotal = e.clientY - ptrStartY;
      const dragDx = e.clientX - dragX;

      if (!didDrop && dyTotal > 60 && dyTotal > Math.abs(dxTotal) * 1.4) {
        didDrop = true;
        hardDrop();
        return;
      }
      if (didDrop) return;

      if (dragDx > 30) {
        moveHorizontal(1);
        dragX = e.clientX;
        didHoriz = true;
      } else if (dragDx < -30) {
        moveHorizontal(-1);
        dragX = e.clientX;
        didHoriz = true;
      }

      if (!didHoriz && dyTotal > 35) {
        state.softDropping = true;
      }
    });

    const onPtrEnd = (e) => {
      state.softDropping = false;
      if (!ptrActive) return;
      ptrActive = false;
      if (state.mode !== 'playing' || state.isClearing) return;
      const dur = performance.now() - ptrDownMs;
      const dist = Math.hypot(e.clientX - ptrStartX, e.clientY - ptrStartY);
      if (dur < 180 && dist < 14 && !didHoriz && !didDrop) {
        rotate(true);
      }
    };
    canvas.addEventListener('pointerup', onPtrEnd);
    canvas.addEventListener('pointercancel', () => { ptrActive = false; state.softDropping = false; });

    // PWA Install Prompt
    let deferredPrompt = null;
    const installBtn = document.getElementById('btn-install');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      installBtn.classList.remove('hidden');
    });
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBtn.classList.add('hidden');
    });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // =========================================================
  // BOOT
  // =========================================================
  resetGrid();
  applyThemeCSS(state.startingLevel);
  initUI();
  updateMenuUI();
  syncControlsVisibility();
  window.addEventListener('resize', resizeCanvas);
  requestAnimationFrame(tick);
})();
