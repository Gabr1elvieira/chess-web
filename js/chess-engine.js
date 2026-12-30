/**
 * Motor completo de Xadrez em JavaScript puro (sem dependências).
 * Suporta todas as regras oficiais: roque, en passant, promoção,
 * xeque, xeque-mate, afogamento, regra dos 50 lances, repetição tripla e material insuficiente.
 */
(function (global) {
  'use strict';

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

  const PIECE_TYPES = {
    PAWN: 'p',
    KNIGHT: 'n',
    BISHOP: 'b',
    ROOK: 'r',
    QUEEN: 'q',
    KING: 'k'
  };

  const COLORS = {
    WHITE: 'w',
    BLACK: 'b'
  };

  const PIECE_VALUES = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 0
  };

  function oppositeColor(color) {
    return color === 'w' ? 'b' : 'w';
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function toAlgebraic(r, c) {
    return FILES[c] + RANKS[r];
  }

  function fromAlgebraic(sq) {
    if (!sq || sq.length !== 2) return null;
    const c = FILES.indexOf(sq[0]);
    const r = RANKS.indexOf(sq[1]);
    if (c === -1 || r === -1) return null;
    return { r, c };
  }

  class ChessEngine {
    constructor(fen) {
      this.reset();
      if (fen) this.loadFEN(fen);
    }

    reset() {
      this.board = Array.from({ length: 8 }, () => Array(8).fill(null));
      this.turn = 'w';
      this.castling = { wK: true, wQ: true, bK: true, bQ: true };
      this.enPassant = null; // { r, c }
      this.halfMoveClock = 0;
      this.fullMoveNumber = 1;
      this.history = [];
      this.positionCounts = {};
      this.setupInitialBoard();
      this.recordPosition();
    }

    setupInitialBoard() {
      const backRank = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
      for (let c = 0; c < 8; c++) {
        this.board[0][c] = { type: backRank[c], color: 'b' };
        this.board[1][c] = { type: 'p', color: 'b' };
        this.board[6][c] = { type: 'p', color: 'w' };
        this.board[7][c] = { type: backRank[c], color: 'w' };
      }
    }

    cloneBoard(b) {
      return b.map(row => row.map(cell => (cell ? { type: cell.type, color: cell.color } : null)));
    }

    getPositionKey() {
      let key = '';
      for (let r = 0; r < 8; r++) {
        let empty = 0;
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (!p) {
            empty++;
          } else {
            if (empty > 0) {
              key += empty;
              empty = 0;
            }
            key += p.color === 'w' ? p.type.toUpperCase() : p.type;
          }
        }
        if (empty > 0) key += empty;
        if (r < 7) key += '/';
      }
      const castlingStr =
        (this.castling.wK ? 'K' : '') +
        (this.castling.wQ ? 'Q' : '') +
        (this.castling.bK ? 'k' : '') +
        (this.castling.bQ ? 'q' : '') || '-';
      const epStr = this.enPassant ? toAlgebraic(this.enPassant.r, this.enPassant.c) : '-';
      return `${key} ${this.turn} ${castlingStr} ${epStr}`;
    }

    toFEN() {
      return `${this.getPositionKey()} ${this.halfMoveClock} ${this.fullMoveNumber}`;
    }

    loadFEN(fen) {
      const parts = fen.trim().split(/\s+/);
      if (parts.length < 4) return false;
      const rows = parts[0].split('/');
      if (rows.length !== 8) return false;

      const newBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (let r = 0; r < 8; r++) {
        let c = 0;
        for (const ch of rows[r]) {
          if (ch >= '1' && ch <= '8') {
            c += parseInt(ch, 10);
          } else {
            const color = ch === ch.toUpperCase() ? 'w' : 'b';
            const type = ch.toLowerCase();
            if (!['p', 'n', 'b', 'r', 'q', 'k'].includes(type) || c >= 8) return false;
            newBoard[r][c] = { type, color };
            c++;
          }
        }
        if (c !== 8) return false;
      }

      this.board = newBoard;
      this.turn = parts[1] === 'b' ? 'b' : 'w';
      const cast = parts[2];
      this.castling = {
        wK: cast.includes('K'),
        wQ: cast.includes('Q'),
        bK: cast.includes('k'),
        bQ: cast.includes('q')
      };
      this.enPassant = parts[3] !== '-' ? fromAlgebraic(parts[3]) : null;
      this.halfMoveClock = parseInt(parts[4] || '0', 10) || 0;
      this.fullMoveNumber = parseInt(parts[5] || '1', 10) || 1;
      this.history = [];
      this.positionCounts = {};
      this.recordPosition();
      return true;
    }

    recordPosition() {
      const key = this.getPositionKey();
      this.positionCounts[key] = (this.positionCounts[key] || 0) + 1;
    }

    findKing(color) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.type === 'k' && p.color === color) {
            return { r, c };
          }
        }
      }
      return null;
    }

    isSquareAttacked(r, c, byColor) {
      // Peões
      const pawnDir = byColor === 'w' ? 1 : -1;
      for (const dc of [-1, 1]) {
        const pr = r + pawnDir;
        const pc = c + dc;
        if (inBounds(pr, pc)) {
          const p = this.board[pr][pc];
          if (p && p.color === byColor && p.type === 'p') return true;
        }
      }

      // Cavalos
      const knightOffsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
      ];
      for (const [dr, dc] of knightOffsets) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc)) {
          const p = this.board[nr][nc];
          if (p && p.color === byColor && p.type === 'n') return true;
        }
      }

      // Rei
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const kr = r + dr;
          const kc = c + dc;
          if (inBounds(kr, kc)) {
            const p = this.board[kr][kc];
            if (p && p.color === byColor && p.type === 'k') return true;
          }
        }
      }

      // Diagonais (Bispo / Rainha)
      const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (const [dr, dc] of diagDirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = this.board[nr][nc];
          if (p) {
            if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }

      // Linhas/Colunas (Torre / Rainha)
      const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of straightDirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = this.board[nr][nc];
          if (p) {
            if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }

      return false;
    }

    isInCheck(color = this.turn) {
      const king = this.findKing(color);
      if (!king) return false;
      return this.isSquareAttacked(king.r, king.c, oppositeColor(color));
    }

    generatePseudoLegalMovesForPiece(r, c) {
      const piece = this.board[r][c];
      if (!piece) return [];
      const moves = [];
      const color = piece.color;
      const enemy = oppositeColor(color);

      const addMove = (toR, toC, extra = {}) => {
        const target = this.board[toR][toC];
        moves.push({
          from: { r, c },
          to: { r: toR, c: toC },
          piece: piece.type,
          color,
          captured: extra.isEnPassant ? 'p' : (target ? target.type : null),
          promotion: extra.promotion || null,
          isCastle: extra.isCastle || null, // 'K' ou 'Q'
          isEnPassant: !!extra.isEnPassant
        });
      };

      if (piece.type === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promoRow = color === 'w' ? 0 : 7;

        const r1 = r + dir;
        if (inBounds(r1, c) && !this.board[r1][c]) {
          if (r1 === promoRow) {
            for (const promo of ['q', 'r', 'b', 'n']) {
              addMove(r1, c, { promotion: promo });
            }
          } else {
            addMove(r1, c);
            const r2 = r + dir * 2;
            if (r === startRow && !this.board[r2][c]) {
              addMove(r2, c);
            }
          }
        }

        // Capturas diagonais e en passant
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (!inBounds(r1, nc)) continue;
          const target = this.board[r1][nc];
          if (target && target.color === enemy) {
            if (r1 === promoRow) {
              for (const promo of ['q', 'r', 'b', 'n']) {
                addMove(r1, nc, { promotion: promo });
              }
            } else {
              addMove(r1, nc);
            }
          } else if (this.enPassant && this.enPassant.r === r1 && this.enPassant.c === nc) {
            addMove(r1, nc, { isEnPassant: true });
          }
        }
      } else if (piece.type === 'n') {
        const offsets = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        for (const [dr, dc] of offsets) {
          const nr = r + dr;
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = this.board[nr][nc];
          if (!target || target.color === enemy) {
            addMove(nr, nc);
          }
        }
      } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
        const dirs = [];
        if (piece.type === 'b' || piece.type === 'q') {
          dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        }
        if (piece.type === 'r' || piece.type === 'q') {
          dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
        }
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            const target = this.board[nr][nc];
            if (!target) {
              addMove(nr, nc);
            } else {
              if (target.color === enemy) addMove(nr, nc);
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (piece.type === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (!inBounds(nr, nc)) continue;
            const target = this.board[nr][nc];
            if (!target || target.color === enemy) {
              addMove(nr, nc);
            }
          }
        }

        // Roque
        const homeRow = color === 'w' ? 7 : 0;
        if (r === homeRow && c === 4 && !this.isSquareAttacked(homeRow, 4, enemy)) {
          // Roque curto
          const canK = color === 'w' ? this.castling.wK : this.castling.bK;
          if (
            canK &&
            !this.board[homeRow][5] &&
            !this.board[homeRow][6] &&
            this.board[homeRow][7] &&
            this.board[homeRow][7].type === 'r' &&
            this.board[homeRow][7].color === color &&
            !this.isSquareAttacked(homeRow, 5, enemy) &&
            !this.isSquareAttacked(homeRow, 6, enemy)
          ) {
            addMove(homeRow, 6, { isCastle: 'K' });
          }

          // Roque longo
          const canQ = color === 'w' ? this.castling.wQ : this.castling.bQ;
          if (
            canQ &&
            !this.board[homeRow][3] &&
            !this.board[homeRow][2] &&
            !this.board[homeRow][1] &&
            this.board[homeRow][0] &&
            this.board[homeRow][0].type === 'r' &&
            this.board[homeRow][0].color === color &&
            !this.isSquareAttacked(homeRow, 3, enemy) &&
            !this.isSquareAttacked(homeRow, 2, enemy)
          ) {
            addMove(homeRow, 2, { isCastle: 'Q' });
          }
        }
      }

      return moves;
    }

    isMoveLegal(move) {
      // Simula rapidamente o movimento no tabuleiro e verifica xeque
      const { from, to } = move;
      const movingPiece = this.board[from.r][from.c];
      const capturedPiece = this.board[to.r][to.c];
      let epCapturedPos = null;
      let epCapturedPiece = null;
      let rookFrom = null;
      let rookTo = null;
      let rookPiece = null;

      this.board[from.r][from.c] = null;
      this.board[to.r][to.c] = move.promotion
        ? { type: move.promotion, color: movingPiece.color }
        : movingPiece;

      if (move.isEnPassant) {
        const capRow = movingPiece.color === 'w' ? to.r + 1 : to.r - 1;
        epCapturedPos = { r: capRow, c: to.c };
        epCapturedPiece = this.board[capRow][to.c];
        this.board[capRow][to.c] = null;
      }

      if (move.isCastle) {
        const row = from.r;
        if (move.isCastle === 'K') {
          rookFrom = { r: row, c: 7 };
          rookTo = { r: row, c: 5 };
        } else {
          rookFrom = { r: row, c: 0 };
          rookTo = { r: row, c: 3 };
        }
        rookPiece = this.board[rookFrom.r][rookFrom.c];
        this.board[rookFrom.r][rookFrom.c] = null;
        this.board[rookTo.r][rookTo.c] = rookPiece;
      }

      const legal = !this.isInCheck(movingPiece.color);

      // Desfaz simulação
      this.board[from.r][from.c] = movingPiece;
      this.board[to.r][to.c] = capturedPiece;
      if (epCapturedPos) {
        this.board[epCapturedPos.r][epCapturedPos.c] = epCapturedPiece;
      }
      if (rookFrom && rookTo) {
        this.board[rookFrom.r][rookFrom.c] = rookPiece;
        this.board[rookTo.r][rookTo.c] = null;
      }

      return legal;
    }

    getLegalMovesForSquare(r, c) {
      const p = this.board[r][c];
      if (!p || p.color !== this.turn) return [];
      return this.generatePseudoLegalMovesForPiece(r, c).filter(m => this.isMoveLegal(m));
    }

    getAllLegalMoves(color = this.turn) {
      const moves = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.color === color) {
            const pseudo = this.generatePseudoLegalMovesForPiece(r, c);
            for (const m of pseudo) {
              if (this.isMoveLegal(m)) moves.push(m);
            }
          }
        }
      }
      return moves;
    }

    computeSAN(move, allLegalMovesBefore) {
      if (move.isCastle === 'K') return 'O-O';
      if (move.isCastle === 'Q') return 'O-O-O';

      let san = '';
      if (move.piece !== 'p') {
        san += move.piece.toUpperCase();
        // Desambiguação
        const ambiguous = allLegalMovesBefore.filter(
          m =>
            m.piece === move.piece &&
            m.to.r === move.to.r &&
            m.to.c === move.to.c &&
            (m.from.r !== move.from.r || m.from.c !== move.from.c)
        );
        if (ambiguous.length > 0) {
          const sameFile = ambiguous.some(m => m.from.c === move.from.c);
          const sameRank = ambiguous.some(m => m.from.r === move.from.r);
          if (!sameFile) {
            san += FILES[move.from.c];
          } else if (!sameRank) {
            san += RANKS[move.from.r];
          } else {
            san += toAlgebraic(move.from.r, move.from.c);
          }
        }
      } else if (move.captured) {
        san += FILES[move.from.c];
      }

      if (move.captured) san += 'x';
      san += toAlgebraic(move.to.r, move.to.c);
      if (move.promotion) san += '=' + move.promotion.toUpperCase();

      return san;
    }

    makeMove(fromR, fromC, toR, toC, promotion = 'q', options = {}) {
      const legalMoves = options.skipSAN ? this.getLegalMovesForSquare(fromR, fromC) : this.getAllLegalMoves(this.turn);
      const move = legalMoves.find(
        m =>
          m.from.r === fromR &&
          m.from.c === fromC &&
          m.to.r === toR &&
          m.to.c === toC &&
          (!m.promotion || m.promotion === promotion)
      );
      if (!move) return null;

      let san = '';
      if (!options.skipSAN) {
        san = this.computeSAN(move, legalMoves);
      }

      const prevState = {
        move,
        san,
        capturedPiece: this.board[toR][toC],
        castling: { ...this.castling },
        enPassant: this.enPassant ? { ...this.enPassant } : null,
        halfMoveClock: this.halfMoveClock,
        fullMoveNumber: this.fullMoveNumber,
        positionKeyBefore: this.getPositionKey()
      };

      const movingPiece = this.board[fromR][fromC];

      // Aplica o movimento
      this.board[fromR][fromC] = null;
      this.board[toR][toC] = move.promotion
        ? { type: move.promotion, color: movingPiece.color }
        : movingPiece;

      if (move.isEnPassant) {
        const capRow = movingPiece.color === 'w' ? toR + 1 : toR - 1;
        prevState.epCapturedPiece = this.board[capRow][toC];
        prevState.epCapturedPos = { r: capRow, c: toC };
        this.board[capRow][toC] = null;
      }

      if (move.isCastle) {
        const row = fromR;
        if (move.isCastle === 'K') {
          this.board[row][5] = this.board[row][7];
          this.board[row][7] = null;
        } else {
          this.board[row][3] = this.board[row][0];
          this.board[row][0] = null;
        }
      }

      // Atualiza direitos de roque
      if (movingPiece.type === 'k') {
        if (movingPiece.color === 'w') {
          this.castling.wK = false;
          this.castling.wQ = false;
        } else {
          this.castling.bK = false;
          this.castling.bQ = false;
        }
      }
      if (fromR === 7 && fromC === 7) this.castling.wK = false;
      if (fromR === 7 && fromC === 0) this.castling.wQ = false;
      if (fromR === 0 && fromC === 7) this.castling.bK = false;
      if (fromR === 0 && fromC === 0) this.castling.bQ = false;
      if (toR === 7 && toC === 7) this.castling.wK = false;
      if (toR === 7 && toC === 0) this.castling.wQ = false;
      if (toR === 0 && toC === 7) this.castling.bK = false;
      if (toR === 0 && toC === 0) this.castling.bQ = false;

      // Atualiza en passant
      if (movingPiece.type === 'p' && Math.abs(toR - fromR) === 2) {
        this.enPassant = { r: (fromR + toR) / 2, c: fromC };
      } else {
        this.enPassant = null;
      }

      // Atualiza contadores
      if (movingPiece.type === 'p' || move.captured) {
        this.halfMoveClock = 0;
      } else {
        this.halfMoveClock++;
      }

      if (this.turn === 'b') {
        this.fullMoveNumber++;
      }

      this.turn = oppositeColor(this.turn);
      this.recordPosition();
      prevState.positionKeyAfter = this.getPositionKey();

      if (!options.skipSAN) {
        const nextMoves = this.getAllLegalMoves(this.turn);
        const inCheck = this.isInCheck(this.turn);
        if (nextMoves.length === 0 && inCheck) {
          san += '#';
        } else if (inCheck) {
          san += '+';
        }
        prevState.san = san;
      }

      this.history.push(prevState);
      return prevState;
    }

    undo() {
      if (this.history.length === 0) return null;
      const last = this.history.pop();
      const { move } = last;

      // Decrementa contador de posição
      if (this.positionCounts[last.positionKeyAfter]) {
        this.positionCounts[last.positionKeyAfter]--;
      }

      this.turn = move.color;
      this.castling = { ...last.castling };
      this.enPassant = last.enPassant ? { ...last.enPassant } : null;
      this.halfMoveClock = last.halfMoveClock;
      this.fullMoveNumber = last.fullMoveNumber;

      // Restaura peça movida
      this.board[move.from.r][move.from.c] = { type: move.piece, color: move.color };
      this.board[move.to.r][move.to.c] = last.capturedPiece || null;

      if (move.isEnPassant && last.epCapturedPos) {
        this.board[last.epCapturedPos.r][last.epCapturedPos.c] = last.epCapturedPiece;
      }

      if (move.isCastle) {
        const row = move.from.r;
        if (move.isCastle === 'K') {
          this.board[row][7] = this.board[row][5];
          this.board[row][5] = null;
        } else {
          this.board[row][0] = this.board[row][3];
          this.board[row][3] = null;
        }
      }

      return last;
    }

    isInsufficientMaterial() {
      const pieces = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.type !== 'k') {
            pieces.push({ ...p, r, c });
          }
        }
      }
      if (pieces.length === 0) return true; // K vs K
      if (pieces.length === 1 && (pieces[0].type === 'n' || pieces[0].type === 'b')) return true; // K+B/N vs K
      if (pieces.length === 2 && pieces[0].type === 'b' && pieces[1].type === 'b') {
        const sqColor0 = (pieces[0].r + pieces[0].c) % 2;
        const sqColor1 = (pieces[1].r + pieces[1].c) % 2;
        if (sqColor0 === sqColor1) return true;
      }
      return false;
    }

    getGameStatus() {
      const moves = this.getAllLegalMoves(this.turn);
      const inCheck = this.isInCheck(this.turn);

      if (moves.length === 0) {
        if (inCheck) {
          return {
            over: true,
            result: this.turn === 'w' ? '0-1' : '1-0',
            winner: oppositeColor(this.turn),
            reason: 'checkmate',
            label: `Xeque-mate! ${this.turn === 'w' ? 'Pretas' : 'Brancas'} venceram.`
          };
        }
        return {
          over: true,
          result: '1/2-1/2',
          winner: null,
          reason: 'stalemate',
          label: 'Empate por afogamento.'
        };
      }

      if (this.halfMoveClock >= 100) {
        return {
          over: true,
          result: '1/2-1/2',
          winner: null,
          reason: 'fifty-move',
          label: 'Empate pela regra dos 50 lances.'
        };
      }

      const key = this.getPositionKey();
      if ((this.positionCounts[key] || 0) >= 3) {
        return {
          over: true,
          result: '1/2-1/2',
          winner: null,
          reason: 'threefold',
          label: 'Empate por repetição tripla.'
        };
      }

      if (this.isInsufficientMaterial()) {
        return {
          over: true,
          result: '1/2-1/2',
          winner: null,
          reason: 'insufficient',
          label: 'Empate por material insuficiente.'
        };
      }

      return {
        over: false,
        inCheck,
        turn: this.turn,
        label: inCheck
          ? `Xeque nas ${this.turn === 'w' ? 'Brancas' : 'Pretas'}!`
          : `Vez das ${this.turn === 'w' ? 'Brancas' : 'Pretas'}`
      };
    }

    getCapturedPieces() {
      const initial = { p: 8, n: 2, b: 2, r: 2, q: 1 };
      const current = {
        w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
        b: { p: 0, n: 0, b: 0, r: 0, q: 0 }
      };

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.board[r][c];
          if (p && p.type !== 'k') {
            current[p.color][p.type]++;
          }
        }
      }

      const capturedByWhite = []; // peças pretas capturadas
      const capturedByBlack = []; // peças brancas capturadas
      const order = ['q', 'r', 'b', 'n', 'p'];

      let whiteMaterial = 0;
      let blackMaterial = 0;

      for (const type of order) {
        whiteMaterial += current.w[type] * PIECE_VALUES[type];
        blackMaterial += current.b[type] * PIECE_VALUES[type];

        const missingBlack = Math.max(0, initial[type] - current.b[type]);
        for (let i = 0; i < missingBlack; i++) capturedByWhite.push(type);

        const missingWhite = Math.max(0, initial[type] - current.w[type]);
        for (let i = 0; i < missingWhite; i++) capturedByBlack.push(type);
      }

      return {
        byWhite: capturedByWhite,
        byBlack: capturedByBlack,
        advantage: whiteMaterial - blackMaterial
      };
    }
  }

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.ChessEngine = ChessEngine;
  global.ChessApp.FILES = FILES;
  global.ChessApp.RANKS = RANKS;
  global.ChessApp.toAlgebraic = toAlgebraic;
  global.ChessApp.fromAlgebraic = fromAlgebraic;
  global.ChessApp.PIECE_TYPES = PIECE_TYPES;
  global.ChessApp.COLORS = COLORS;
})(window);
