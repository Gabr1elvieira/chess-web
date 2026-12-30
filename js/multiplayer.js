/**
 * Módulo de Multiplayer Online com código curto de 4 números aleatórios.
 * Usa WebRTC P2P via PeerJS (para jogar pela internet sem backend)
 * e também suporta BroadcastChannel (para testar em 2 abas no mesmo navegador).
 */
(function (global) {
  'use strict';

  const PEER_PREFIX = 'agy-chess-v1-';

  function generate4DigitCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  class OnlineManager {
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.peer = null;
      this.conn = null;
      this.bc = null;
      this.transport = null; // 'peer' | 'bc'
      this.role = null; // 'host' | 'guest'
      this.roomCode = null;
      this.connected = false;
      this.destroyed = false;
    }

    emit(event, payload) {
      if (typeof this.callbacks[event] === 'function') {
        this.callbacks[event](payload);
      }
    }

    disconnect(silent = false) {
      this.destroyed = true;
      this.connected = false;
      this.transport = null;
      this.role = null;
      this.roomCode = null;

      if (this.conn) {
        try { this.conn.close(); } catch (_) {}
        this.conn = null;
      }
      if (this.peer) {
        try { this.peer.destroy(); } catch (_) {}
        this.peer = null;
      }
      if (this.bc) {
        try { this.bc.close(); } catch (_) {}
        this.bc = null;
      }
      if (!silent) {
        this.emit('onStatus', { state: 'idle', message: 'Desconectado.' });
      }
    }

    createRoom(options = {}) {
      this.disconnect(true);
      this.destroyed = false;
      this.role = 'host';
      this.hostOptions = options;
      this._tryCreateWithCode(generate4DigitCode(), 0);
    }

    _tryCreateWithCode(code, attempt) {
      if (this.destroyed) return;
      this.roomCode = code;

      // 1) Canal local para 2 abas no mesmo navegador
      if (typeof BroadcastChannel !== 'undefined') {
        try {
          if (this.bc) this.bc.close();
          this.bc = new BroadcastChannel(PEER_PREFIX + 'bc-' + code);
          this.bc.onmessage = (ev) => {
            const msg = ev.data;
            if (!msg || msg._from === 'host') return;
            if (msg.type === 'bc_join' && !this.connected) {
              this.connected = true;
              this.transport = 'bc';
              this.bc.postMessage({ type: 'bc_accepted', _from: 'host' });
              this.emit('onStatus', {
                state: 'connected',
                code: this.roomCode,
                message: `Oponente conectado na sala ${this.roomCode}!`
              });
              this.emit('onConnected', { role: 'host', code: this.roomCode });
              return;
            }
            if (this.transport === 'bc') {
              this.emit('onMessage', msg);
            }
          };
        } catch (_) {
          this.bc = null;
        }
      }

      // 2) WebRTC P2P via PeerJS
      if (typeof global.Peer === 'undefined') {
        this.emit('onRoomCreated', { code: this.roomCode });
        this.emit('onStatus', {
          state: 'waiting',
          code: this.roomCode,
          message: `Sala ${this.roomCode} criada (modo local entre abas — PeerJS indisponível offline).`
        });
        return;
      }

      this.emit('onStatus', {
        state: 'connecting',
        code: this.roomCode,
        message: `Criando sala ${this.roomCode}...`
      });

      const peer = new global.Peer(PEER_PREFIX + code, { debug: 0 });
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed) return;
        this.emit('onRoomCreated', { code: this.roomCode });
        this.emit('onStatus', {
          state: 'waiting',
          code: this.roomCode,
          message: `Sala ${this.roomCode} pronta! Compartilhe o código de 4 números.`
        });
      });

      peer.on('connection', (conn) => {
        if (this.destroyed) {
          conn.close();
          return;
        }
        if (this.connected) {
          conn.on('open', () => {
            conn.send({ type: 'room_full' });
            setTimeout(() => conn.close(), 200);
          });
          return;
        }
        this._bindPeerConnection(conn);
      });

      peer.on('error', (err) => {
        if (this.destroyed) return;
        if (err && err.type === 'unavailable-id' && attempt < 5) {
          try { peer.destroy(); } catch (_) {}
          this._tryCreateWithCode(generate4DigitCode(), attempt + 1);
          return;
        }
        // Mantém BroadcastChannel ativo mesmo se o servidor PeerJS falhar
        this.emit('onRoomCreated', { code: this.roomCode });
        this.emit('onStatus', {
          state: 'waiting',
          code: this.roomCode,
          message: `Sala ${this.roomCode} ativa (rede P2P indisponível; funciona entre abas locais).`
        });
      });
    }

    joinRoom(rawCode) {
      const code = String(rawCode || '').replace(/\D/g, '').slice(0, 4);
      if (code.length !== 4) {
        this.emit('onError', 'Digite um código válido com 4 números.');
        return;
      }

      this.disconnect(true);
      this.destroyed = false;
      this.role = 'guest';
      this.roomCode = code;

      this.emit('onStatus', {
        state: 'connecting',
        code,
        message: `Conectando à sala ${code}...`
      });

      // 1) Tenta primeiro BroadcastChannel (instantâneo entre abas do mesmo PC)
      if (typeof BroadcastChannel !== 'undefined') {
        try {
          this.bc = new BroadcastChannel(PEER_PREFIX + 'bc-' + code);
          this.bc.onmessage = (ev) => {
            const msg = ev.data;
            if (!msg || msg._from === 'guest') return;
            if (msg.type === 'bc_accepted' && !this.connected) {
              this.connected = true;
              this.transport = 'bc';
              if (this.peer) {
                try { this.peer.destroy(); } catch (_) {}
                this.peer = null;
              }
              this.emit('onStatus', {
                state: 'connected',
                code,
                message: `Conectado à sala ${code}!`
              });
              this.emit('onConnected', { role: 'guest', code });
              return;
            }
            if (this.transport === 'bc') {
              this.emit('onMessage', msg);
            }
          };
          this.bc.postMessage({ type: 'bc_join', _from: 'guest' });
        } catch (_) {
          this.bc = null;
        }
      }

      // 2) Conecta via PeerJS WebRTC
      if (typeof global.Peer === 'undefined') {
        setTimeout(() => {
          if (!this.connected && !this.destroyed) {
            this.emit('onError', 'Não foi possível conectar. Verifique sua internet ou o código de 4 números.');
          }
        }, 1200);
        return;
      }

      const peer = new global.Peer({ debug: 0 });
      this.peer = peer;

      const timeoutId = setTimeout(() => {
        if (!this.connected && !this.destroyed) {
          this.emit('onError', `Tempo esgotado. Sala ${code} não encontrada.`);
          this.disconnect(true);
        }
      }, 12000);

      peer.on('open', () => {
        if (this.destroyed || this.connected) {
          clearTimeout(timeoutId);
          return;
        }
        const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
        this._bindPeerConnection(conn, timeoutId);
      });

      peer.on('error', (err) => {
        if (this.destroyed || this.connected) return;
        clearTimeout(timeoutId);
        const msg =
          err && err.type === 'peer-unavailable'
            ? `Sala ${code} não encontrada. Confira os 4 números.`
            : 'Erro na conexão online. Tente novamente.';
        this.emit('onError', msg);
        this.disconnect(true);
      });
    }

    _bindPeerConnection(conn, timeoutId) {
      this.conn = conn;

      conn.on('open', () => {
        if (timeoutId) clearTimeout(timeoutId);
        if (this.destroyed || this.connected) return;
        this.connected = true;
        this.transport = 'peer';
        this.emit('onStatus', {
          state: 'connected',
          code: this.roomCode,
          message: `Conectado à sala ${this.roomCode}!`
        });
        this.emit('onConnected', { role: this.role, code: this.roomCode });
      });

      conn.on('data', (data) => {
        if (this.destroyed) return;
        if (data && data.type === 'room_full') {
          this.emit('onError', 'Esta sala já está cheia.');
          this.disconnect(true);
          return;
        }
        this.emit('onMessage', data);
      });

      conn.on('close', () => {
        if (this.destroyed) return;
        this.connected = false;
        this.emit('onDisconnected', 'O oponente desconectou da sala.');
      });

      conn.on('error', () => {
        if (this.destroyed) return;
        this.emit('onDisconnected', 'Conexão perdida com o oponente.');
      });
    }

    send(data) {
      if (!this.connected) return false;
      if (this.transport === 'peer' && this.conn && this.conn.open) {
        this.conn.send(data);
        return true;
      }
      if (this.transport === 'bc' && this.bc) {
        this.bc.postMessage({ ...data, _from: this.role });
        return true;
      }
      return false;
    }
  }

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.OnlineManager = OnlineManager;
  global.ChessApp.generate4DigitCode = generate4DigitCode;
})(window);
