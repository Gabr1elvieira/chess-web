/**
 * Controlador principal do Xadrez Web (2 Seções: Tela Inicial + Tela do Tabuleiro).
 * Suporta 2 jogadores locais, Bot IA, Online (código de 4 números), temas personalizados e Tela Cheia.
 */
(function (global) {
  'use strict';

  const {
    ChessEngine, AI, Sound, getPieceSVG, setPieceTheme, getThemeMeta, getPieceLabel,
    OnlineManager, FILES, RANKS, toAlgebraic
  } = global.ChessApp;

  const ANIMATION_DURATION_MS = 280;

  const state = {
    engine: new ChessEngine(),
    mode: 'local', // 'local' | 'bot' | 'online'
    screen: 'home', // 'home' | 'game'
    orientation: 'w',
    selectedSquare: null,
    legalMovesForSelected: [],
    pendingPromotion: null,
    gameOverOverride: null,

    botColor: 'b',
    botDifficulty: 'medium',
    botThinking: false,
    botTimer: null,

    online: null,
    onlineColor: null,
    onlineReady: false,

    isAnimating: false,

    timeControlSeconds: 0,
    clocks: { w: 0, b: 0 },
    clockInterval: null,
    lastTick: null
  };

  const els = {
    homeScreen: document.getElementById('homeScreen'),
    gameScreen: document.getElementById('gameScreen'),
    modeCards: document.querySelectorAll('.mode-card'),
    timePills: document.querySelectorAll('.time-pill'),
    themeSelect: document.getElementById('themeSelect'),
    startGameBtn: document.getElementById('startGameBtn'),
    backToMenuBtn: document.getElementById('backToMenuBtn'),

    homeSoundBtn: document.getElementById('homeSoundBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    homeFullscreenBtn: document.getElementById('homeFullscreenBtn'),
    fullscreenToggleBtn: document.getElementById('fullscreenToggleBtn'),

    board: document.getElementById('chessBoard'),
    animationLayer: document.getElementById('animationLayer'),
    lastMoveBadge: document.getElementById('lastMoveBadge'),

    topPlayerBar: document.getElementById('topPlayerBar'),
    bottomPlayerBar: document.getElementById('bottomPlayerBar'),
    topAvatar: document.getElementById('topAvatar'),
    bottomAvatar: document.getElementById('bottomAvatar'),
    topPlayerName: document.getElementById('topPlayerName'),
    bottomPlayerName: document.getElementById('bottomPlayerName'),
    topCaptured: document.getElementById('topCaptured'),
    bottomCaptured: document.getElementById('bottomCaptured'),
    topClock: document.getElementById('topClock'),
    bottomClock: document.getElementById('bottomClock'),

    statusBox: document.getElementById('statusBox'),
    botPanel: document.getElementById('botPanel'),
    botDifficulty: document.getElementById('botDifficulty'),
    botPlayerColor: document.getElementById('botPlayerColor'),

    onlinePanel: document.getElementById('onlinePanel'),
    hostColorSelect: document.getElementById('hostColorSelect'),
    createRoomBtn: document.getElementById('createRoomBtn'),
    roomCodeBox: document.getElementById('roomCodeBox'),
    roomCodeValue: document.getElementById('roomCodeValue'),
    copyCodeBtn: document.getElementById('copyCodeBtn'),
    joinCodeInput: document.getElementById('joinCodeInput'),
    joinRoomBtn: document.getElementById('joinRoomBtn'),
    onlineStatus: document.getElementById('onlineStatus'),

    newGameBtn: document.getElementById('newGameBtn'),
    undoBtn: document.getElementById('undoBtn'),
    flipBoardBtn: document.getElementById('flipBoardBtn'),
    resignBtn: document.getElementById('resignBtn'),
    openHistoryBtn: document.getElementById('openHistoryBtn'),
    closeHistoryBtn: document.getElementById('closeHistoryBtn'),
    historyModal: document.getElementById('historyModal'),
    movesList: document.getElementById('movesList'),
    movesListMobile: document.getElementById('movesListMobile'),

    promoModal: document.getElementById('promoModal'),
    promoChoices: document.getElementById('promoChoices'),

    gameOverModal: document.getElementById('gameOverModal'),
    gameOverTitle: document.getElementById('gameOverTitle'),
    gameOverReason: document.getElementById('gameOverReason'),
    rematchBtn: document.getElementById('rematchBtn'),
    closeGameOverBtn: document.getElementById('closeGameOverBtn')
  };

  function showScreen(screenName) {
    state.screen = screenName;
    els.homeScreen.classList.toggle('hidden', screenName !== 'home');
    els.gameScreen.classList.toggle('hidden', screenName !== 'game');
    if (screenName === 'home') {
      stopClock();
      if (state.botTimer) {
        clearTimeout(state.botTimer);
        state.botTimer = null;
      }
      state.botThinking = false;
    } else {
      renderAll();
    }
  }

  function updateFullscreenUI() {
    const active = !!document.fullscreenElement || document.body.classList.contains('is-fullscreen');
    if (els.homeFullscreenBtn) {
      els.homeFullscreenBtn.textContent = active ? '✕ Sair Tela Cheia' : '⛶ Tela Cheia';
    }
    if (els.fullscreenToggleBtn) {
      els.fullscreenToggleBtn.textContent = active ? '🗗' : '⛶';
    }
  }

  function toggleFullscreen() {
    const isNativeFS = !!document.fullscreenElement;
    if (isNativeFS) {
      document.exitFullscreen().catch(() => {});
      document.body.classList.remove('is-fullscreen');
      updateFullscreenUI();
      return;
    }
    document.body.classList.toggle('is-fullscreen');
    if (document.body.classList.contains('is-fullscreen') && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    updateFullscreenUI();
  }

  function formatTime(sec) {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function stopClock() {
    if (state.clockInterval) {
      clearInterval(state.clockInterval);
      state.clockInterval = null;
    }
    state.lastTick = null;
  }

  function resetClocks() {
    stopClock();
    const secs = state.timeControlSeconds;
    state.clocks = { w: secs, b: secs };
    renderClocks();
  }

  function startClockIfEnabled() {
    if (state.timeControlSeconds <= 0 || isGameOver()) return;
    if (state.mode === 'online' && !state.onlineReady) return;
    if (state.clockInterval) return;

    state.lastTick = Date.now();
    state.clockInterval = setInterval(() => {
      if (isGameOver()) {
        stopClock();
        return;
      }
      const now = Date.now();
      const delta = (now - state.lastTick) / 1000;
      state.lastTick = now;

      const turn = state.engine.turn;
      state.clocks[turn] -= delta;
      if (state.clocks[turn] <= 0) {
        state.clocks[turn] = 0;
        renderClocks();
        stopClock();
        const winner = getThemeMeta().teams[turn === 'w' ? 'b' : 'w'];
        finishGameOverride('Tempo esgotado!', `${winner} venceram no tempo.`);
        return;
      }
      renderClocks();
    }, 200);
  }

  function isGameOver() {
    if (state.gameOverOverride) return true;
    return state.engine.getGameStatus().over;
  }

  function canHumanMoveNow() {
    if (isGameOver() || state.botThinking || state.isAnimating) return false;
    if (state.mode === 'local') return true;
    if (state.mode === 'bot') return state.engine.turn !== state.botColor;
    if (state.mode === 'online') {
      return state.onlineReady && state.engine.turn === state.onlineColor;
    }
    return false;
  }

  function setOnlineStatus(text, type = '') {
    els.onlineStatus.textContent = text;
    els.onlineStatus.className = 'online-status-text' + (type ? ' ' + type : '');
  }

  function setupOnlineManager() {
    state.online = new OnlineManager({
      onRoomCreated: ({ code }) => {
        els.roomCodeValue.textContent = code;
        els.roomCodeBox.classList.remove('hidden');
      },
      onStatus: ({ state: st, message }) => {
        setOnlineStatus(message, st === 'connected' ? 'connected' : '');
      },
      onError: (msg) => {
        setOnlineStatus(msg, 'error');
      },
      onConnected: ({ role }) => {
        Sound.notify();
        if (role === 'host') {
          let chosen = els.hostColorSelect.value;
          if (chosen === 'random') {
            chosen = Math.random() < 0.5 ? 'w' : 'b';
          }
          state.onlineColor = chosen;
          state.orientation = chosen;
          state.onlineReady = true;
          startNewGameState(true);
          showScreen('game');
          state.online.send({
            type: 'init',
            hostColor: chosen,
            timeControl: state.timeControlSeconds
          });
        }
      },
      onMessage: (msg) => {
        if (!msg || !msg.type) return;
        if (msg.type === 'init') {
          state.onlineColor = msg.hostColor === 'w' ? 'b' : 'w';
          state.orientation = state.onlineColor;
          state.timeControlSeconds = msg.timeControl || 0;
          syncTimePillsUI();
          state.onlineReady = true;
          startNewGameState(true);
          showScreen('game');
        } else if (msg.type === 'move') {
          executeMove(msg.from.r, msg.from.c, msg.to.r, msg.to.c, msg.promotion || 'q', true);
          if (msg.clocks) {
            state.clocks = { ...msg.clocks };
            renderClocks();
          }
        } else if (msg.type === 'resign') {
          const winner = getThemeMeta().teams[msg.color === 'w' ? 'b' : 'w'];
          finishGameOverride('Oponente desistiu!', `${winner} venceram a partida.`);
        } else if (msg.type === 'rematch') {
          state.onlineColor = state.onlineColor === 'w' ? 'b' : 'w';
          state.orientation = state.onlineColor;
          startNewGameState(true);
          Sound.notify();
        }
      },
      onDisconnected: (msg) => {
        state.onlineReady = false;
        stopClock();
        setOnlineStatus(msg, 'error');
        renderAll();
      }
    });
  }

  function startNewGameState(keepOnline = false) {
    if (state.botTimer) {
      clearTimeout(state.botTimer);
      state.botTimer = null;
    }
    state.botThinking = false;
    state.isAnimating = false;
    if (els.animationLayer) els.animationLayer.innerHTML = '';
    state.engine.reset();
    state.selectedSquare = null;
    state.legalMovesForSelected = [];
    state.pendingPromotion = null;
    state.gameOverOverride = null;
    els.promoModal.classList.add('hidden');
    els.gameOverModal.classList.add('hidden');
    els.historyModal.classList.add('hidden');

    if (state.mode === 'bot') {
      const playerColor = els.botPlayerColor.value;
      state.botColor = playerColor === 'w' ? 'b' : 'w';
      state.orientation = playerColor;
    } else if (state.mode === 'local') {
      state.orientation = 'w';
    } else if (state.mode === 'online' && !keepOnline) {
      state.orientation = state.onlineColor || 'w';
    }

    els.undoBtn.disabled = state.mode === 'online';
    resetClocks();
    renderAll();

    if (state.mode === 'bot' && state.engine.turn === state.botColor) {
      scheduleBotMove();
    }
  }

  function selectModeOnHome(newMode) {
    if (state.mode === 'online' && newMode !== 'online' && state.online) {
      state.online.disconnect(true);
      state.onlineReady = false;
      state.onlineColor = null;
      els.roomCodeBox.classList.add('hidden');
      setOnlineStatus('Crie uma sala para gerar um código de 4 números ou digite o código de um amigo.');
    }

    state.mode = newMode;
    els.modeCards.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === newMode);
    });
    els.botPanel.classList.toggle('hidden', newMode !== 'bot');
    els.onlinePanel.classList.toggle('hidden', newMode !== 'online');
    els.startGameBtn.classList.toggle('hidden', newMode === 'online');
  }

  function syncTimePillsUI() {
    els.timePills.forEach((btn) => {
      btn.classList.toggle('active', parseInt(btn.dataset.time, 10) === state.timeControlSeconds);
    });
  }

  function finishGameOverride(title, reason) {
    state.gameOverOverride = { title, reason };
    stopClock();
    Sound.gameOver();
    renderAll();
    showGameOverModal(title, reason);
  }

  function showGameOverModal(title, reason) {
    els.gameOverTitle.textContent = title;
    els.gameOverReason.textContent = reason;
    els.gameOverModal.classList.remove('hidden');
  }

  function toVisualCoords(r, c) {
    return state.orientation === 'w'
      ? { vr: r, vc: c }
      : { vr: 7 - r, vc: 7 - c };
  }

  function playMoveSound(res, status) {
    if (status.over) {
      Sound.gameOver();
    } else if (status.inCheck) {
      Sound.check();
    } else if (res.move.isCastle) {
      Sound.castle();
    } else if (res.move.captured) {
      Sound.capture();
    } else {
      Sound.move();
    }
  }

  function animateMovePieces(res, onComplete) {
    if (!els.animationLayer) {
      onComplete();
      return;
    }

    const { move } = res;
    const animations = [
      {
        from: move.from,
        to: move.to,
        color: move.color,
        type: move.promotion || move.piece
      }
    ];

    if (move.isCastle) {
      const row = move.from.r;
      if (move.isCastle === 'K') {
        animations.push({ from: { r: row, c: 7 }, to: { r: row, c: 5 }, color: move.color, type: 'r' });
      } else {
        animations.push({ from: { r: row, c: 0 }, to: { r: row, c: 3 }, color: move.color, type: 'r' });
      }
    }

    const hiddenDestinations = new Set(animations.map((a) => `${a.to.r},${a.to.c}`));
    state.isAnimating = true;
    renderBoard(hiddenDestinations);

    els.animationLayer.innerHTML = '';
    const clones = animations.map((anim) => {
      const start = toVisualCoords(anim.from.r, anim.from.c);
      const end = toVisualCoords(anim.to.r, anim.to.c);
      const el = document.createElement('div');
      el.className = 'animating-piece';
      const inner = document.createElement('div');
      inner.className = 'animating-piece-inner';
      inner.innerHTML = getPieceSVG(anim.color, anim.type);
      el.appendChild(inner);
      el.style.transform = `translate3d(${start.vc * 100}%, ${start.vr * 100}%, 0)`;
      els.animationLayer.appendChild(el);
      return { el, end };
    });

    void els.animationLayer.offsetWidth;

    requestAnimationFrame(() => {
      for (const { el, end } of clones) {
        el.style.transform = `translate3d(${end.vc * 100}%, ${end.vr * 100}%, 0)`;
      }
    });

    setTimeout(() => {
      els.animationLayer.innerHTML = '';
      state.isAnimating = false;
      onComplete();
    }, ANIMATION_DURATION_MS);
  }

  function executeMove(fromR, fromC, toR, toC, promotion = 'q', fromRemote = false) {
    const res = state.engine.makeMove(fromR, fromC, toR, toC, promotion);
    if (!res) return false;

    state.selectedSquare = null;
    state.legalMovesForSelected = [];

    startClockIfEnabled();

    const status = state.engine.getGameStatus();
    if (status.over) stopClock();

    if (state.mode === 'online' && !fromRemote && state.onlineReady) {
      state.online.send({
        type: 'move',
        from: { r: fromR, c: fromC },
        to: { r: toR, c: toC },
        promotion,
        clocks: { ...state.clocks }
      });
    }

    renderPlayerBars();
    renderClocks();
    renderStatus();
    renderLastMoveBadge();
    renderMovesList();

    setTimeout(() => playMoveSound(res, status), ANIMATION_DURATION_MS - 50);

    animateMovePieces(res, () => {
      renderAll();

      if (status.over) {
        showGameOverModal(status.reason === 'checkmate' ? 'Xeque-mate!' : 'Empate', status.label);
        return;
      }

      if (state.mode === 'bot' && state.engine.turn === state.botColor && state.screen === 'game') {
        scheduleBotMove();
      }
    });

    return true;
  }

  function scheduleBotMove() {
    if (isGameOver() || state.screen !== 'game') return;
    state.botThinking = true;
    renderStatus();

    const delay = state.botDifficulty === 'easy' ? 480 : state.botDifficulty === 'medium' ? 560 : 620;
    state.botTimer = setTimeout(() => {
      state.botTimer = null;
      if (state.mode !== 'bot' || isGameOver() || state.screen !== 'game') {
        state.botThinking = false;
        return;
      }
      const best = AI.getBestMove(state.engine, state.botDifficulty);
      state.botThinking = false;
      if (best) {
        executeMove(best.from.r, best.from.c, best.to.r, best.to.c, best.promotion || 'q');
      } else {
        renderAll();
      }
    }, delay);
  }

  function attemptMove(fromR, fromC, toR, toC) {
    if (!canHumanMoveNow()) return;
    const moves = state.engine.getLegalMovesForSquare(fromR, fromC);
    const matching = moves.filter((m) => m.to.r === toR && m.to.c === toC);
    if (matching.length === 0) return;

    if (matching.some((m) => m.promotion)) {
      openPromotionModal(fromR, fromC, toR, toC, state.engine.turn);
      return;
    }

    executeMove(fromR, fromC, toR, toC);
  }

  function openPromotionModal(fromR, fromC, toR, toC, color) {
    state.pendingPromotion = { from: { r: fromR, c: fromC }, to: { r: toR, c: toC } };
    els.promoChoices.innerHTML = '';
    for (const type of ['q', 'r', 'b', 'n']) {
      const btn = document.createElement('button');
      btn.className = 'promo-btn';
      btn.innerHTML = getPieceSVG(color, type);
      btn.addEventListener('click', () => {
        const p = state.pendingPromotion;
        state.pendingPromotion = null;
        els.promoModal.classList.add('hidden');
        if (p) {
          executeMove(p.from.r, p.from.c, p.to.r, p.to.c, type);
        }
      });
      els.promoChoices.appendChild(btn);
    }
    els.promoModal.classList.remove('hidden');
  }

  function handleSquareClick(r, c) {
    if (!canHumanMoveNow()) return;

    if (state.selectedSquare) {
      const isTarget = state.legalMovesForSelected.some((m) => m.to.r === r && m.to.c === c);
      if (isTarget) {
        attemptMove(state.selectedSquare.r, state.selectedSquare.c, r, c);
        return;
      }
      if (state.selectedSquare.r === r && state.selectedSquare.c === c) {
        state.selectedSquare = null;
        state.legalMovesForSelected = [];
        renderBoard();
        return;
      }
    }

    const piece = state.engine.board[r][c];
    if (piece && piece.color === state.engine.turn) {
      state.selectedSquare = { r, c };
      state.legalMovesForSelected = state.engine.getLegalMovesForSquare(r, c);
    } else {
      state.selectedSquare = null;
      state.legalMovesForSelected = [];
    }
    renderBoard();
  }

  function renderBoard(hiddenDestinations = null) {
    els.board.innerHTML = '';
    const lastEntry = state.engine.history[state.engine.history.length - 1];
    const lastMove = lastEntry ? lastEntry.move : null;
    const inCheckColor = state.engine.isInCheck(state.engine.turn) ? state.engine.turn : null;
    const kingInCheckPos = inCheckColor ? state.engine.findKing(inCheckColor) : null;

    const rows = state.orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
    const cols = state.orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = rows[vr];
        const c = cols[vc];
        const sq = document.createElement('div');
        const isLight = (r + c) % 2 === 0;
        sq.className = 'square ' + (isLight ? 'light' : 'dark');
        sq.dataset.r = r;
        sq.dataset.c = c;

        if (lastMove) {
          if (lastMove.from.r === r && lastMove.from.c === c) {
            sq.classList.add('last-move-from');
          } else if (lastMove.to.r === r && lastMove.to.c === c) {
            sq.classList.add('last-move-to');
          }
        }

        if (state.selectedSquare && state.selectedSquare.r === r && state.selectedSquare.c === c) {
          sq.classList.add('selected');
        }

        if (kingInCheckPos && kingInCheckPos.r === r && kingInCheckPos.c === c) {
          sq.classList.add('in-check');
        }

        if (vc === 0) {
          const rankSpan = document.createElement('span');
          rankSpan.className = 'coord-rank';
          rankSpan.textContent = RANKS[r];
          sq.appendChild(rankSpan);
        }
        if (vr === 7) {
          const fileSpan = document.createElement('span');
          fileSpan.className = 'coord-file';
          fileSpan.textContent = FILES[c];
          sq.appendChild(fileSpan);
        }

        const piece = state.engine.board[r][c];
        if (piece) {
          const pieceEl = document.createElement('div');
          pieceEl.className = 'piece';
          pieceEl.title = getPieceLabel(piece.color, piece.type);
          if (hiddenDestinations && hiddenDestinations.has(`${r},${c}`)) {
            pieceEl.classList.add('hidden-during-anim');
          }
          pieceEl.innerHTML = getPieceSVG(piece.color, piece.type);

          const draggable = canHumanMoveNow() && piece.color === state.engine.turn;
          pieceEl.draggable = draggable;
          if (draggable) {
            pieceEl.addEventListener('dragstart', (ev) => {
              state.selectedSquare = { r, c };
              state.legalMovesForSelected = state.engine.getLegalMovesForSquare(r, c);
              ev.dataTransfer.setData('text/plain', `${r},${c}`);
              ev.dataTransfer.effectAllowed = 'move';
            });
          }
          sq.appendChild(pieceEl);
        }

        const legalTarget = state.legalMovesForSelected.find((m) => m.to.r === r && m.to.c === c);
        if (legalTarget) {
          const indicator = document.createElement('div');
          indicator.className = legalTarget.captured ? 'capture-ring' : 'move-dot';
          sq.appendChild(indicator);
        }

        sq.addEventListener('click', () => handleSquareClick(r, c));

        sq.addEventListener('dragover', (ev) => {
          ev.preventDefault();
          sq.classList.add('drag-over');
        });
        sq.addEventListener('dragleave', () => {
          sq.classList.remove('drag-over');
        });
        sq.addEventListener('drop', (ev) => {
          ev.preventDefault();
          sq.classList.remove('drag-over');
          const data = ev.dataTransfer.getData('text/plain');
          if (!data) return;
          const [fr, fc] = data.split(',').map(Number);
          if (!Number.isNaN(fr) && !Number.isNaN(fc)) {
            attemptMove(fr, fc, r, c);
          }
        });

        els.board.appendChild(sq);
      }
    }
  }

  function renderPlayerBars() {
    const bottomColor = state.orientation;
    const topColor = bottomColor === 'w' ? 'b' : 'w';
    const themeMeta = getThemeMeta();

    const getName = (color) => {
      const teamName = themeMeta.teams[color];
      if (state.mode === 'local') return teamName;
      if (state.mode === 'bot') {
        if (color === state.botColor) {
          const diffMap = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };
          return `Bot (${diffMap[state.botDifficulty]}) — ${teamName}`;
        }
        return `Você — ${teamName}`;
      }
      if (state.mode === 'online') {
        if (!state.onlineReady) return teamName;
        return color === state.onlineColor ? `Você — ${teamName}` : `Oponente — ${teamName}`;
      }
      return teamName;
    };

    els.topPlayerName.textContent = getName(topColor);
    els.bottomPlayerName.textContent = getName(bottomColor);

    els.topAvatar.className = 'player-avatar ' + (topColor === 'w' ? 'white-avatar' : 'black-avatar');
    els.topAvatar.textContent = themeMeta.avatars[topColor];
    els.bottomAvatar.className = 'player-avatar ' + (bottomColor === 'w' ? 'white-avatar' : 'black-avatar');
    els.bottomAvatar.textContent = themeMeta.avatars[bottomColor];

    const activeTurn = !isGameOver() ? state.engine.turn : null;
    els.topPlayerBar.classList.toggle('active-turn', activeTurn === topColor);
    els.bottomPlayerBar.classList.toggle('active-turn', activeTurn === bottomColor);

    const cap = state.engine.getCapturedPieces();
    const renderCapRow = (el, color) => {
      el.innerHTML = '';
      const list = color === 'w' ? cap.byWhite : cap.byBlack;
      const enemyColor = color === 'w' ? 'b' : 'w';
      for (const type of list) {
        const span = document.createElement('span');
        span.className = 'captured-piece';
        span.innerHTML = getPieceSVG(enemyColor, type);
        el.appendChild(span);
      }
      const adv = color === 'w' ? cap.advantage : -cap.advantage;
      if (adv > 0) {
        const advEl = document.createElement('span');
        advEl.className = 'material-adv';
        advEl.textContent = `+${adv}`;
        el.appendChild(advEl);
      }
    };

    renderCapRow(els.topCaptured, topColor);
    renderCapRow(els.bottomCaptured, bottomColor);
  }

  function renderClocks() {
    const enabled = state.timeControlSeconds > 0;
    els.topClock.classList.toggle('hidden', !enabled);
    els.bottomClock.classList.toggle('hidden', !enabled);
    if (!enabled) return;

    const bottomColor = state.orientation;
    const topColor = bottomColor === 'w' ? 'b' : 'w';
    const turn = state.engine.turn;
    const running = !!state.clockInterval && !isGameOver();

    els.topClock.textContent = formatTime(state.clocks[topColor]);
    els.bottomClock.textContent = formatTime(state.clocks[bottomColor]);

    els.topClock.classList.toggle('running', running && turn === topColor);
    els.bottomClock.classList.toggle('running', running && turn === bottomColor);
    els.topClock.classList.toggle('low-time', state.clocks[topColor] <= 20);
    els.bottomClock.classList.toggle('low-time', state.clocks[bottomColor] <= 20);
  }

  function renderStatus() {
    els.statusBox.className = 'status-pill';
    if (state.gameOverOverride) {
      els.statusBox.classList.add('gameover');
      els.statusBox.textContent = `${state.gameOverOverride.title} ${state.gameOverOverride.reason}`;
      return;
    }

    if (state.mode === 'online' && !state.onlineReady) {
      els.statusBox.textContent = 'Aguardando conexão online...';
      return;
    }

    if (state.botThinking) {
      els.statusBox.textContent = 'Bot está pensando...';
      return;
    }

    const status = state.engine.getGameStatus();
    if (status.over) {
      els.statusBox.classList.add('gameover');
      els.statusBox.textContent = status.label;
    } else if (status.inCheck) {
      els.statusBox.classList.add('check');
      els.statusBox.textContent = status.label;
    } else {
      els.statusBox.textContent = status.label;
    }
  }

  function renderLastMoveBadge() {
    if (!els.lastMoveBadge) return;
    const lastEntry = state.engine.history[state.engine.history.length - 1];
    if (!lastEntry) {
      els.lastMoveBadge.innerHTML = '<span>Aguardando primeiro lance...</span>';
      return;
    }
    const { move, san } = lastEntry;
    const pieceName = getPieceLabel(move.color, move.piece);
    const fromSq = toAlgebraic(move.from.r, move.from.c);
    const toSq = toAlgebraic(move.to.r, move.to.c);
    const side = getThemeMeta().teams[move.color];
    els.lastMoveBadge.innerHTML = `<span>${side}: ${pieceName} (${fromSq} → ${toSq})</span><strong>${san}</strong>`;
  }

  function renderMovesListInto(container) {
    if (!container) return;
    const hist = state.engine.history;
    if (hist.length === 0) {
      container.innerHTML = '<div class="moves-empty">Nenhum lance realizado ainda.</div>';
      return;
    }
    container.innerHTML = '';
    for (let i = 0; i < hist.length; i += 2) {
      const row = document.createElement('div');
      row.className = 'move-row';
      const num = Math.floor(i / 2) + 1;
      const wSan = hist[i] ? hist[i].san : '';
      const bSan = hist[i + 1] ? hist[i + 1].san : '';
      row.innerHTML = `<span class="move-num">${num}.</span><span>${wSan}</span><span>${bSan}</span>`;
      container.appendChild(row);
    }
    container.scrollTop = container.scrollHeight;
  }

  function renderMovesList() {
    renderMovesListInto(els.movesList);
    renderMovesListInto(els.movesListMobile);
  }

  function renderAll() {
    renderBoard();
    renderPlayerBars();
    renderClocks();
    renderStatus();
    renderLastMoveBadge();
    renderMovesList();
  }

  function updateSoundUI() {
    const on = Sound.isEnabled();
    if (els.homeSoundBtn) els.homeSoundBtn.textContent = on ? '🔊 Som' : '🔇 Mudo';
    if (els.soundToggleBtn) els.soundToggleBtn.textContent = on ? '🔊' : '🔇';
  }

  function bindEvents() {
    // Seção 1: escolha de modo
    els.modeCards.forEach((btn) => {
      btn.addEventListener('click', () => selectModeOnHome(btn.dataset.mode));
    });

    // Seção 1: escolha de tempo
    els.timePills.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.timeControlSeconds = parseInt(btn.dataset.time, 10) || 0;
        syncTimePillsUI();
      });
    });

    // Botão Iniciar Partida (Local ou Bot)
    els.startGameBtn.addEventListener('click', () => {
      state.botDifficulty = els.botDifficulty.value;
      startNewGameState();
      showScreen('game');
    });

    // Voltar para Tela Inicial
    els.backToMenuBtn.addEventListener('click', () => {
      if (state.mode === 'online' && state.online) {
        state.online.disconnect(true);
        state.onlineReady = false;
        state.onlineColor = null;
        els.roomCodeBox.classList.add('hidden');
        setOnlineStatus('Crie uma sala para gerar um código de 4 números ou digite o código de um amigo.');
      }
      showScreen('home');
    });

    // Tela Cheia
    if (els.homeFullscreenBtn) els.homeFullscreenBtn.addEventListener('click', toggleFullscreen);
    if (els.fullscreenToggleBtn) els.fullscreenToggleBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        document.body.classList.remove('is-fullscreen');
      }
      updateFullscreenUI();
    });

    // Som
    const handleSoundToggle = () => {
      Sound.setEnabled(!Sound.isEnabled());
      updateSoundUI();
    };
    if (els.homeSoundBtn) els.homeSoundBtn.addEventListener('click', handleSoundToggle);
    if (els.soundToggleBtn) els.soundToggleBtn.addEventListener('click', handleSoundToggle);

    // Tema visual
    const applyTheme = (themeId) => {
      document.body.classList.remove('theme-wood', 'theme-blue', 'theme-batman-joker', 'theme-avengers');
      if (themeId !== 'emerald') {
        document.body.classList.add('theme-' + themeId);
      }
      setPieceTheme(themeId);
      try { localStorage.setItem('chess_web_theme', themeId); } catch (_) {}
      if (state.screen === 'game') renderAll();
    };

    els.themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));
    try {
      const savedTheme = localStorage.getItem('chess_web_theme');
      if (savedTheme && els.themeSelect.querySelector(`option[value="${savedTheme}"]`)) {
        els.themeSelect.value = savedTheme;
        applyTheme(savedTheme);
      }
    } catch (_) {}

    els.botDifficulty.addEventListener('change', (e) => {
      state.botDifficulty = e.target.value;
    });

    // Controles na Tela do Tabuleiro
    els.newGameBtn.addEventListener('click', () => {
      if (state.mode === 'online' && state.onlineReady) {
        state.online.send({ type: 'rematch' });
        state.onlineColor = state.onlineColor === 'w' ? 'b' : 'w';
        state.orientation = state.onlineColor;
        startNewGameState(true);
      } else {
        startNewGameState();
      }
    });

    els.undoBtn.addEventListener('click', () => {
      if (state.mode === 'online' || state.botThinking || state.isAnimating) return;
      if (state.engine.history.length === 0) return;

      state.gameOverOverride = null;
      els.gameOverModal.classList.add('hidden');
      state.selectedSquare = null;
      state.legalMovesForSelected = [];

      if (state.mode === 'bot') {
        state.engine.undo();
        if (state.engine.turn === state.botColor && state.engine.history.length > 0) {
          state.engine.undo();
        }
      } else {
        state.engine.undo();
      }
      renderAll();
    });

    els.flipBoardBtn.addEventListener('click', () => {
      state.orientation = state.orientation === 'w' ? 'b' : 'w';
      renderAll();
    });

    els.resignBtn.addEventListener('click', () => {
      if (isGameOver()) return;
      const teams = getThemeMeta().teams;
      if (state.mode === 'online') {
        if (!state.onlineReady) return;
        state.online.send({ type: 'resign', color: state.onlineColor });
        const winner = teams[state.onlineColor === 'w' ? 'b' : 'w'];
        finishGameOverride('Você desistiu.', `${winner} venceram a partida.`);
      } else if (state.mode === 'bot') {
        const winner = teams[state.botColor];
        finishGameOverride('Você desistiu.', `Bot (${winner}) venceu.`);
      } else {
        const loser = teams[state.engine.turn];
        const winner = teams[state.engine.turn === 'w' ? 'b' : 'w'];
        finishGameOverride(`${loser} desistiram.`, `${winner} venceram a partida.`);
      }
    });

    // Histórico modal no Mobile/APK
    if (els.openHistoryBtn) {
      els.openHistoryBtn.addEventListener('click', () => {
        renderMovesList();
        els.historyModal.classList.remove('hidden');
      });
    }
    if (els.closeHistoryBtn) {
      els.closeHistoryBtn.addEventListener('click', () => {
        els.historyModal.classList.add('hidden');
      });
    }

    // Online (4 números)
    els.joinCodeInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    });

    els.createRoomBtn.addEventListener('click', () => {
      state.onlineReady = false;
      state.online.createRoom();
    });

    els.copyCodeBtn.addEventListener('click', () => {
      const code = els.roomCodeValue.textContent;
      if (!code) return;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(() => {
          els.copyCodeBtn.textContent = 'Copiado!';
          setTimeout(() => { els.copyCodeBtn.textContent = 'Copiar'; }, 1500);
        }).catch(() => {});
      }
    });

    els.joinRoomBtn.addEventListener('click', () => {
      state.onlineReady = false;
      state.online.joinRoom(els.joinCodeInput.value);
    });

    els.joinCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') els.joinRoomBtn.click();
    });

    els.rematchBtn.addEventListener('click', () => {
      els.gameOverModal.classList.add('hidden');
      els.newGameBtn.click();
    });

    els.closeGameOverBtn.addEventListener('click', () => {
      els.gameOverModal.classList.add('hidden');
    });
  }

  setupOnlineManager();
  bindEvents();
  updateSoundUI();
  updateFullscreenUI();
  showScreen('home');
})(window);
