/* りょうりの え（やいた さかな・きりみ・あげもの・さしみ など）
   さかなの いろと かたちから、ほんものっぽい りょうりを SVG で かく */

const CookArt = (() => {
  let uid = 0;
  const id = p => `${p}${++uid}`;

  // いろを まぜる（t=0 で a、t=1 で b）
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

  // おなじ たねなら おなじ ならびに なる らんすう（なまと やけた えを かさねる ため）
  const rng = seed => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  // でこぼこの りんかく（ころも・からあげ）
  const blobPath = (cx, cy, rx, ry, n, amp, r) => {
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * amp;
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    });
    let d = `M${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
    pts.forEach((p, i) => { const q = pts[(i + 1) % n]; d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; });
    return d + 'Z';
  };

  // さかなの かわの いろ（さしみの ふち・きりみ）
  const SKIN = { aji: '#9fb3c4', saba: '#3f6a72', buri: '#4a5664', inada: '#566878', tai: '#e0627a', sodagatsuo: '#2f3f55', iwashi: '#5a7fa8', sappa: '#a9bccb', suzuki: '#b9c4cc', mejina: '#3f4d5c', kurodai: '#5a626c', ishidai: '#77756c' };
  const skinOf = f => SKIN[f.id] || mix(f.body, '#ffffff', 0.15);
  const RED = ['buri', 'inada', 'sodagatsuo', 'saba', 'aji', 'iwashi'];

  /* まるごとの さかな（よこから）
     opt.raw なま / glaze てりやき / stew にもの / miso みそ / salt けしょうじお / burnt こげ / seed */
  function wholeFish(f, cx, cy, L, opt = {}) {
    const r = rng(opt.seed || 7);
    let H = L * 0.36 * f.h / f.len * (f.len > 1.25 ? 0.85 : 1);
    if (opt.maxH && H > opt.maxH) { L *= opt.maxH / H; H = opt.maxH; } // ひらたい さかなは ちいさめに
    const a = L * 0.41;
    const g = id('wf'), clip = id('wc');
    let top, bel;
    if (opt.raw) { top = f.body; bel = f.belly; }
    else if (opt.glaze) { top = '#3e1a06'; bel = '#8c4a16'; }
    else if (opt.stew) { top = opt.miso ? '#7a4a1c' : '#4a2410'; bel = opt.miso ? '#b8803e' : '#8a5428'; }
    else { top = mix(f.body, '#7a4a1e', 0.6); bel = mix(f.belly, '#e2ad62', 0.5); }
    if (opt.burnt) { top = mix(top, '#1a0d05', 0.6); bel = mix(bel, '#3a1f0c', 0.55); }
    const body = `M${cx - a} ${cy} C${cx - a * 0.5} ${cy - H * 0.56} ${cx + a * 0.45} ${cy - H * 0.62} ${cx + a} ${cy - H * 0.08}
      Q${cx + a + H * 0.14} ${cy + H * 0.06} ${cx + a * 0.94} ${cy + H * 0.2} C${cx + a * 0.4} ${cy + H * 0.56} ${cx - a * 0.5} ${cy + H * 0.46} ${cx - a} ${cy} Z`;
    const tx = cx - a + 6;
    const tail = `M${tx} ${cy} L${tx - H * 0.8} ${cy - H * 0.52} Q${tx - H * 0.55} ${cy} ${tx - H * 0.8} ${cy + H * 0.52} Z`;
    const finC = opt.raw ? f.fin : mix(top, '#2a1406', 0.3);
    const dorsal = `M${cx - a * 0.45} ${cy - H * 0.42} Q${cx - a * 0.05} ${cy - H * 0.72} ${cx + a * 0.35} ${cy - H * 0.47} Z`;
    const pec = `M${cx + a * 0.42} ${cy + H * 0.05} q${-H * 0.5} ${H * 0.05} ${-H * 0.6} ${H * 0.36} q${H * 0.36} ${-H * 0.02} ${H * 0.6} ${-H * 0.26} z`;
    let tex = '';
    if (!opt.raw) {
      // やきめ・こげ・あぶら
      for (let i = 0; i < 16; i++) tex += `<ellipse cx="${(cx - a + r() * a * 2).toFixed(1)}" cy="${(cy - H * 0.45 + r() * H * 0.9).toFixed(1)}" rx="${(3 + r() * 9).toFixed(1)}" ry="${(2 + r() * 5).toFixed(1)}" fill="#2a1406" opacity="${(0.15 + r() * 0.35).toFixed(2)}"/>`;
      for (let i = 0; i < 10; i++) tex += `<ellipse cx="${(cx - a + r() * a * 2).toFixed(1)}" cy="${(cy - H * 0.35 + r() * H * 0.6).toFixed(1)}" rx="${(2 + r() * 5).toFixed(1)}" ry="${(1.5 + r() * 3).toFixed(1)}" fill="#fff3d6" opacity="${(0.2 + r() * 0.3).toFixed(2)}"/>`;
      if (!opt.stew) for (let i = 0; i < 4; i++) { const x = cx - a * 0.55 + i * a * 0.42; tex += `<path d="M${x} ${cy - H * 0.55} l${H * 0.35} ${H * 1.1}" stroke="#241005" stroke-width="${(H * 0.08).toFixed(1)}" opacity=".32" stroke-linecap="round"/>`; }
      if (opt.glaze || opt.stew) tex += `<path d="M${cx - a * 0.7} ${cy - H * 0.28} Q${cx} ${cy - H * 0.48} ${cx + a * 0.7} ${cy - H * 0.22}" stroke="#fff" stroke-width="${(H * 0.07).toFixed(1)}" opacity=".35" fill="none" stroke-linecap="round"/>`;
    } else if (f.pattern === 'line') {
      tex = `<path d="M${cx - a} ${cy + 2} Q${cx} ${cy - H * 0.1} ${cx + a} ${cy}" stroke="${f.patColor}" stroke-width="${(H * 0.07).toFixed(1)}" fill="none"/>`;
    }
    // けしょうじお（ひれと しっぽに しお）
    const salt = opt.salt && !opt.raw
      ? `<path d="${tail}" fill="#f7f4ee" opacity=".9"/><path d="${dorsal}" fill="#f7f4ee" opacity=".6"/>` + Array.from({ length: 14 }, () => `<circle cx="${(cx - a * 0.8 + r() * a * 1.6).toFixed(1)}" cy="${(cy - H * 0.4 + r() * H * 0.5).toFixed(1)}" r="${(0.8 + r() * 1.4).toFixed(1)}" fill="#fff" opacity=".8"/>`).join('')
      : '';
    const er = H * 0.12, ex = cx + a * 0.66, ey = cy - H * 0.12;
    const eye = opt.raw
      ? `<circle cx="${ex}" cy="${ey}" r="${er}" fill="#f4f1e8"/><circle cx="${ex + 1}" cy="${ey}" r="${er * 0.62}" fill="#1c1c1c"/>`
      : `<circle cx="${ex}" cy="${ey}" r="${er}" fill="#e9e3d4" stroke="${mix(top, '#000000', 0.3)}" stroke-width="2"/><circle cx="${ex}" cy="${ey}" r="${er * 0.55}" fill="#c3bba8"/>`;
    return `<g>
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mix(top, bel, 0.65)}"/><stop offset="1" stop-color="${bel}"/></linearGradient>
      <clipPath id="${clip}"><path d="${body}"/></clipPath></defs>
      <ellipse cx="${cx}" cy="${cy + H * 0.5}" rx="${a * 1.05}" ry="${H * 0.14}" fill="#000" opacity=".12"/>
      <path d="${tail}" fill="${finC}"/><path d="${dorsal}" fill="${finC}"/>
      <path d="${body}" fill="url(#${g})"/>
      <g clip-path="url(#${clip})">${tex}<path d="M${cx + a * 0.36} ${cy - H * 0.42} Q${cx + a * 0.22} ${cy + H * 0.02} ${cx + a * 0.36} ${cy + H * 0.4}" stroke="#000" stroke-opacity=".25" stroke-width="${(H * 0.05).toFixed(1)}" fill="none"/></g>
      <path d="${pec}" fill="${finC}" opacity=".9"/>${salt}${eye}
      <path d="M${cx + a * 1.02} ${cy + H * 0.1} q${-H * 0.15} ${H * 0.1} ${-H * 0.3} ${H * 0.04}" stroke="#000" stroke-opacity=".4" stroke-width="2" fill="none"/>
    </g>`;
  }

  /* きりみ（ブリの てりやき・サバの みそに など）
     opt.raw なま / glaze てりやき / miso みそに / stew にもの / burnt */
  function fillet(f, cx, cy, w, h, opt = {}) {
    const r = rng(opt.seed || 3);
    const g = id('fl'), clip = id('fc');
    const flesh = fleshOf(f), skin = skinOf(f);
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2;
    // うえが かわの がわ（ゆるく まるい）、したが きりくち
    const topArc = `M${x0 + w * 0.02} ${y0 + h * 0.3} Q${cx - w * 0.1} ${y0 - h * 0.28} ${x1 - w * 0.02} ${y0 + h * 0.18}`;
    const shape = `${topArc} Q${x1 + w * 0.02} ${cy + h * 0.1} ${x1 - w * 0.08} ${cy + h * 0.4} Q${cx} ${cy + h * 0.6} ${x0 + w * 0.08} ${cy + h * 0.42} Q${x0 - w * 0.03} ${cy + h * 0.1} ${x0 + w * 0.02} ${y0 + h * 0.3} Z`;
    let a = flesh, b = mix(flesh, '#ffffff', 0.3), over = '', sk = skin, side = mix(flesh, '#000000', 0.2);
    if (!opt.raw) {
      a = mix(flesh, '#d6b28a', 0.75); b = mix(flesh, '#f3e3c8', 0.7); sk = mix(skin, '#2a1206', 0.55); side = '#b88a5a';
      if (opt.glaze) { over = `<path d="${shape}" fill="#6a2c0a" opacity=".72"/>`; sk = '#2a0f04'; side = '#4a1c06'; }
      if (opt.miso) { over = `<path d="${shape}" fill="#a0652a" opacity=".72"/>` + Array.from({ length: 12 }, () => `<circle cx="${(cx - w * 0.4 + r() * w * 0.8).toFixed(1)}" cy="${(cy - h * 0.2 + r() * h * 0.55).toFixed(1)}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#d29a55" opacity=".7"/>`).join(''); side = '#7a4416'; }
      if (opt.stew) { over = `<path d="${shape}" fill="#5e2c0e" opacity=".66"/>`; side = '#4a2008'; }
      if (opt.burnt) over += `<path d="${shape}" fill="#1a0b04" opacity=".45"/>`;
    }
    const chiai = RED.includes(f.id) ? `<path d="M${x0 + w * 0.1} ${y0 + h * 0.32} Q${cx - w * 0.1} ${y0 + h * 0.02} ${x1 - w * 0.12} ${y0 + h * 0.25} L${x1 - w * 0.14} ${y0 + h * 0.4} Q${cx - w * 0.1} ${y0 + h * 0.18} ${x0 + w * 0.12} ${y0 + h * 0.46} Z" fill="#8a2a2a" opacity="${opt.raw ? 0.7 : 0.3}"/>` : '';
    // みの すじ（かわと おなじ むきに カーブ）
    const lines = Array.from({ length: 4 }, (_, i) => { const k = 0.3 + i * 0.17; return `<path d="M${x0 + w * 0.06} ${y0 + h * (0.3 + k)} Q${cx - w * 0.1} ${y0 + h * (k - 0.2)} ${x1 - w * 0.06} ${y0 + h * (0.2 + k)}" stroke="#ffffff" stroke-opacity="${opt.raw ? 0.45 : 0.3}" stroke-width="${(h * 0.035).toFixed(1)}" fill="none"/>`; }).join('');
    const gloss = opt.glaze || opt.miso || opt.stew ? `<path d="M${cx - w * 0.3} ${y0 + h * 0.25} Q${cx - w * 0.05} ${y0 + h * 0.05} ${cx + w * 0.25} ${y0 + h * 0.2}" stroke="#fff" stroke-width="${(h * 0.06).toFixed(1)}" opacity=".45" fill="none" stroke-linecap="round"/>` : '';
    return `<g>
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient><clipPath id="${clip}"><path d="${shape}"/></clipPath></defs>
      <ellipse cx="${cx}" cy="${cy + h * 0.56}" rx="${w * 0.5}" ry="${h * 0.12}" fill="#000" opacity=".14"/>
      <path d="${shape}" transform="translate(0 ${(h * 0.12).toFixed(1)})" fill="${side}"/>
      <path d="${shape}" fill="url(#${g})"/>
      <g clip-path="url(#${clip})">${chiai}${over}${lines}</g>
      <path d="${topArc}" stroke="${sk}" stroke-width="${(h * 0.13).toFixed(1)}" fill="none" stroke-linecap="round"/>${gloss}
    </g>`;
  }

  /* あげもの: kind = fry / tempura / karaage。raw は ころもを つけた だけ */
  function fried(kind, cx, cy, s, opt = {}) {
    const r = rng(opt.seed || 11);
    const g = id('fr');
    let c1, c2, path, extra = '';
    if (kind === 'fry') {
      c1 = '#f6c45c'; c2 = '#c47a22';
      path = blobPath(cx, cy, 52 * s, 26 * s, 22, 0.16, r);
      extra = `<path d="M${cx - 50 * s} ${cy} l${-22 * s} ${-14 * s} q${6 * s} ${14 * s} 0 ${28 * s} z" fill="${opt.raw ? '#9fb3c4' : '#7a4a1c'}"/>`;
    } else if (kind === 'tempura') {
      c1 = '#fbe7a6'; c2 = '#e2b44e';
      path = blobPath(cx, cy, 62 * s, 17 * s, 20, 0.3, r);
      extra = `<path d="M${cx + 58 * s} ${cy} l${20 * s} ${-12 * s} q${-5 * s} ${12 * s} 0 ${24 * s} z" fill="${opt.raw ? '#d9c0a0' : '#c96f3a'}"/>`;
    } else {
      c1 = '#d98a30'; c2 = '#7e3e0c';
      path = blobPath(cx, cy, 34 * s, 26 * s, 14, 0.38, r);
    }
    if (opt.raw) { c1 = '#f7efd8'; c2 = '#e6d6ac'; }
    if (opt.burnt) { c1 = mix(c1, '#2a1406', 0.6); c2 = mix(c2, '#1a0b04', 0.6); }
    let crumbs = '';
    const nC = kind === 'karaage' ? 14 : 26;
    for (let i = 0; i < nC; i++) {
      const x = cx + (r() - 0.5) * (kind === 'tempura' ? 110 : kind === 'fry' ? 90 : 56) * s, y = cy + (r() - 0.5) * (kind === 'karaage' ? 40 : 34) * s;
      const light = r() < 0.5;
      crumbs += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${((kind === 'fry' ? 2.5 : 3.5) * s + r() * 2).toFixed(1)}" ry="${(1.6 * s + r() * 1.5).toFixed(1)}" fill="${light ? mix(c1, '#ffffff', 0.35) : c2}" opacity="${(0.45 + r() * 0.4).toFixed(2)}"/>`;
    }
    // てんぷらの はなころも（まわりに とびちった ころも）
    const flakes = kind === 'tempura' ? Array.from({ length: 6 }, () => `<path d="${blobPath(cx + (r() - 0.5) * 140 * s, cy + (r() - 0.5) * 40 * s, 6 * s, 4 * s, 7, 0.5, r)}" fill="${c1}" stroke="${c2}" stroke-width="1"/>`).join('') : '';
    return `<g>
      <defs><radialGradient id="${g}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${mix(c1, '#ffffff', 0.15)}"/><stop offset=".6" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
      <ellipse cx="${cx}" cy="${cy + 18 * s}" rx="${50 * s}" ry="${7 * s}" fill="#000" opacity=".12"/>
      ${flakes}${extra}<path d="${path}" fill="url(#${g})" stroke="${c2}" stroke-width="${(1.5 * s).toFixed(1)}"/>${crumbs}
    </g>`;
  }

  /* さしみ 1きれ */
  function slice(f, cx, cy, s, rot = -20) {
    const g = id('ss');
    const fl = fleshOf(f), skin = skinOf(f);
    const red = RED.includes(f.id);
    return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mix(fl, '#ffffff', 0.35)}"/><stop offset=".7" stop-color="${fl}"/><stop offset="1" stop-color="${mix(fl, '#000000', 0.08)}"/></linearGradient></defs>
      <rect x="-20" y="-36" width="40" height="72" rx="10" fill="url(#${g})"/>
      ${red ? '<path d="M6 -34 q6 34 0 68" stroke="#8a2a2a" stroke-width="6" opacity=".55" fill="none"/>' : '<path d="M-8 -30 q10 30 -2 60 M2 -32 q10 32 0 64" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>'}
      <path d="M16 -34 q6 34 0 68" stroke="${skin}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M-14 -28 q-2 24 2 50" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  // つま（だいこん）・しそ・わさび
  const tsuma = (cx, cy, r) => Array.from({ length: 40 }, () => { const x = cx + (r() - 0.5) * 120, y = cy + (r() - 0.5) * 34; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${((r() - 0.5) * 30).toFixed(1)} ${(-10 - r() * 10).toFixed(1)} ${((r() - 0.5) * 50).toFixed(1)} ${(-4 + r() * 8).toFixed(1)}" stroke="#ffffff" stroke-width="2.2" fill="none" opacity=".95"/>`; }).join('');
  const shiso = (cx, cy, s = 1, rot = -15) => `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})"><path d="M-46 0 Q-30 -30 0 -32 Q32 -30 48 0 Q30 30 0 32 Q-30 30 -46 0 Z" fill="#3f8f3a"/><path d="M-44 0 H46 M-20 0 l14 -18 M0 0 l14 -20 M20 0 l12 -16 M-20 0 l14 18 M0 0 l14 20 M20 0 l12 16" stroke="#2c6a28" stroke-width="2" fill="none"/></g>`;
  const wasabi = (cx, cy) => `<path d="M${cx - 16} ${cy + 6} q4 -18 16 -16 q14 2 14 16 q-14 6 -30 0z" fill="#8cbf4a"/><circle cx="${cx - 3}" cy="${cy - 2}" r="2" fill="#b5dc77"/><circle cx="${cx + 5}" cy="${cy + 2}" r="1.6" fill="#6a9a32"/>`;
  const negi = (cx, cy, r, n, spread = 60) => Array.from({ length: n }, () => `<circle cx="${(cx + (r() - 0.5) * spread * 2).toFixed(1)}" cy="${(cy + (r() - 0.5) * spread * 0.5).toFixed(1)}" r="${(3 + r() * 2).toFixed(1)}" fill="#c9e7a4" stroke="#4c9a3a" stroke-width="2"/>`).join('');

  /* なめろう（こまかく たたいた さかな） */
  function namero(f, cx, cy, s, seed = 5) {
    const r = rng(seed);
    const fl = fleshOf(f);
    let dots = '';
    for (let i = 0; i < 110; i++) {
      const ang = r() * Math.PI * 2, rad = Math.sqrt(r());
      const x = cx + Math.cos(ang) * rad * 90 * s, y = cy - 6 * s + Math.sin(ang) * rad * 30 * s;
      const c = [fl, mix(fl, '#c98a5a', 0.5), '#caa070', mix(fl, '#ffffff', 0.3)][Math.floor(r() * 4)];
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + r() * 3.5).toFixed(1)}" fill="${c}" opacity=".85"/>`;
    }
    return `<g>${shiso(cx - 10 * s, cy + 6 * s, 1.9 * s, -6)}
      <path d="M${cx - 100 * s} ${cy + 8 * s} Q${cx - 80 * s} ${cy - 38 * s} ${cx} ${cy - 42 * s} Q${cx + 80 * s} ${cy - 38 * s} ${cx + 100 * s} ${cy + 8 * s} Q${cx} ${cy + 24 * s} ${cx - 100 * s} ${cy + 8 * s}Z" fill="${mix(fl, '#c8946a', 0.45)}"/>
      ${dots}${negi(cx, cy - 12 * s, r, 10, 70 * s)}</g>`;
  }

  /* ごはん（たきこみごはん） */
  const rice = (cx, cy, rx, ry, r, tint = 0.25) => {
    let g = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${mix('#fffaf0', '#d9a75a', tint)}"/>`;
    for (let i = 0; i < 160; i++) {
      const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.95;
      g += `<ellipse cx="${(cx + Math.cos(ang) * rad * rx).toFixed(1)}" cy="${(cy + Math.sin(ang) * rad * ry).toFixed(1)}" rx="4" ry="2.2" transform="rotate(${Math.floor(r() * 180)} ${(cx + Math.cos(ang) * rad * rx).toFixed(1)} ${(cy + Math.sin(ang) * rad * ry).toFixed(1)})" fill="${r() < 0.3 ? mix('#fffaf0', '#c98a3a', tint + 0.2) : '#fffdf6'}" stroke="#e8dcc0" stroke-width=".6"/>`;
    }
    return g;
  };

  return { wholeFish, fillet, fried, slice, tsuma, shiso, wasabi, negi, namero, rice, rng, mix, blobPath, skinOf };
})();
