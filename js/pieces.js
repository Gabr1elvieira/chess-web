/**
 * Peças de Xadrez em SVG vetorial + Temas Personalizados:
 * - Clássico (Staunton)
 * - Batman vs Coringa (Gotham vs Arkham)
 * - Vingadores (Vingadores vs Ordem Negra / Thanos)
 */
(function (global) {
  'use strict';

  const CLASSIC_SVGS = {
    wp: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    bp: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#1e2229" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round"/></svg>`,

    wr: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#fff" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
    br: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#1e2229" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#dce2ec" stroke-width="1" stroke-linejoin="miter"/></g></svg>`,

    wn: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><circle cx="9.5" cy="25.5" r=".6" fill="#1a1a1a"/><ellipse cx="14.9" cy="15.8" rx=".7" ry="1.4" transform="rotate(30 14.9 15.8)" fill="#1a1a1a"/></g></svg>`,
    bn: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#1e2229"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#1e2229"/><circle cx="9.5" cy="25.5" r=".7" fill="#dce2ec" stroke="#dce2ec"/><ellipse cx="14.9" cy="15.8" rx=".7" ry="1.4" transform="rotate(30 14.9 15.8)" fill="#dce2ec" stroke="#dce2ec"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#dce2ec" stroke="none"/></g></svg>`,

    wb: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
    bb: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e2229" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#dce2ec" stroke-linejoin="miter"/></g></svg>`,

    wq: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#fff" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    bq: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#1e2229" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#dce2ec" stroke-width="1"/></g></svg>`,

    wk: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"/></g></svg>`,
    bk: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e2229" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e2229"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" stroke="#dce2ec" stroke-width="1.1"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" stroke="#dce2ec" stroke-width="1.1"/></g></svg>`
  };

  const ROLE_GLYPH = { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' };

  /**
   * Monta um medalhão colecionável em SVG com ícone do personagem + selo discreto do tipo da peça.
   */
  function tokenSVG({ bg, rim, innerRing, badgeBg, badgeFg, type, art }) {
    const glyph = ROLE_GLYPH[type] || '';
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="33" r="27" fill="rgba(0,0,0,0.38)"/>
      <circle cx="32" cy="31" r="27" fill="${bg}" stroke="${rim}" stroke-width="3.2"/>
      <circle cx="32" cy="31" r="22.5" fill="none" stroke="${innerRing}" stroke-width="1.3" opacity="0.65"/>
      <g>${art}</g>
      <circle cx="51" cy="50" r="10.5" fill="${badgeBg}" stroke="${rim}" stroke-width="1.8"/>
      <text x="51" y="54.5" text-anchor="middle" font-size="13" font-weight="700" fill="${badgeFg}" font-family="Segoe UI Symbol, Arial, sans-serif">${glyph}</text>
    </svg>`;
  }

  // ===== TEMA 1: BATMAN vs CORINGA =====
  const BATMAN_JOKER_SVGS = {
    // Brancas = Gotham (Preto/Grafite + Dourado Bat-sinal)
    wk: tokenSVG({
      bg: '#161a24', rim: '#f5c518', innerRing: '#f5c518', badgeBg: '#f5c518', badgeFg: '#111', type: 'k',
      art: `
        <!-- Máscara do Batman -->
        <path d="M21 15 L24 25 L40 25 L43 15 L44 33 C44 41 38 46 32 46 C26 46 20 41 20 33 Z" fill="#0b0d12" stroke="#f5c518" stroke-width="1.5"/>
        <path d="M24 31 L30 33 L25 34 Z M40 31 L34 33 L39 34 Z" fill="#ffffff"/>
        <path d="M27 40 Q32 43 37 40" fill="none" stroke="#d8b48e" stroke-width="2.2" stroke-linecap="round"/>
      `
    }),
    wq: tokenSVG({
      bg: '#1b1d2b', rim: '#f5c518', innerRing: '#a78bfa', badgeBg: '#f5c518', badgeFg: '#111', type: 'q',
      art: `
        <!-- Mulher-Gato (orelhas + visor) -->
        <path d="M20 17 L26 24 L38 24 L44 17 L43 36 C43 42 38 46 32 46 C26 46 21 42 21 36 Z" fill="#10121a" stroke="#e2e8f0" stroke-width="1.4"/>
        <ellipse cx="27" cy="30" rx="4.2" ry="2.8" fill="#ef4444" stroke="#f5c518" stroke-width="1.2"/>
        <ellipse cx="37" cy="30" rx="4.2" ry="2.8" fill="#ef4444" stroke="#f5c518" stroke-width="1.2"/>
        <path d="M28 39 Q32 42 36 39" fill="none" stroke="#f472b6" stroke-width="2" stroke-linecap="round"/>
      `
    }),
    wr: tokenSVG({
      bg: '#1a202c', rim: '#f5c518', innerRing: '#94a3b8', badgeBg: '#f5c518', badgeFg: '#111', type: 'r',
      art: `
        <!-- Torre Wayne / Bat-torre -->
        <path d="M22 46 V22 H26 V26 H29 V20 H35 V26 H38 V22 H42 V46 Z" fill="#2d3748" stroke="#f5c518" stroke-width="1.5"/>
        <rect x="28" y="30" width="8" height="4" fill="#f5c518"/>
        <rect x="28" y="37" width="8" height="4" fill="#f5c518"/>
      `
    }),
    wb: tokenSVG({
      bg: '#101c2e', rim: '#38bdf8', innerRing: '#f5c518', badgeBg: '#38bdf8', badgeFg: '#09111f', type: 'b',
      art: `
        <!-- Asa Noturna (emblema azul) -->
        <path d="M13 26 L26 29 L32 22 L38 29 L51 26 L41 37 L32 44 L23 37 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/>
      `
    }),
    wn: tokenSVG({
      bg: '#2b1216', rim: '#f5c518', innerRing: '#ef4444', badgeBg: '#f5c518', badgeFg: '#111', type: 'n',
      art: `
        <!-- Robin (escudo R) -->
        <circle cx="32" cy="31" r="15" fill="#dc2626" stroke="#f5c518" stroke-width="2"/>
        <text x="32" y="38" text-anchor="middle" font-size="22" font-weight="900" fill="#f5c518" font-family="Arial Black, sans-serif">R</text>
      `
    }),
    wp: tokenSVG({
      bg: '#181c26', rim: '#f5c518', innerRing: '#f5c518', badgeBg: '#f5c518', badgeFg: '#111', type: 'p',
      art: `
        <!-- Batarangue -->
        <path d="M12 29 C18 24 25 26 28 28 L30 22 L32 26 L34 22 L36 28 C39 26 46 24 52 29 C46 33 41 34 38 38 C35 35 33 36 32 39 C31 36 29 35 26 38 C23 34 18 33 12 29 Z" fill="#f5c518"/>
      `
    }),

    // Pretas = Arkham / Coringa (Roxo + Verde Ácido)
    bk: tokenSVG({
      bg: '#2e1042', rim: '#4ade80', innerRing: '#a855f7', badgeBg: '#4ade80', badgeFg: '#1a0728', type: 'k',
      art: `
        <!-- Coringa (cabelo verde + sorriso vermelho) -->
        <path d="M18 27 C17 16 25 13 32 15 C39 13 47 16 46 27 C43 22 38 21 32 22 C26 21 21 22 18 27 Z" fill="#22c55e"/>
        <ellipse cx="32" cy="34" rx="12" ry="12" fill="#f8fafc"/>
        <circle cx="27" cy="31" r="2.2" fill="#1e1b4b"/>
        <circle cx="37" cy="31" r="2.2" fill="#1e1b4b"/>
        <path d="M23 36 Q32 45 41 36" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>
      `
    }),
    bq: tokenSVG({
      bg: '#3b0d1f', rim: '#f43f5e', innerRing: '#4ade80', badgeBg: '#f43f5e', badgeFg: '#fff', type: 'q',
      art: `
        <!-- Arlequina (losangos vermelho e preto) -->
        <polygon points="32,14 44,31 32,48 20,31" fill="#e11d48" stroke="#fff" stroke-width="1.6"/>
        <polygon points="32,14 44,31 32,31" fill="#111827"/>
        <polygon points="32,31 20,31 32,48" fill="#111827"/>
      `
    }),
    br: tokenSVG({
      bg: '#1f1633', rim: '#a855f7', innerRing: '#4ade80', badgeBg: '#a855f7', badgeFg: '#fff', type: 'r',
      art: `
        <!-- Pinguim (cartola + monóculo) -->
        <rect x="22" y="16" width="20" height="16" rx="2" fill="#111827" stroke="#c084fc" stroke-width="1.5"/>
        <rect x="16" y="31" width="32" height="4" rx="2" fill="#111827" stroke="#c084fc" stroke-width="1.4"/>
        <rect x="22" y="27" width="20" height="3" fill="#a855f7"/>
        <circle cx="36" cy="41" r="5" fill="none" stroke="#facc15" stroke-width="2"/>
      `
    }),
    bb: tokenSVG({
      bg: '#0f2e1c', rim: '#4ade80', innerRing: '#a855f7', badgeBg: '#4ade80', badgeFg: '#071b10', type: 'b',
      art: `
        <!-- Charada (?) -->
        <text x="32" y="43" text-anchor="middle" font-size="34" font-weight="900" fill="#4ade80" font-family="Georgia, serif">?</text>
      `
    }),
    bn: tokenSVG({
      bg: '#2b1c12', rim: '#c084fc', innerRing: '#f59e0b', badgeBg: '#c084fc', badgeFg: '#160a24', type: 'n',
      art: `
        <!-- Espantalho (chapéu + olhos brilhantes) -->
        <path d="M16 29 L32 14 L48 29 Z" fill="#78350f" stroke="#f59e0b" stroke-width="1.4"/>
        <ellipse cx="32" cy="36" rx="10" ry="9" fill="#d6b485"/>
        <polygon points="26,34 30,36 26,37" fill="#4ade80"/>
        <polygon points="38,34 34,36 38,37" fill="#4ade80"/>
        <path d="M27 41 H37" stroke="#1f2937" stroke-width="2" stroke-dasharray="2 2"/>
      `
    }),
    bp: tokenSVG({
      bg: '#241136', rim: '#4ade80', innerRing: '#c084fc', badgeBg: '#4ade80', badgeFg: '#140820', type: 'p',
      art: `
        <!-- Carta Coringa -->
        <rect x="21" y="16" width="22" height="30" rx="3" fill="#f8fafc" stroke="#a855f7" stroke-width="1.8"/>
        <text x="32" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#dc2626" font-family="Arial, sans-serif">J</text>
        <circle cx="25" cy="21" r="1.8" fill="#16a34a"/>
        <circle cx="39" cy="41" r="1.8" fill="#16a34a"/>
      `
    })
  };

  // ===== TEMA 2: VINGADORES (Heróis vs Thanos / Ordem Negra) =====
  const AVENGERS_SVGS = {
    // Brancas = Vingadores (Vermelho, Dourado, Azul Herói)
    wk: tokenSVG({
      bg: '#7f1d1d', rim: '#fbbf24', innerRing: '#38bdf8', badgeBg: '#fbbf24', badgeFg: '#111', type: 'k',
      art: `
        <!-- Homem de Ferro (capacete + reator Arc) -->
        <path d="M21 18 C21 14 43 14 43 18 L45 35 C45 43 38 47 32 47 C26 47 19 43 19 35 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="1.4"/>
        <path d="M23 22 H41 L39 42 H25 Z" fill="#fbbf24"/>
        <rect x="24" y="28" width="6" height="2.6" rx="1" fill="#38bdf8"/>
        <rect x="34" y="28" width="6" height="2.6" rx="1" fill="#38bdf8"/>
        <rect x="28" y="38" width="8" height="2.2" fill="#991b1b"/>
      `
    }),
    wq: tokenSVG({
      bg: '#4c0519', rim: '#fb7185', innerRing: '#fbbf24', badgeBg: '#f43f5e', badgeFg: '#fff', type: 'q',
      art: `
        <!-- Feiticeira Escarlate (tiara + energia) -->
        <circle cx="32" cy="34" r="12" fill="none" stroke="#f43f5e" stroke-width="2.5" opacity="0.8"/>
        <path d="M18 33 L24 18 L32 27 L40 18 L46 33 L39 29 L32 36 L25 29 Z" fill="#e11d48" stroke="#fecdd3" stroke-width="1.3"/>
      `
    }),
    wr: tokenSVG({
      bg: '#14532d', rim: '#4ade80', innerRing: '#a855f7', badgeBg: '#4ade80', badgeFg: '#052e16', type: 'r',
      art: `
        <!-- Hulk (punho verde) -->
        <rect x="19" y="22" width="26" height="19" rx="5" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.5"/>
        <path d="M25 22 V32 M32 22 V32 M39 22 V32 M19 32 H45" stroke="#14532d" stroke-width="2"/>
        <rect x="23" y="40" width="18" height="6" rx="2" fill="#16a34a"/>
      `
    }),
    wb: tokenSVG({
      bg: '#1e3a5f', rim: '#fbbf24', innerRing: '#f97316', badgeBg: '#fbbf24', badgeFg: '#111', type: 'b',
      art: `
        <!-- Doutor Estranho (Olho de Agamotto) -->
        <ellipse cx="32" cy="31" rx="16" ry="11" fill="#b45309" stroke="#fbbf24" stroke-width="2"/>
        <ellipse cx="32" cy="31" rx="9" ry="7" fill="#15803d" stroke="#86efac" stroke-width="1.4"/>
        <circle cx="32" cy="31" r="3.2" fill="#4ade80"/>
      `
    }),
    wn: tokenSVG({
      bg: '#1e293b', rim: '#38bdf8', innerRing: '#fbbf24', badgeBg: '#38bdf8', badgeFg: '#09111f', type: 'n',
      art: `
        <!-- Thor (Mjolnir + raio) -->
        <rect x="20" y="17" width="24" height="14" rx="2.5" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.6"/>
        <rect x="29.5" y="31" width="5" height="15" rx="1.5" fill="#92400e" stroke="#fbbf24" stroke-width="1"/>
        <path d="M33 19 L29 25 H33 L30 29" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
      `
    }),
    wp: tokenSVG({
      bg: '#1d4ed8', rim: '#ef4444', innerRing: '#f8fafc', badgeBg: '#ef4444', badgeFg: '#fff', type: 'p',
      art: `
        <!-- Escudo do Capitão América -->
        <circle cx="32" cy="31" r="16" fill="#dc2626"/>
        <circle cx="32" cy="31" r="12" fill="#f8fafc"/>
        <circle cx="32" cy="31" r="8.2" fill="#dc2626"/>
        <circle cx="32" cy="31" r="5.2" fill="#1d4ed8"/>
        <polygon points="32,26.5 33.4,29.6 36.8,29.9 34.2,32.1 35,35.4 32,33.6 29,35.4 29.8,32.1 27.2,29.9 30.6,29.6" fill="#ffffff"/>
      `
    }),

    // Pretas = Thanos / Ordem Negra (Roxo Cósmico + Ouro)
    bk: tokenSVG({
      bg: '#3b0764', rim: '#f59e0b', innerRing: '#c084fc', badgeBg: '#f59e0b', badgeFg: '#1f0535', type: 'k',
      art: `
        <!-- Manopla do Infinito (Thanos) com as 6 Joias -->
        <path d="M22 46 L20 26 C20 21 25 18 32 18 C39 18 44 21 44 26 L42 46 Z" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/>
        <circle cx="25" cy="26" r="2.2" fill="#a855f7"/>
        <circle cx="29.5" cy="24.5" r="2.2" fill="#3b82f6"/>
        <circle cx="34.5" cy="24.5" r="2.2" fill="#ef4444"/>
        <circle cx="39" cy="26" r="2.2" fill="#f97316"/>
        <circle cx="32" cy="32" r="3" fill="#facc15"/>
        <circle cx="24" cy="35" r="2.2" fill="#22c55e"/>
      `
    }),
    bq: tokenSVG({
      bg: '#062c22', rim: '#34d399', innerRing: '#94a3b8', badgeBg: '#10b981', badgeFg: '#021a14', type: 'q',
      art: `
        <!-- Hela (coroa de chifres) -->
        <path d="M16 17 L24 31 L20 14 L29 29 L32 19 L35 29 L44 14 L40 31 L48 17 L42 40 H22 Z" fill="#111827" stroke="#34d399" stroke-width="1.5"/>
      `
    }),
    br: tokenSVG({
      bg: '#1f2937', rim: '#ef4444', innerRing: '#9ca3af', badgeBg: '#ef4444', badgeFg: '#fff', type: 'r',
      art: `
        <!-- Ultron (rosto metálico + olhos vermelhos) -->
        <path d="M21 18 H43 L45 36 L38 45 H26 L19 36 Z" fill="#6b7280" stroke="#e5e7eb" stroke-width="1.5"/>
        <polygon points="23,27 30,29 24,31" fill="#ef4444"/>
        <polygon points="41,27 34,29 40,31" fill="#ef4444"/>
        <path d="M25 38 H39" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      `
    }),
    bb: tokenSVG({
      bg: '#0f291e', rim: '#eab308', innerRing: '#22c55e', badgeBg: '#eab308', badgeFg: '#0b1e16', type: 'b',
      art: `
        <!-- Loki (elmo dourado com chifres) -->
        <path d="M17 15 C16 25 22 29 25 31 V43 H39 V31 C42 29 48 25 47 15 C44 21 39 24 32 24 C25 24 20 21 17 15 Z" fill="#eab308" stroke="#fef08a" stroke-width="1.4"/>
        <rect x="27" y="33" width="10" height="8" rx="2" fill="#0f291e"/>
      `
    }),
    bn: tokenSVG({
      bg: '#271436', rim: '#c084fc', innerRing: '#f43f5e', badgeBg: '#a855f7', badgeFg: '#fff', type: 'n',
      art: `
        <!-- Ordem Negra (lança dupla cósmica) -->
        <path d="M20 44 L44 18 M35 18 H44 V27 M20 18 L44 44" stroke="#e879f9" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="32" cy="31" r="4.5" fill="#f43f5e"/>
      `
    }),
    bp: tokenSVG({
      bg: '#231630', rim: '#a855f7', innerRing: '#fbbf24', badgeBg: '#a855f7', badgeFg: '#fff', type: 'p',
      art: `
        <!-- Chitauri (emblema alienígena) -->
        <polygon points="32,16 44,31 32,46 20,31" fill="#7e22ce" stroke="#fbbf24" stroke-width="1.6"/>
        <circle cx="32" cy="31" r="5" fill="#fbbf24"/>
      `
    })
  };

  const THEME_METADATA = {
    emerald: {
      pieceSet: 'classic',
      teams: { w: 'Brancas', b: 'Pretas' },
      avatars: { w: '♔', b: '♚' },
      names: null
    },
    wood: {
      pieceSet: 'classic',
      teams: { w: 'Brancas', b: 'Pretas' },
      avatars: { w: '♔', b: '♚' },
      names: null
    },
    blue: {
      pieceSet: 'classic',
      teams: { w: 'Brancas', b: 'Pretas' },
      avatars: { w: '♔', b: '♚' },
      names: null
    },
    'batman-joker': {
      pieceSet: 'batman-joker',
      teams: { w: 'Gotham (Batman)', b: 'Arkham (Coringa)' },
      avatars: { w: '🦇', b: '🃏' },
      names: {
        wk: 'Batman', wq: 'Mulher-Gato', wr: 'Torre Wayne', wb: 'Asa Noturna', wn: 'Robin', wp: 'Batarangue',
        bk: 'Coringa', bq: 'Arlequina', br: 'Pinguim', bb: 'Charada', bn: 'Espantalho', bp: 'Carta Coringa'
      }
    },
    avengers: {
      pieceSet: 'avengers',
      teams: { w: 'Vingadores', b: 'Ordem Negra (Thanos)' },
      avatars: { w: '🛡️', b: '💎' },
      names: {
        wk: 'Homem de Ferro', wq: 'Feiticeira Escarlate', wr: 'Hulk', wb: 'Doutor Estranho', wn: 'Thor', wp: 'Capitão América',
        bk: 'Thanos', bq: 'Hela', br: 'Ultron', bb: 'Loki', bn: 'Ordem Negra', bp: 'Chitauri'
      }
    }
  };

  const PIECE_SETS = {
    classic: CLASSIC_SVGS,
    'batman-joker': BATMAN_JOKER_SVGS,
    avengers: AVENGERS_SVGS
  };

  let currentTheme = 'emerald';

  function setPieceTheme(themeId) {
    currentTheme = THEME_METADATA[themeId] ? themeId : 'emerald';
  }

  function getThemeMeta(themeId = currentTheme) {
    return THEME_METADATA[themeId] || THEME_METADATA.emerald;
  }

  function getPieceSVG(color, type, themeId = currentTheme) {
    const meta = getThemeMeta(themeId);
    const set = PIECE_SETS[meta.pieceSet] || CLASSIC_SVGS;
    return set[color + type] || CLASSIC_SVGS[color + type] || '';
  }

  function getPieceLabel(color, type, themeId = currentTheme) {
    const defaultNames = { p: 'Peão', n: 'Cavalo', b: 'Bispo', r: 'Torre', q: 'Rainha', k: 'Rei' };
    const meta = getThemeMeta(themeId);
    if (meta.names && meta.names[color + type]) {
      return `${meta.names[color + type]} (${defaultNames[type]})`;
    }
    return defaultNames[type] || 'Peça';
  }

  global.ChessApp = global.ChessApp || {};
  global.ChessApp.getPieceSVG = getPieceSVG;
  global.ChessApp.setPieceTheme = setPieceTheme;
  global.ChessApp.getThemeMeta = getThemeMeta;
  global.ChessApp.getPieceLabel = getPieceLabel;
})(window);
