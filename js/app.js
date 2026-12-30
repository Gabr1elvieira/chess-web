/**
 * Controlador principal da interface do Xadrez Web.
 * Integra tabuleiro, clique/arrastar, modo local, bot IA, modo online (4 números) e relógio.
 */
(function (global) {
  'use strict';

  const { ChessEngine, AI, Sound, getPieceSVG, OnlineManager, FILES, RANKS } = global.ChessApp;

  const state = {
    engine: new ChessEngine(),
    mode: 'local', // 'local' | 'bot' | 'online'
    orientation: 'w', // 'w' ou 'b' na parte inferior
    selectedSquare: null, // { r, c }
    legalMovesForSelected: [],
    pendingPromotion: null, // { from, to }
    gameOverOverride: null, // { title, reason } para desistência ou tempo esgotado

    // Bot
    botColor: 'b',
    botDifficulty: 'medium',
    botThinking: false,
    botTimer: null,

    // Online
    online: null,
    onlineColor: null, // 'w' | 'b'
    onlineReady: false,

    // Relógio
    timeControlSeconds: 0,
    clocks: { w: 0, b: 0 },
    clockInterval: null,
    lastTick: null
  };

  // Referências DOM
  const els = {
    board: document.getElementById('chessBoard'),
    modeTabs: document.querySelectorAll('.mode-tab'),
    themeSelect: document.getElementById('themeSelect'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),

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

    timeControlSelect: document.getElementById('timeControlSelect'),
    newGameBtn: document.getElementById('newGameBtn'),
    undoBtn: document.getElementById('undoBtn'),
    flipBoardBtn: document.getElementById('flipBoardBtn'),
    resignBtn: document.getElementById('resignBtn'),
    movesList: document.getElementById('movesList'),

    promoModal: document.getElementById('promoModal'),
    promoChoices: document.getElementById('promoChoices'),

    gameOverModal: document.getElementById('gameOverModal'),
    gameOverTitle: document.getElementById('gameOverTitle'),
    gameOverReason: document.getElementById('gameOverReason'),
    rematchBtn: document.getElementById('rematchBtn'),
    closeGameOverBtn: document.getElementById('closeGameOverBtn')
  };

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
        const winner = turn === 'w' ? 'Pretas' : 'Brancas';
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
    if (isGameOver() || state.botThinking) return false;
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
          els.timeControlSelect.value = String(state.timeControlSeconds);
          state.onlineReady = true;
          startNewGameState(true);
        } else if (msg.type === 'move') {
          executeMove(msg.from.r, msg.from.c, msg.to.r, msg.to.c, msg.promotion || 'q', true);
          if (msg.clocks) {
            state.clocks = { ...msg.clocks };
            renderClocks();
          }
        } else if (msg.type === 'resign') {
          const winner = msg.color === 'w' ? 'Pretas' : 'Brancas';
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
    state.engine.reset();
    state.selectedSquare = null;
    state.legalMovesForSelected = [];
    state.pendingPromotion = null;
    state.gameOverOverride = null;
    els.promoModal.classList.add('hidden');
    els.gameOverModal.classList.add('hidden');

    if (state.mode === 'bot') {
      const playerColor = els.botPlayerColor.value;
      state.botColor = playerColor === 'w' ? 'b' : 'w';
      state.orientation = playerColor;
    } else if (state.mode === 'local') {
      state.orientation = 'w';
    } else if (state.mode === 'online' && !keepOnline) {
      state.orientation = state.onlineColor || 'w';
    }

    resetClocks();
    renderAll();

    if (state.mode === 'bot' && state.engine.turn === state.botColor) {
      scheduleBotMove();
    }
  }

  function switchMode(newMode) {
    if (state.mode === newMode) return;
    if (state.mode === 'online' && state.online) {
      state.online.disconnect(true);
      state.onlineReady = false;
      state.onlineColor = null;
      els.roomCodeBox.classList.add('hidden');
      setOnlineStatus('Crie uma sala para gerar um código de 4 números ou digite o código de um amigo.');
    }

    state.mode = newMode;
    els.modeTabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === newMode);
    });

    els.botPanel.classList.toggle('hidden', newMode !== 'bot');
    els.onlinePanel.classList.toggle('hidden', newMode !== 'online');
    els.undoBtn.disabled = newMode === 'online';

    startNewGameState();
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

  function executeMove(fromR, fromC, toR, toC, promotion = 'q', fromRemote = false) {
    const res = state.engine.makeMove(fromR, fromC, toR, toC, promotion);
    if (!res) return false;

    state.selectedSquare = null;
    state.legalMovesForSelected = [];

    // Inicia relógio após o primeiro lance
    startClockIfEnabled();

    // Sons
    const status = state.engine.getGameStatus();
    if (status.over) {
      stopClock();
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

    // Envia para oponente online se for jogada local
    if (state.mode === 'online' && !fromRemote && state.onlineReady) {
      state.online.send({
        type: 'move',
        from: { r: fromR, c: fromC },
        to: { r: toR, c: toC },
        promotion,
        clocks: { ...state.clocks }
      });
    }

    renderAll();

    if (status.over) {
      showGameOverModal(status.reason === 'checkmate' ? 'Xeque-mate!' : 'Empate', status.label);
      return true;
    }

    if (state.mode === 'bot' && state.engine.turn === state.botColor) {
      scheduleBotMove();
    }

    return true;
  }

  function scheduleBotMove() {
    if (isGameOver()) return;
    state.botThinking = true;
    renderStatus();

    const delay = state.botDifficulty === 'easy' ? 280 : state.botDifficulty === 'medium' ? 350 : 420;
    state.botTimer = setTimeout(() => {
      state.botTimer = null;
      if (state.mode !== 'bot' || isGameOver()) {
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

    // Se já tem peça selecionada e clicou num destino válido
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

    // Seleciona nova peça da vez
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

  function renderBoard() {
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

        if (
          lastMove &&
          ((lastMove.from.r === r && lastMove.from.c === c) ||
            (lastMove.to.r === r && lastMove.to.c === c))
        ) {
          sq.classList.add('last-move');
        }

        if (state.selectedSquare && state.selectedSquare.r === r && state.selectedSquare.c === c) {
          sq.classList.add('selected');
        }

        if (kingInCheckPos && kingInCheckPos.r === r && kingInCheckPos.c === c) {
          sq.classList.add('in-check');
        }

        // Coordenadas nas bordas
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

        // Peça
        const piece = state.engine.board[r][c];
        if (piece) {
          const pieceEl = document.createElement('div');
          pieceEl.className = 'piece';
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

        // Indicador de lance legal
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

    const getName = (color) => {
      const colorName = color === 'w' ? 'Brancas' : 'Pretas';
      if (state.mode === 'local') return `Jogador (${colorName})`;
      if (state.mode === 'bot') {
        if (color === state.botColor) {
          const diffMap = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };
          return `Bot — ${diffMap[state.botDifficulty]} (${colorName})`;
        }
        return `Você (${colorName})`;
      }
      if (state.mode === 'online') {
        if (!state.onlineReady) return colorName;
        return color === state.onlineColor ? `Você (${colorName})` : `Oponente Online (${colorName})`;
      }
      return colorName;
    };

    els.topPlayerName.textContent = getName(topColor);
    els.bottomPlayerName.textContent = getName(bottomColor);

    els.topAvatar.className = 'player-avatar ' + (topColor === 'w' ? 'white-avatar' : 'black-avatar');
    els.topAvatar.textContent = topColor === 'w' ? '♔' : '♚';
    els.bottomAvatar.className = 'player-avatar ' + (bottomColor === 'w' ? 'white-avatar' : 'black-avatar');
    els.bottomAvatar.textContent = bottomColor === 'w' ? '♔' : '♚';

    const activeTurn = !isGameOver() ? state.engine.turn : null;
    els.topPlayerBar.classList.toggle('active-turn', activeTurn === topColor);
    els.bottomPlayerBar.classList.toggle('active-turn', activeTurn === bottomColor);

    // Peças capturadas e vantagem material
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
    els.statusBox.className = 'status-box';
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

  function renderMovesList() {
    const hist = state.engine.history;
    if (hist.length === 0) {
      els.movesList.innerHTML = '<div class="moves-empty">Nenhum lance realizado ainda.</div>';
      return;
    }
    els.movesList.innerHTML = '';
    for (let i = 0; i < hist.length; i += 2) {
      const row = document.createElement('div');
      row.className = 'move-row';
      const num = Math.floor(i / 2) + 1;
      const wSan = hist[i] ? hist[i].san : '';
      const bSan = hist[i + 1] ? hist[i + 1].san : '';
      row.innerHTML = `<span class="move-num">${num}.</span><span>${wSan}</span><span>${bSan}</span>`;
      els.movesList.appendChild(row);
    }
    els.movesList.scrollTop = els.movesList.scrollHeight;
  }

  function renderAll() {
    renderBoard();
    renderPlayerBars();
    renderClocks();
    renderStatus();
    renderMovesList();
  }

  // Eventos da UI
  function bindEvents() {
    els.modeTabs.forEach((btn) => {
      btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });

    els.themeSelect.addEventListener('change', (e) => {
      document.body.classList.remove('theme-wood', 'theme-blue');
      if (e.target.value === 'wood') document.body.classList.add('theme-wood');
      if (e.target.value === 'blue') document.body.classList.add('theme-blue');
    });

    els.soundToggleBtn.addEventListener('click', () => {
      const next = !Sound.isEnabled();
      Sound.setEnabled(next);
      els.soundToggleBtn.textContent = next ? '🔊 Som' : '🔇 Mudo';
    });

    els.botDifficulty.addEventListener('change', (e) => {
      state.botDifficulty = e.target.value;
      renderPlayerBars();
    });

    els.botPlayerColor.addEventListener('change', () => {
      if (state.mode === 'bot') startNewGameState();
    });

    els.timeControlSelect.addEventListener('change', (e) => {
      state.timeControlSeconds = parseInt(e.target.value, 10) || 0;
      resetClocks();
    });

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
      if (state.mode === 'online' || state.botThinking) return;
      if (state.engine.history.length === 0) return;

      state.gameOverOverride = null;
      els.gameOverModal.classList.add('hidden');
      state.selectedSquare = null;
      state.legalMovesForSelected = [];

      if (state.mode === 'bot') {
        // Desfaz o lance do bot + o do jogador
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
      if (state.mode === 'online') {
        if (!state.onlineReady) return;
        state.online.send({ type: 'resign', color: state.onlineColor });
        const winner = state.onlineColor === 'w' ? 'Pretas' : 'Brancas';
        finishGameOverride('Você desistiu.', `${winner} venceram a partida.`);
      } else if (state.mode === 'bot') {
        const playerColor = state.botColor === 'w' ? 'b' : 'w';
        const winner = playerColor === 'w' ? 'Pretas (Bot)' : 'Brancas (Bot)';
        finishGameOverride('Você desistiu.', `${winner} venceram.`);
      } else {
        const loser = state.engine.turn === 'w' ? 'Brancas' : 'Pretas';
        const winner = state.engine.turn === 'w' ? 'Pretas' : 'Brancas';
        finishGameOverride(`${loser} desistiram.`, `${winner} venceram a partida.`);
      }
    });

    // Online: apenas 4 números no campo de código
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
      const code = els.joinCodeInput.value;
      state.onlineReady = false;
      state.online.joinRoom(code);
    });

    els.joinCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        els.joinRoomBtn.click();
      }
    });

    els.rematchBtn.addEventListener('click', () => {
      els.gameOverModal.classList.add('hidden');
      els.newGameBtn.click();
    });

    els.closeGameOverBtn.addEventListener('click', () => {
      els.gameOverModal.classList.add('hidden');
    });
  }

  // Inicialização
  setupOnlineManager();
  bindEvents();
  renderAll();
})(window);
