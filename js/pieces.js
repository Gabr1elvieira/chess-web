/**
 * Peças de Xadrez em SVG vetorial + Estatuetas 3D Esculpidas em Pedestal:
 * - Clássico (Staunton)
 * - Batman vs Coringa (Gotham vs Arkham — estatuetas 3D em pé)
 * - Vingadores (Vingadores vs Ordem Negra / Thanos — estatuetas 3D em pé)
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
    bb: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e2229" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#dce2ec" stroke-width="1" stroke-linejoin="miter"/></g></svg>`,

    wq: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#fff" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    bq: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#1e2229" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#dce2ec" stroke-width="1"/></g></svg>`,

    wk: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"/></g></svg>`,
    bk: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#0d0f12" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e2229" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e2229"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" stroke="#dce2ec" stroke-width="1.1"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" stroke="#dce2ec" stroke-width="1.1"/></g></svg>`
  };

  const ROLE_GLYPH = { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' };

  /**
   * Estatueta 3D esculpida em pé sobre pedestal metálico cilíndrico de xadrez
   * com iluminação de estúdio, reflexo especular e selo discreto do tipo de peça.
   */
  function statuette3D({ id, baseTop, baseSide, baseRim, aura, badgeBg, badgeFg, type, figure }) {
    const glyph = ROLE_GLYPH[type] || '';
    // ViewBox quadrado 96x96 calculado pela maior peça (Hela/Batman/Espantalho) com folga uniforme
    return `<svg viewBox="0 0 96 96" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ped_${id}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${baseSide}" />
          <stop offset="32%" stop-color="${baseTop}" />
          <stop offset="72%" stop-color="${baseSide}" />
          <stop offset="100%" stop-color="#090b10" />
        </linearGradient>
        <radialGradient id="aura_${id}" cx="50%" cy="45%" r="48%">
          <stop offset="0%" stop-color="${aura}" stop-opacity="0.32" />
          <stop offset="100%" stop-color="${aura}" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="shine_${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.38" />
          <stop offset="55%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>
      </defs>

      <g transform="translate(8, 0)">
        <!-- Aura sutil de estúdio atrás da estatueta -->
        <ellipse cx="40" cy="46" rx="32" ry="34" fill="url(#aura_${id})" />

        <!-- Sombra de contato da base -->
        <ellipse cx="40" cy="87" rx="30" ry="7.5" fill="rgba(0,0,0,0.52)" />

        <!-- Pedestal 3D de xadrez (cilindro chanfrado) -->
        <path d="M12 76 L15 84 C15 89 65 89 65 84 L68 76 Z" fill="url(#ped_${id})" stroke="${baseRim}" stroke-width="1.4" />
        <ellipse cx="40" cy="76" rx="28" ry="8.5" fill="${baseTop}" stroke="${baseRim}" stroke-width="1.8" />
        <ellipse cx="40" cy="75.5" rx="21" ry="5.2" fill="${baseSide}" stroke="${baseRim}" stroke-width="0.9" opacity="0.85" />

        <!-- Estatueta 3D em pé -->
        <g>${figure}</g>

        <!-- Selo discreto do tipo de peça na base -->
        <circle cx="63" cy="80" r="11" fill="${badgeBg}" stroke="${baseRim}" stroke-width="1.8" />
        <text x="63" y="84.5" text-anchor="middle" font-size="13.5" font-weight="700" fill="${badgeFg}" font-family="Segoe UI Symbol, Arial, sans-serif">${glyph}</text>
      </g>
    </svg>`;
  }

  // ===== TEMA 1: BATMAN vs CORINGA (Estatuetas 3D) =====
  const BATMAN_JOKER_3D = {
    wk: statuette3D({
      id: 'b_wk', baseTop: '#262c3d', baseSide: '#111520', baseRim: '#f5c518', aura: '#f5c518', badgeBg: '#f5c518', badgeFg: '#111', type: 'k',
      figure: `
        <!-- Capa 3D aberta -->
        <path d="M17 73 L23 36 L57 36 L63 73 Q51 67 40 73 Q29 67 17 73 Z" fill="#0d1018" stroke="#334155" stroke-width="1.2"/>
        <!-- Torso blindado -->
        <path d="M25 74 L27 42 Q40 37 53 42 L55 74 Z" fill="#1e2433" stroke="#475569" stroke-width="1.3"/>
        <path d="M29 46 Q40 42 51 46 L49 62 H31 Z" fill="#2b3346"/>
        <!-- Símbolo do Morcego no peito -->
        <path d="M31 51 C34 49 37 50 38.5 51 L40 48.5 L41.5 51 C43 50 46 49 49 51 C46 53 44 54 42.5 56 C41 54.5 40.5 55 40 56.5 C39.5 55 39 54.5 37.5 56 C36 54 34 53 31 51 Z" fill="#f5c518"/>
        <!-- Cinto de utilidades dourado -->
        <rect x="27" y="64" width="26" height="5" rx="1.5" fill="#f5c518" stroke="#92400e" stroke-width="0.9"/>
        <!-- Cabeça / Capuz com orelhas pontudas -->
        <path d="M28 11 L32 23 H48 L52 11 L53 32 C53 40 47 44 40 44 C33 44 27 40 27 32 Z" fill="#0b0e15" stroke="#f5c518" stroke-width="1.4"/>
        <!-- Queixo + olhos brancos brilhantes -->
        <path d="M33 36 Q40 43 47 36 L45 42 Q40 44 35 42 Z" fill="#e2b895"/>
        <polygon points="31,29 38,31 32,33" fill="#ffffff"/>
        <polygon points="49,29 42,31 48,33" fill="#ffffff"/>
      `
    }),
    wq: statuette3D({
      id: 'b_wq', baseTop: '#29223b', baseSide: '#120f1e', baseRim: '#f5c518', aura: '#c084fc', badgeBg: '#f5c518', badgeFg: '#111', type: 'q',
      figure: `
        <!-- Corpo elegante Mulher-Gato -->
        <path d="M27 74 L31 42 Q40 39 49 42 L53 74 Z" fill="#141622" stroke="#94a3b8" stroke-width="1.2"/>
        <path d="M33 44 L40 62 L47 44" fill="none" stroke="#f5c518" stroke-width="1.5"/>
        <!-- Chicote curvado -->
        <path d="M51 54 C64 48 66 64 56 69" fill="none" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
        <!-- Cabeça com orelhas de gato e óculos vermelhos -->
        <path d="M27 14 L34 22 H46 L53 14 L52 33 C52 39 47 43 40 43 C33 43 28 39 28 33 Z" fill="#0f111a" stroke="#e2e8f0" stroke-width="1.3"/>
        <ellipse cx="34.5" cy="28" rx="4.8" ry="3.2" fill="#ef4444" stroke="#f5c518" stroke-width="1.3"/>
        <ellipse cx="45.5" cy="28" rx="4.8" ry="3.2" fill="#ef4444" stroke="#f5c518" stroke-width="1.3"/>
        <path d="M35 37 Q40 40 45 37" fill="none" stroke="#f472b6" stroke-width="2" stroke-linecap="round"/>
      `
    }),
    wr: statuette3D({
      id: 'b_wr', baseTop: '#2a3342', baseSide: '#141923', baseRim: '#f5c518', aura: '#f5c518', badgeBg: '#f5c518', badgeFg: '#111', type: 'r',
      figure: `
        <!-- Torre Gótica Wayne 3D -->
        <path d="M23 74 L26 24 H32 V29 H36 V19 H44 V29 H48 V24 H54 L57 74 Z" fill="#273142" stroke="#f5c518" stroke-width="1.5"/>
        <path d="M40 19 V74" stroke="#111827" stroke-width="1.2" opacity="0.5"/>
        <rect x="31" y="34" width="6" height="9" rx="1" fill="#f5c518"/>
        <rect x="43" y="34" width="6" height="9" rx="1" fill="#f5c518"/>
        <rect x="31" y="49" width="6" height="9" rx="1" fill="#f5c518"/>
        <rect x="43" y="49" width="6" height="9" rx="1" fill="#f5c518"/>
        <path d="M35 74 V64 C35 61 45 61 45 64 V74 Z" fill="#0f172a" stroke="#f5c518" stroke-width="1.2"/>
      `
    }),
    wb: statuette3D({
      id: 'b_wb', baseTop: '#162c46', baseSide: '#0a1626', baseRim: '#38bdf8', aura: '#38bdf8', badgeBg: '#38bdf8', badgeFg: '#081322', type: 'b',
      figure: `
        <!-- Asa Noturna (traje preto + emblema azul brilhante + bastões) -->
        <path d="M24 74 L28 40 Q40 36 52 40 L56 74 Z" fill="#101827" stroke="#38bdf8" stroke-width="1.3"/>
        <path d="M26 45 L36 48 L40 42 L44 48 L54 45 L46 56 L40 62 L34 56 Z" fill="#38bdf8"/>
        <!-- Bastões elétricos -->
        <line x1="20" y1="36" x2="27" y2="62" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>
        <line x1="60" y1="36" x2="53" y2="62" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>
        <!-- Cabeça + máscara dominó -->
        <circle cx="40" cy="28" r="11" fill="#e2b895" stroke="#0f172a" stroke-width="1.2"/>
        <path d="M29 26 C29 15 51 15 51 26 C47 21 33 21 29 26 Z" fill="#0f172a"/>
        <path d="M31 27 H49 L46 31 H42 L40 29 L38 31 H34 Z" fill="#0f172a"/>
        <circle cx="35.5" cy="29" r="1.4" fill="#ffffff"/>
        <circle cx="44.5" cy="29" r="1.4" fill="#ffffff"/>
      `
    }),
    wn: statuette3D({
      id: 'b_wn', baseTop: '#3d191e', baseSide: '#1c0a0d', baseRim: '#f5c518', aura: '#ef4444', badgeBg: '#f5c518', badgeFg: '#111', type: 'n',
      figure: `
        <!-- Capa amarela Robin -->
        <path d="M18 73 L26 40 H54 L62 73 Z" fill="#eab308" stroke="#a16207" stroke-width="1.2"/>
        <!-- Túnica vermelha e verde -->
        <path d="M27 74 L30 41 Q40 38 50 41 L53 74 Z" fill="#dc2626" stroke="#16a34a" stroke-width="1.5"/>
        <circle cx="35" cy="51" r="4.5" fill="#111" stroke="#f5c518" stroke-width="1.2"/>
        <text x="35" y="53.5" text-anchor="middle" font-size="7" font-weight="900" fill="#f5c518" font-family="Arial">R</text>
        <rect x="29" y="61" width="22" height="4.5" fill="#f5c518"/>
        <!-- Cabeça + máscara -->
        <circle cx="40" cy="28" r="11" fill="#e5be9b"/>
        <path d="M29 25 C29 14 51 14 51 25 C46 19 34 19 29 25 Z" fill="#111827"/>
        <path d="M31 27 H49 L46 31 H34 Z" fill="#111827"/>
        <circle cx="35.5" cy="29" r="1.4" fill="#fff"/>
        <circle cx="44.5" cy="29" r="1.4" fill="#fff"/>
      `
    }),
    wp: statuette3D({
      id: 'b_wp', baseTop: '#262c3d', baseSide: '#111520', baseRim: '#f5c518', aura: '#f5c518', badgeBg: '#f5c518', badgeFg: '#111', type: 'p',
      figure: `
        <!-- Troféu Batarangue 3D em pedestal -->
        <rect x="36.5" y="48" width="7" height="26" rx="2" fill="#334155" stroke="#f5c518" stroke-width="1.2"/>
        <path d="M12 40 C20 31 30 34 35 37 L38 26 L40 33 L42 26 L45 37 C50 34 60 31 68 40 C59 46 52 48 48 54 C44 49 41.5 50.5 40 55 C38.5 50.5 36 49 32 54 C28 48 21 46 12 40 Z" fill="#f5c518" stroke="#78350f" stroke-width="1.5"/>
      `
    }),

    // Pretas = Arkham (Coringa & Vilões)
    bk: statuette3D({
      id: 'b_bk', baseTop: '#4a1d6e', baseSide: '#220a36', baseRim: '#4ade80', aura: '#a855f7', badgeBg: '#4ade80', badgeFg: '#140620', type: 'k',
      figure: `
        <!-- Terno roxo do Coringa -->
        <path d="M23 74 L27 42 Q40 38 53 42 L57 74 Z" fill="#6b21a8" stroke="#c084fc" stroke-width="1.3"/>
        <polygon points="34,42 46,42 40,62" fill="#16a34a"/>
        <polygon points="36,44 44,44 40,54" fill="#f97316"/>
        <!-- Cabeça branca + cabelo verde + sorriso vermelho -->
        <path d="M24 28 C22 12 33 10 40 13 C47 10 58 12 56 28 C52 21 46 19 40 21 C34 19 28 21 24 28 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
        <ellipse cx="40" cy="31" rx="12" ry="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>
        <circle cx="35" cy="28" r="2.2" fill="#1e1b4b"/>
        <circle cx="45" cy="28" r="2.2" fill="#1e1b4b"/>
        <path d="M31 34 Q40 43 49 34" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>
      `
    }),
    bq: statuette3D({
      id: 'b_bq', baseTop: '#5c142c', baseSide: '#290714', baseRim: '#f43f5e', aura: '#f43f5e', badgeBg: '#f43f5e', badgeFg: '#fff', type: 'q',
      figure: `
        <!-- Traje Arlequina vermelho/preto -->
        <path d="M26 74 L30 42 H50 L54 74 Z" fill="#e11d48" stroke="#fff" stroke-width="1.2"/>
        <path d="M40 42 H50 L54 74 H40 Z" fill="#111827"/>
        <!-- Marreta -->
        <line x1="53" y1="30" x2="62" y2="66" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
        <rect x="46" y="21" width="16" height="10" rx="2.5" fill="#92400e" stroke="#fde68a" stroke-width="1.2" transform="rotate(-18 54 26)"/>
        <!-- Maria-chiquinhas + rosto -->
        <circle cx="24" cy="25" r="6" fill="#dc2626"/>
        <circle cx="56" cy="25" r="6" fill="#2563eb"/>
        <circle cx="40" cy="29" r="11.5" fill="#f8fafc" stroke="#fda4af" stroke-width="1.2"/>
        <circle cx="35.5" cy="28" r="2" fill="#111"/>
        <circle cx="44.5" cy="28" r="2" fill="#111"/>
        <path d="M35 35 Q40 39 45 35" fill="none" stroke="#e11d48" stroke-width="2.2" stroke-linecap="round"/>
      `
    }),
    br: statuette3D({
      id: 'b_br', baseTop: '#2e2047', baseSide: '#150d24', baseRim: '#a855f7', aura: '#a855f7', badgeBg: '#a855f7', badgeFg: '#fff', type: 'r',
      figure: `
        <!-- Pinguim (smoking + cartola + monóculo) -->
        <ellipse cx="40" cy="59" rx="17" ry="17" fill="#111827" stroke="#c084fc" stroke-width="1.3"/>
        <polygon points="33,44 47,44 40,66" fill="#f8fafc"/>
        <polygon points="37,48 43,48 40,53" fill="#a855f7"/>
        <circle cx="40" cy="34" r="10.5" fill="#f1d2b6"/>
        <circle cx="44.5" cy="33" r="3.6" fill="none" stroke="#facc15" stroke-width="1.8"/>
        <circle cx="35.5" cy="33" r="1.8" fill="#111"/>
        <!-- Cartola -->
        <rect x="29" y="10" width="22" height="15" rx="2" fill="#0f172a" stroke="#c084fc" stroke-width="1.3"/>
        <rect x="23" y="23" width="34" height="4" rx="2" fill="#0f172a" stroke="#c084fc" stroke-width="1.2"/>
        <rect x="29" y="20" width="22" height="3" fill="#a855f7"/>
      `
    }),
    bb: statuette3D({
      id: 'b_bb', baseTop: '#14452b', baseSide: '#092114', baseRim: '#4ade80', aura: '#4ade80', badgeBg: '#4ade80', badgeFg: '#052e16', type: 'b',
      figure: `
        <!-- Charada (terno verde + chapéu-coco + ?) -->
        <path d="M26 74 L30 42 H50 L54 74 Z" fill="#16a34a" stroke="#86efac" stroke-width="1.3"/>
        <text x="40" y="65" text-anchor="middle" font-size="22" font-weight="900" fill="#111827" font-family="Georgia, serif">?</text>
        <circle cx="40" cy="31" r="10.5" fill="#ecc4a1"/>
        <path d="M31 30 H49 L46 34 H34 Z" fill="#7e22ce"/>
        <ellipse cx="40" cy="21" rx="15" ry="3.5" fill="#15803d" stroke="#86efac" stroke-width="1.2"/>
        <path d="M30 21 C30 11 50 11 50 21 Z" fill="#15803d" stroke="#86efac" stroke-width="1.2"/>
      `
    }),
    bn: statuette3D({
      id: 'b_bn', baseTop: '#422a1a', baseSide: '#1f120a', baseRim: '#c084fc', aura: '#f59e0b', badgeBg: '#c084fc', badgeFg: '#1a0a2e', type: 'n',
      figure: `
        <!-- Espantalho (manto rasgado + chapéu pontudo + olhos verdes) -->
        <path d="M22 74 L29 41 H51 L58 74 Q48 69 40 74 Q32 69 22 74 Z" fill="#5c3a21" stroke="#d97706" stroke-width="1.3"/>
        <ellipse cx="40" cy="34" rx="10.5" ry="11" fill="#d6b485" stroke="#78350f" stroke-width="1.2"/>
        <polygon points="34,31 38.5,33 34,35" fill="#4ade80"/>
        <polygon points="46,31 41.5,33 46,35" fill="#4ade80"/>
        <path d="M34 39 H46" stroke="#1f2937" stroke-width="2" stroke-dasharray="2 2"/>
        <path d="M19 25 L40 8 L61 25 Z" fill="#78350f" stroke="#f59e0b" stroke-width="1.4"/>
      `
    }),
    bp: statuette3D({
      id: 'b_bp', baseTop: '#3c1b5c', baseSide: '#1b0b2b', baseRim: '#4ade80', aura: '#4ade80', badgeBg: '#4ade80', badgeFg: '#140620', type: 'p',
      figure: `
        <!-- Estatueta Carta Coringa 3D -->
        <rect x="24" y="20" width="32" height="50" rx="5" fill="#f8fafc" stroke="#a855f7" stroke-width="2.4"/>
        <text x="40" y="52" text-anchor="middle" font-size="26" font-weight="900" fill="#dc2626" font-family="Georgia, serif">J</text>
        <circle cx="30" cy="27" r="2.5" fill="#16a34a"/>
        <circle cx="50" cy="63" r="2.5" fill="#16a34a"/>
      `
    })
  };

  // ===== TEMA 2: VINGADORES (Estatuetas 3D) =====
  const AVENGERS_3D = {
    wk: statuette3D({
      id: 'a_wk', baseTop: '#991b1b', baseSide: '#450a0a', baseRim: '#fbbf24', aura: '#38bdf8', badgeBg: '#fbbf24', badgeFg: '#111', type: 'k',
      figure: `
        <!-- Armadura Homem de Ferro 3D + Reator Arc -->
        <path d="M23 74 L27 42 Q40 37 53 42 L57 74 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5"/>
        <path d="M31 45 H49 L46 66 H34 Z" fill="#b91c1c" stroke="#fbbf24" stroke-width="1.1"/>
        <circle cx="40" cy="53" r="5.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/>
        <!-- Capacete -->
        <path d="M28 19 C28 12 52 12 52 19 L54 34 C54 41 47 44 40 44 C33 44 26 41 26 34 Z" fill="#dc2626" stroke="#fbbf24" stroke-width="1.4"/>
        <path d="M31 20 H49 L47 40 H33 Z" fill="#fbbf24"/>
        <rect x="32" y="27" width="6.5" height="2.8" rx="1" fill="#38bdf8"/>
        <rect x="41.5" y="27" width="6.5" height="2.8" rx="1" fill="#38bdf8"/>
        <rect x="36" y="36" width="8" height="2" fill="#991b1b"/>
      `
    }),
    wq: statuette3D({
      id: 'a_wq', baseTop: '#6b0f26', baseSide: '#330612', baseRim: '#fb7185', aura: '#f43f5e', badgeBg: '#f43f5e', badgeFg: '#fff', type: 'q',
      figure: `
        <!-- Feiticeira Escarlate + esferas de energia -->
        <path d="M24 74 L29 42 H51 L56 74 Z" fill="#9f1239" stroke="#fda4af" stroke-width="1.3"/>
        <circle cx="19" cy="55" r="6" fill="#f43f5e" opacity="0.85"/>
        <circle cx="61" cy="55" r="6" fill="#f43f5e" opacity="0.85"/>
        <!-- Cabelo + rosto + tiara -->
        <ellipse cx="40" cy="31" rx="14" ry="15" fill="#7c2d12"/>
        <circle cx="40" cy="31" r="10.5" fill="#f5d0b5"/>
        <path d="M27 28 L33 13 L40 23 L47 13 L53 28 L46 24 L40 30 L34 24 Z" fill="#e11d48" stroke="#fecdd3" stroke-width="1.2"/>
        <circle cx="36" cy="32" r="1.7" fill="#ef4444"/>
        <circle cx="44" cy="32" r="1.7" fill="#ef4444"/>
      `
    }),
    wr: statuette3D({
      id: 'a_wr', baseTop: '#166534', baseSide: '#072b15', baseRim: '#4ade80', aura: '#22c55e', badgeBg: '#4ade80', badgeFg: '#052e16', type: 'r',
      figure: `
        <!-- Hulk musculoso -->
        <path d="M18 74 L22 38 Q40 32 58 38 L62 74 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <rect x="23" y="61" width="34" height="13" rx="2" fill="#7e22ce"/>
        <circle cx="40" cy="27" r="11.5" fill="#22c55e" stroke="#14532d" stroke-width="1.3"/>
        <path d="M29 24 C29 14 51 14 51 24 C46 19 34 19 29 24 Z" fill="#111827"/>
        <path d="M33 27 L38 29 M47 27 L42 29" stroke="#14532d" stroke-width="2" stroke-linecap="round"/>
        <rect x="35" y="33" width="10" height="3.2" rx="1" fill="#ffffff"/>
      `
    }),
    wb: statuette3D({
      id: 'a_wb', baseTop: '#1e3a5f', baseSide: '#0d1b2e', baseRim: '#fbbf24', aura: '#f97316', badgeBg: '#fbbf24', badgeFg: '#111', type: 'b',
      figure: `
        <!-- Capa vermelha de gola alta Doutor Estranho -->
        <path d="M18 74 L24 30 L32 39 H48 L56 30 L62 74 Z" fill="#b91c1c" stroke="#fbbf24" stroke-width="1.3"/>
        <path d="M28 74 L31 41 H49 L52 74 Z" fill="#1d4ed8"/>
        <!-- Olho de Agamotto -->
        <ellipse cx="40" cy="51" rx="6" ry="4" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>
        <circle cx="40" cy="51" r="2.2" fill="#4ade80"/>
        <!-- Cabeça + cavanhaque -->
        <circle cx="40" cy="28" r="10.5" fill="#f0c8a8"/>
        <path d="M30 25 C30 15 50 15 50 25 C45 20 35 20 30 25 Z" fill="#1f2937"/>
        <path d="M35 35 Q40 39 45 35" fill="none" stroke="#1f2937" stroke-width="2.2"/>
      `
    }),
    wn: statuette3D({
      id: 'a_wn', baseTop: '#334155', baseSide: '#141c29', baseRim: '#38bdf8', aura: '#38bdf8', badgeBg: '#38bdf8', badgeFg: '#081322', type: 'n',
      figure: `
        <!-- Thor (capa vermelha + armadura prata + Mjolnir) -->
        <path d="M20 74 L26 40 H54 L60 74 Z" fill="#b91c1c"/>
        <path d="M27 74 L30 41 H50 L53 74 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="1.3"/>
        <circle cx="35" cy="49" r="3" fill="#cbd5e1"/><circle cx="45" cy="49" r="3" fill="#cbd5e1"/>
        <circle cx="35" cy="58" r="3" fill="#cbd5e1"/><circle cx="45" cy="58" r="3" fill="#cbd5e1"/>
        <!-- Mjolnir -->
        <rect x="52" y="34" width="16" height="10" rx="2" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.5"/>
        <rect x="58" y="44" width="4" height="14" fill="#92400e"/>
        <!-- Elmo/cabelo loiro -->
        <circle cx="40" cy="28" r="11" fill="#f3cca8"/>
        <path d="M29 25 C29 14 51 14 51 25 Z" fill="#facc15"/>
        <path d="M26 22 L31 15 L31 24 Z M54 22 L49 15 L49 24 Z" fill="#e2e8f0"/>
      `
    }),
    wp: statuette3D({
      id: 'a_wp', baseTop: '#1d4ed8', baseSide: '#172554', baseRim: '#ef4444', aura: '#38bdf8', badgeBg: '#ef4444', badgeFg: '#fff', type: 'p',
      figure: `
        <!-- Escudo 3D do Capitão América em pedestal -->
        <rect x="36.5" y="54" width="7" height="20" rx="2" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2"/>
        <circle cx="40" cy="40" r="22" fill="#dc2626" stroke="#f8fafc" stroke-width="1.5"/>
        <circle cx="40" cy="40" r="16.5" fill="#f8fafc"/>
        <circle cx="40" cy="40" r="11.5" fill="#dc2626"/>
        <circle cx="40" cy="40" r="7" fill="#1d4ed8"/>
        <polygon points="40,34 41.8,38 46.2,38.4 42.8,41.3 43.9,45.6 40,43.2 36.1,45.6 37.2,41.3 33.8,38.4 38.2,38" fill="#ffffff"/>
      `
    }),

    // Pretas = Thanos & Ordem Negra
    bk: statuette3D({
      id: 'a_bk', baseTop: '#4c1d95', baseSide: '#200942', baseRim: '#f59e0b', aura: '#f59e0b', badgeBg: '#f59e0b', badgeFg: '#1f0535', type: 'k',
      figure: `
        <!-- Thanos + Manopla do Infinito -->
        <path d="M20 74 L25 40 Q40 35 55 40 L60 74 Z" fill="#1e1b4b" stroke="#f59e0b" stroke-width="1.6"/>
        <path d="M28 42 H52 L48 64 H32 Z" fill="#d97706" stroke="#fef08a" stroke-width="1.1"/>
        <!-- Manopla erguida com as 6 Joias -->
        <rect x="52" y="34" width="14" height="19" rx="4" fill="#f59e0b" stroke="#fef08a" stroke-width="1.3"/>
        <circle cx="55" cy="39" r="1.8" fill="#a855f7"/><circle cx="59" cy="38" r="1.8" fill="#3b82f6"/>
        <circle cx="63" cy="39" r="1.8" fill="#ef4444"/><circle cx="59" cy="44" r="2.2" fill="#facc15"/>
        <circle cx="55" cy="46" r="1.7" fill="#22c55e"/>
        <!-- Cabeça roxa + elmo dourado -->
        <ellipse cx="40" cy="27" rx="12" ry="13" fill="#7e22ce" stroke="#581c87" stroke-width="1.2"/>
        <path d="M28 24 C28 12 52 12 52 24 L47 21 H33 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>
        <circle cx="35.5" cy="27" r="1.8" fill="#fde047"/><circle cx="44.5" cy="27" r="1.8" fill="#fde047"/>
      `
    }),
    bq: statuette3D({
      id: 'a_bq', baseTop: '#064e3b', baseSide: '#02241b', baseRim: '#34d399', aura: '#10b981', badgeBg: '#10b981', badgeFg: '#021a14', type: 'q',
      figure: `
        <!-- Hela (traje obsidiana/esmeralda + coroa de chifres) -->
        <path d="M24 74 L29 42 H51 L56 74 Z" fill="#111827" stroke="#10b981" stroke-width="1.4"/>
        <path d="M32 45 L40 68 L48 45" fill="none" stroke="#34d399" stroke-width="1.8"/>
        <circle cx="40" cy="31" r="10.5" fill="#e2e8f0"/>
        <!-- Coroa de chifres -->
        <path d="M16 14 L29 28 L24 8 L35 25 L40 12 L45 25 L56 8 L51 28 L64 14 L52 33 H28 Z" fill="#0f172a" stroke="#34d399" stroke-width="1.3"/>
      `
    }),
    br: statuette3D({
      id: 'a_br', baseTop: '#374151', baseSide: '#111827', baseRim: '#ef4444', aura: '#ef4444', badgeBg: '#ef4444', badgeFg: '#fff', type: 'r',
      figure: `
        <!-- Ultron (corpo titânio + núcleo vermelho) -->
        <path d="M23 74 L27 40 Q40 36 53 40 L57 74 Z" fill="#6b7280" stroke="#e5e7eb" stroke-width="1.4"/>
        <polygon points="34,47 46,47 40,59" fill="#ef4444"/>
        <!-- Cabeça robótica -->
        <path d="M28 19 H52 L54 34 L46 42 H34 L26 34 Z" fill="#9ca3af" stroke="#f3f4f6" stroke-width="1.4"/>
        <polygon points="30,27 38,29 31,31" fill="#ef4444"/>
        <polygon points="50,27 42,29 49,31" fill="#ef4444"/>
        <path d="M33 36 H47" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      `
    }),
    bb: statuette3D({
      id: 'a_bb', baseTop: '#14532d', baseSide: '#072413', baseRim: '#eab308', aura: '#eab308', badgeBg: '#eab308', badgeFg: '#091f12', type: 'b',
      figure: `
        <!-- Loki (armadura verde/ouro + elmo de chifres dourados) -->
        <path d="M24 74 L29 42 H51 L56 74 Z" fill="#15803d" stroke="#eab308" stroke-width="1.4"/>
        <line x1="56" y1="24" x2="60" y2="70" stroke="#eab308" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="56" cy="22" r="4.5" fill="#38bdf8" stroke="#eab308" stroke-width="1.4"/>
        <circle cx="40" cy="31" r="10.5" fill="#f1d0b2"/>
        <!-- Elmo com chifres curvados -->
        <path d="M20 11 C19 23 26 27 31 28 V33 H49 V28 C54 27 61 23 60 11 C56 19 49 22 40 22 C31 22 24 19 20 11 Z" fill="#eab308" stroke="#fef08a" stroke-width="1.3"/>
      `
    }),
    bn: statuette3D({
      id: 'a_bn', baseTop: '#3b1557', baseSide: '#180726', baseRim: '#c084fc', aura: '#e879f9', badgeBg: '#a855f7', badgeFg: '#fff', type: 'n',
      figure: `
        <!-- Guerreiro Ordem Negra + lança cósmica -->
        <path d="M25 74 L29 41 H51 L55 74 Z" fill="#1f1235" stroke="#c084fc" stroke-width="1.3"/>
        <line x1="18" y1="68" x2="62" y2="18" stroke="#f59e0b" stroke-width="3.2" stroke-linecap="round"/>
        <polygon points="55,17 65,15 62,25" fill="#e879f9"/>
        <circle cx="40" cy="28" r="11" fill="#3b0764" stroke="#e879f9" stroke-width="1.4"/>
        <circle cx="36" cy="28" r="2" fill="#f43f5e"/><circle cx="44" cy="28" r="2" fill="#f43f5e"/>
      `
    }),
    bp: statuette3D({
      id: 'a_bp', baseTop: '#311a47', baseSide: '#14091f', baseRim: '#a855f7', aura: '#a855f7', badgeBg: '#a855f7', badgeFg: '#fff', type: 'p',
      figure: `
        <!-- Estatueta Elmo Chitauri 3D -->
        <rect x="36.5" y="54" width="7" height="20" rx="2" fill="#4c1d95" stroke="#fbbf24" stroke-width="1.2"/>
        <path d="M25 32 L40 16 L55 32 L49 54 H31 Z" fill="#7e22ce" stroke="#fbbf24" stroke-width="1.8"/>
        <polygon points="32,35 38,37 33,39" fill="#38bdf8"/>
        <polygon points="48,35 42,37 47,39" fill="#38bdf8"/>
      `
    })
  };

  const THEME_METADATA = {
    emerald: {
      pieceSet: 'classic',
      has3DFigurines: false,
      teams: { w: 'Brancas', b: 'Pretas' },
      avatars: { w: '♔', b: '♚' },
      names: null
    },
    wood: {
      pieceSet: 'classic',
      has3DFigurines: false,
      teams: { w: 'Brancas', b: 'Pretas' },
      avatars: { w: '♔', b: '♚' },
      names: null
    },
    blue: {
      pieceSet: 'classic',
      has3DFigurines: false,
      teams: { w: 'Brancas', b: 'Pretas' },
      avatars: { w: '♔', b: '♚' },
      names: null
    },
    'batman-joker': {
      pieceSet: 'batman-joker',
      has3DFigurines: true,
      teams: { w: 'Gotham (Batman)', b: 'Arkham (Coringa)' },
      avatars: { w: '🦇', b: '🃏' },
      names: {
        wk: 'Batman', wq: 'Mulher-Gato', wr: 'Torre Wayne', wb: 'Asa Noturna', wn: 'Robin', wp: 'Batarangue',
        bk: 'Coringa', bq: 'Arlequina', br: 'Pinguim', bb: 'Charada', bn: 'Espantalho', bp: 'Carta Coringa'
      }
    },
    avengers: {
      pieceSet: 'avengers',
      has3DFigurines: true,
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
    'batman-joker': BATMAN_JOKER_3D,
    avengers: AVENGERS_3D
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
