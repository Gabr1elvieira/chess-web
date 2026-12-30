/**
 * Módulo de Multiplayer Online com código curto de 4 números aleatórios.
 * Usa WebSocket Seguro (MQTT sobre WSS) com failover automático entre brokers públicos,
 * funcionando perfeitamente em APK Android, 4G/5G, Wi-Fi e navegadores sem travar em NAT.
 * Também mantém BroadcastChannel para testes instantâneos entre 2 abas no mesmo dispositivo.
 */
(function (global) {
  'use strict';

  const TOPIC_PREFIX = 'agy-chess-v2/room/';
  const BC_PREFIX = 'agy-chess-v2-bc-';

  const WSS_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  function generate4DigitCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function randomId(prefix) {
    return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
  }

  class OnlineManager {
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.client = null;
      this.bc = null;
      this.transport = null; // 'wss' | 'bc'
      this.role = null; // 'host' | 'guest'
      this.roomCode = null;
      this.topic = null;
      this.clientId = null;
      this.opponentId = null;
      this.connected = false;
      this.destroyed = false;
      this.joinRetryInterval = null;
      this.joinTimeout = null;
    }

    emit(event, payload) {
      if (typeof this.callbacks[event] === 'function') {
        this.callbacks[event](payload);
      }
    }

    _clearTimers() {
      if (this.joinRetryInterval) {
        clearInterval(this.joinRetryInterval);
        this.joinRetryInterval = null;
      }
      if (this.joinTimeout) {
        clearTimeout(this.joinTimeout);
        this.joinTimeout = null;
      }
    }

    disconnect(silent = false) {
      if (this.connected && !this.destroyed) {
        try { this.send({ type: 'leave' }); } catch (_) {}
      }
      this._clearTimers();
      this.destroyed = true;
      this.connected = false;
      this.transport = null;
      this.role = null;
      this.roomCode = null;
      this.topic = null;
      this.opponentId = null;

      if (this.client) {
        try { this.client.end(true); } catch (_) {}
        this.client = null;
      }
      if (this.bc) {
        try { this.bc.close(); } catch (_) {}
        this.bc = null;
      }
      if (!silent) {
        this.emit('onStatus', { state: 'idle', message: 'Desconectado.' });
      }
    }

    _connectBroker(brokerIndex, onReady, onAllFailed) {
      if (this.destroyed) return;
      if (typeof global.mqtt === 'undefined' || brokerIndex >= WSS_BROKERS.length) {
        onAllFailed();
        return;
      }

      const url = WSS_BROKERS[brokerIndex];
      let settled = false;

      const client = global.mqtt.connect(url, {
        clientId: this.clientId,
        clean: true,
        connectTimeout: 5000,
        reconnectPeriod: 0
      });
      this.client = client;

      const fallbackTimer = setTimeout(() => {
        if (!settled && !this.destroyed) {
          settled = true;
          try { client.end(true); } catch (_) {}
          this._connectBroker(brokerIndex + 1, onReady, onAllFailed);
        }
      }, 5500);

      client.on('connect', () => {
        if (settled || this.destroyed) {
          clearTimeout(fallbackTimer);
          try { client.end(true); } catch (_) {}
          return;
        }
        settled = true;
        clearTimeout(fallbackTimer);

        client.subscribe(this.topic, { qos: 0 }, (err) => {
          if (err || this.destroyed) {
            try { client.end(true); } catch (_) {}
            this._connectBroker(brokerIndex + 1, onReady, onAllFailed);
            return;
          }
          onReady(client);
        });
      });

      client.on('message', (_topic, payload) => {
        if (this.destroyed) return;
        let msg = null;
        try {
          msg = JSON.parse(payload.toString());
        } catch (_) {
          return;
        }
        if (!msg || msg.senderId === this.clientId) return;
        this._handleIncoming(msg, 'wss');
      });

      client.on('error', () => {
        if (!settled && !this.destroyed) {
          settled = true;
          clearTimeout(fallbackTimer);
          try { client.end(true); } catch (_) {}
          this._connectBroker(brokerIndex + 1, onReady, onAllFailed);
        }
      });

      client.on('close', () => {
        if (settled && this.connected && this.transport === 'wss' && !this.destroyed) {
          this.connected = false;
          this.emit('onDisconnected', 'Conexão perdida com o servidor online.');
        }
      });
    }

    _setupBroadcastChannel(code) {
      if (typeof BroadcastChannel === 'undefined') return;
      try {
        this.bc = new BroadcastChannel(BC_PREFIX + code);
        this.bc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || msg.senderId === this.clientId || this.destroyed) return;
          this._handleIncoming(msg, 'bc');
        };
      } catch (_) {
        this.bc = null;
      }
    }

    _publishRaw(msg, via) {
      const data = { ...msg, senderId: this.clientId };
      if ((via === 'wss' || via === 'both') && this.client && this.client.connected) {
        this.client.publish(this.topic, JSON.stringify(data), { qos: 0 });
      }
      if ((via === 'bc' || via === 'both') && this.bc) {
        try { this.bc.postMessage(data); } catch (_) {}
      }
    }

    _handleIncoming(msg, via) {
      if (msg.type === 'join_request' && this.role === 'host') {
        if (this.connected) {
          if (msg.senderId !== this.opponentId) {
            this._publishRaw({ type: 'room_full', targetId: msg.senderId }, via);
          }
          return;
        }
        this.connected = true;
        this.transport = via;
        this.opponentId = msg.senderId;
        this._publishRaw({ type: 'join_accept', targetId: msg.senderId }, via);
        this.emit('onStatus', {
          state: 'connected',
          code: this.roomCode,
          message: `Oponente conectado na sala ${this.roomCode}!`
        });
        this.emit('onConnected', { role: 'host', code: this.roomCode });
        return;
      }

      if (msg.type === 'room_full' && this.role === 'guest' && msg.targetId === this.clientId) {
        this._clearTimers();
        this.emit('onError', 'Esta sala já está cheia.');
        this.disconnect(true);
        return;
      }

      if (msg.type === 'join_accept' && this.role === 'guest' && msg.targetId === this.clientId) {
        if (this.connected) return;
        this._clearTimers();
        this.connected = true;
        this.transport = via;
        this.opponentId = msg.senderId;
        this.emit('onStatus', {
          state: 'connected',
          code: this.roomCode,
          message: `Conectado à sala ${this.roomCode}!`
        });
        this.emit('onConnected', { role: 'guest', code: this.roomCode });
        return;
      }

      if (msg.type === 'leave') {
        if (this.connected && (!this.opponentId || msg.senderId === this.opponentId)) {
          this.connected = false;
          this.emit('onDisconnected', 'O oponente saiu da sala.');
        }
        return;
      }

      // Mensagens de jogo (init, move, resign, rematch)
      if (this.connected && via === this.transport) {
        if (this.opponentId && msg.senderId !== this.opponentId) return;
        this.emit('onMessage', msg);
      }
    }

    createRoom() {
      this.disconnect(true);
      this.destroyed = false;
      this.role = 'host';
      this.roomCode = generate4DigitCode();
      this.topic = TOPIC_PREFIX + this.roomCode;
      this.clientId = randomId('host');

      this._setupBroadcastChannel(this.roomCode);

      this.emit('onRoomCreated', { code: this.roomCode });
      this.emit('onStatus', {
        state: 'connecting',
        code: this.roomCode,
        message: `Conectando sala ${this.roomCode}...`
      });

      this._connectBroker(
        0,
        () => {
          this.emit('onStatus', {
            state: 'waiting',
            code: this.roomCode,
            message: `Sala ${this.roomCode} pronta! Compartilhe os 4 números com seu amigo.`
          });
        },
        () => {
          this.emit('onStatus', {
            state: 'waiting',
            code: this.roomCode,
            message: `Sala ${this.roomCode} ativa apenas entre abas locais (sem acesso à internet).`
          });
        }
      );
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
      this.topic = TOPIC_PREFIX + code;
      this.clientId = randomId('guest');

      this._setupBroadcastChannel(code);

      this.emit('onStatus', {
        state: 'connecting',
        code,
        message: `Entrando na sala ${code}...`
      });

      // Tenta instantaneamente via BroadcastChannel (2 abas locais)
      this._publishRaw({ type: 'join_request' }, 'bc');

      const startJoinLoop = () => {
        if (this.destroyed || this.connected) return;
        this._publishRaw({ type: 'join_request' }, 'both');
        this.joinRetryInterval = setInterval(() => {
          if (this.destroyed || this.connected) {
            this._clearTimers();
            return;
          }
          this._publishRaw({ type: 'join_request' }, 'both');
        }, 1200);
      };

      this.joinTimeout = setTimeout(() => {
        if (!this.connected && !this.destroyed) {
          this._clearTimers();
          this.emit('onError', `Sala ${code} não encontrada. Peça para seu amigo manter a tela da sala aberta e confira os 4 números.`);
          this.disconnect(true);
        }
      }, 15000);

      this._connectBroker(
        0,
        () => startJoinLoop(),
        () => {
          // Se falhar rede, aguarda breve tempo pelo BroadcastChannel
          setTimeout(() => {
            if (!this.connected && !this.destroyed) {
              this._clearTimers();
              this.emit('onError', 'Sem conexão com o servidor online. Verifique sua internet.');
              this.disconnect(true);
            }
          }, 1500);
        }
      );
    }

    send(data) {
      if (!this.connected || !this.transport) return false;
      this._publishRaw(data, this.transport);
      return true;
    }
  }

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.OnlineManager = OnlineManager;
  global.ChessApp.generate4DigitCode = generate4DigitCode;
})(window);
