/**
 * Inteligência Artificial de Xadrez:
 * Minimax com Poda Alfa-Beta, Ordenação de Lances (MVV-LVA) e Tabelas Posicionais (PST).
 */
(function (global) {
  'use strict';

  const WEIGHTS = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
  };

  // Tabelas posicionais do ponto de vista das Brancas (linha 0 = rank 8, linha 7 = rank 1)
  const PST = {
    p: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5,  5, 10, 25, 25, 10,  5,  5],
      [0,  0,  0, 20, 20,  0,  0,  0],
      [5, -5,-10,  0,  0,-10, -5,  5],
      [5, 10, 10,-20,-20, 10, 10,  5],
      [0,  0,  0,  0,  0,  0,  0,  0]
    ],
    n: [
      [-50,-40,-30,-30,-30,-30,-40,-50],
      [-40,-20,  0,  0,  0,  0,-20,-40],
      [-30,  0, 10, 15, 15, 10,  0,-30],
      [-30,  5, 15, 20, 20, 15,  5,-30],
      [-30,  0, 15, 20, 20, 15,  0,-30],
      [-30,  5, 10, 15, 15, 10,  5,-30],
      [-40,-20,  0,  5,  5,  0,-20,-40],
      [-50,-40,-30,-30,-30,-30,-40,-50]
    ],
    b: [
      [-20,-10,-10,-10,-10,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  5, 10, 10,  5,  0,-10],
      [-10,  5,  5, 10, 10,  5,  5,-10],
      [-10,  0, 10, 10, 10, 10,  0,-10],
      [-10, 10, 10, 10, 10, 10, 10,-10],
      [-10,  5,  0,  0,  0,  0,  5,-10],
      [-20,-10,-10,-10,-10,-10,-10,-20]
    ],
    r: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [5, 10, 10, 10, 10, 10, 10,  5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [-5,  0,  0,  0,  0,  0,  0, -5],
      [0,  0,  0,  5,  5,  0,  0,  0]
    ],
    q: [
      [-20,-10,-10, -5, -5,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  5,  5,  5,  5,  0,-10],
      [-5,  0,  5,  5,  5,  5,  0, -5],
      [0,  0,  5,  5,  5,  5,  0, -5],
      [-10,  5,  5,  5,  5,  5,  0,-10],
      [-10,  0,  5,  0,  0,  0,  0,-10],
      [-20,-10,-10, -5, -5,-10,-10,-20]
    ],
    k: [
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-20,-30,-30,-40,-40,-30,-30,-20],
      [-10,-20,-20,-20,-20,-20,-20,-10],
      [20, 20,  0,  0,  0,  0, 20, 20],
      [20, 30, 10,  0,  0, 10, 30, 20]
    ]
  };

  function evaluateBoard(engine) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = engine.board[r][c];
        if (!p) continue;
        const base = WEIGHTS[p.type];
        const pstRow = p.color === 'w' ? r : 7 - r;
        const positional = PST[p.type][pstRow][c];
        if (p.color === 'w') {
          score += base + positional;
        } else {
          score -= base + positional;
        }
      }
    }
    return score;
  }

  function scoreMoveForOrdering(move) {
    let score = 0;
    if (move.captured) {
      score += 10 * WEIGHTS[move.captured] - WEIGHTS[move.piece];
    }
    if (move.promotion) {
      score += WEIGHTS[move.promotion];
    }
    if (move.isCastle) {
      score += 60;
    }
    return score;
  }

  function minimax(engine, depth, alpha, beta, maximizingWhite) {
    const moves = engine.getAllLegalMoves(engine.turn);

    if (moves.length === 0) {
      if (engine.isInCheck(engine.turn)) {
        // Prefere mates mais rápidos
        return maximizingWhite ? -100000 - depth : 100000 + depth;
      }
      return 0; // Afogamento
    }

    if (depth === 0) {
      return evaluateBoard(engine);
    }

    moves.sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));

    if (maximizingWhite) {
      let maxEval = -Infinity;
      for (const move of moves) {
        engine.makeMove(move.from.r, move.from.c, move.to.r, move.to.c, move.promotion || 'q', { skipSAN: true });
        const ev = minimax(engine, depth - 1, alpha, beta, false);
        engine.undo();
        if (ev > maxEval) maxEval = ev;
        if (ev > alpha) alpha = ev;
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const move of moves) {
        engine.makeMove(move.from.r, move.from.c, move.to.r, move.to.c, move.promotion || 'q', { skipSAN: true });
        const ev = minimax(engine, depth - 1, alpha, beta, true);
        engine.undo();
        if (ev < minEval) minEval = ev;
        if (ev < beta) beta = ev;
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  /**
   * Calcula o melhor lance para o bot.
   * @param {ChessEngine} engine
   * @param {'easy'|'medium'|'hard'} difficulty
   */
  function getBestMove(engine, difficulty = 'medium') {
    const moves = engine.getAllLegalMoves(engine.turn);
    if (moves.length === 0) return null;

    // Nível fácil: mistura lances decentes com erros aleatórios
    if (difficulty === 'easy') {
      if (Math.random() < 0.45) {
        return moves[Math.floor(Math.random() * moves.length)];
      }
    }

    const depth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
    const isWhite = engine.turn === 'w';

    // Embaralha levemente antes de ordenar para variar aberturas
    for (let i = moves.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [moves[i], moves[j]] = [moves[j], moves[i]];
    }
    moves.sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));

    let bestMove = moves[0];
    let bestValue = isWhite ? -Infinity : Infinity;
    let alpha = -Infinity;
    let beta = Infinity;

    for (const move of moves) {
      engine.makeMove(move.from.r, move.from.c, move.to.r, move.to.c, move.promotion || 'q', { skipSAN: true });
      const val = minimax(engine, depth - 1, alpha, beta, !isWhite);
      engine.undo();

      if (isWhite) {
        if (val > bestValue) {
          bestValue = val;
          bestMove = move;
        }
        if (val > alpha) alpha = val;
      } else {
        if (val < bestValue) {
          bestValue = val;
          bestMove = move;
        }
        if (val < beta) beta = val;
      }
    }

    return bestMove;
  }

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.AI = { getBestMove };
})(window);
