/* おうちで りょうり: もってかえった さかなを りょうりして たべる
   ながれ: さかなを えらぶ → りょうりを えらぶ → てを あらう → うろこを とる → おとなが さばく
          → やく・にる・あげる（さしみは もりつけ）→ いただきます → ごちそうさま */

const NO_SCALE = ['kawahagi', 'tachiuo']; // うろこが ない さかな

// クーラーボックス（もってかえった さかな）
const Cooler = {
  list() { return Save.data.cooler || (Save.data.cooler = []); },
  // n ひき いっぺんに つれた ときは ぜんぶ いれる（size は いちばん おおきい さかな）
  add(fish, size, n = 1) {
    for (let i = 0; i < n; i++) {
      const sz = i === 0 ? size : Math.round(fish.size[0] + (size - fish.size[0]) * (0.5 + Math.random() * 0.5));
      this.list().push({ id: fish.id, size: sz });
    }
    Save.write();
  },
  // おなじ さかなを まとめる
  groups() {
    const g = {};
    this.list().forEach(e => { (g[e.id] = g[e.id] || { id: e.id, n: 0, max: 0 }); g[e.id].n++; g[e.id].max = Math.max(g[e.id].max, e.size); });
    return Object.values(g);
  },
  // おなじ さかなを ぜんぶ とりだす
  takeAll(id) {
    const out = this.list().filter(e => e.id === id);
    Save.data.cooler = this.list().filter(e => e.id !== id);
    Save.write();
    return out;
  },
  count() { return this.list().length; },
};

Scenes.cook = {
  step: -1,
  enter() {
    App.stage.classList.add('stage-cook');
    if (!Cooler.count()) {
      App.say('クーラーボックスは からっぽ だよ。\nさかなを つって「もってかえる」を えらぶと、ここで りょうり できるよ。', 'think');
      App.setControls(App.btn('🏠 もどる', { cls: 'gray', onClick: () => App.go('title') }));
      return;
    }
    pickCookFish();
  },
};

const fishInner = f => Art.fish(f).replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, '');

function pickCookFish() {
  const wrap = h(`<div class="methods"><div class="shop-head">🧊 クーラーボックス</div><div class="cook-grid"></div></div>`);
  const grid = wrap.querySelector('.cook-grid');
  Cooler.groups().forEach(g => {
    const f = FISH_BY_ID[g.id];
    const card = h(`<button class="zcard"><span class="cook-fish">${Art.fish(f)}</span>${g.n > 1 ? `<span class="cook-n">×${g.n}</span>` : ''}<span class="zname">${f.name}</span><span class="zcount">${g.n > 1 ? `${g.n}ひき ・ いちばん ` : '📏 '}${g.max}センチ</span></button>`);
    card.addEventListener('click', () => { Sfx.pop(); pickDish(g.id); });
    grid.appendChild(card);
  });
  App.stage.replaceChildren(wrap);
  App.say('おうちに かえってきたよ! つった さかなを りょうり しよう。\nどの さかなに する?');
  App.setControls(App.btn('🏠 もどる', { cls: 'gray', onClick: () => App.go('title') }));
}

function pickDish(id) {
  const f = FISH_BY_ID[id];
  const n = Cooler.list().filter(e => e.id === id).length;
  const menu = COOK[f.id] || [['shioyaki']];
  const wrap = h(`<div class="methods"><div class="shop-head store-head"><span>🍳 ${f.name}${n > 1 ? `（${n}ひき）` : ''}を どう たべる?</span><span class="coin-chip big">🪙 ${Shop.coins()}</span></div><div class="cook-grid dish-grid"></div></div>`);
  const grid = wrap.querySelector('.cook-grid');
  const back = App.btn('◀', { cls: 'gray', onClick: pickCookFish });
  menu.forEach(entry => {
    const d = DISHES[entry[0]];
    const name = dishName(f, entry);
    const made = (Save.data.cooked || {})[name] || 0;
    const card = h(`<button class="mcard"><span class="w-ico">${d.icon}</span><span class="m-name">${name}</span><span class="m-fish">🪙 ${d.cost}${made ? ` ・ ${made}かい つくったよ` : ''}</span></button>`);
    card.addEventListener('click', () => {
      Sfx.pop();
      grid.querySelectorAll('.mcard').forEach(c => c.classList.toggle('selected', c === card));
      if (Shop.coins() < d.cost) {
        App.say(`${name}は ${d.cost}コイン かかるよ。いまは ${Shop.coins()}コイン。\nコインが たりないね。さかなを つって ためよう!`, 'think');
        App.setControls(back);
        return;
      }
      App.say(`${name}は ${d.cost}コインで つくれるよ。${n > 1 ? `\n${n}ひき ぜんぶ いっしょに つくるよ。` : ''}\nつくる?`);
      App.setControls(back, App.btn(`🪙 ${d.cost}で つくる`, {
        cls: 'big green pulse',
        onClick: () => {
          if (Shop.coins() < d.cost) return;
          Shop.add(-d.cost);
          Sfx.coin();
          startCooking(f, Cooler.takeAll(id).length, entry[0], name);
        },
      }));
    });
    grid.appendChild(card);
  });
  App.stage.replaceChildren(wrap);
  App.say(`${f.name}${n > 1 ? `が ${n}ひき あるね。` : 'は'} ${menu.map(e => dishName(f, e)).join('、')}が つくれるよ。\nどれに する?`);
  App.setControls(back);
}

function startCooking(f, n, dishId, name) {
  const d = DISHES[dishId];
  const fl = fleshOf(f);
  const NS = 'http://www.w3.org/2000/svg';
  const wrap = h(`
    <div class="cook">
      <svg viewBox="0 0 800 450" class="cook-svg" preserveAspectRatio="xMidYMid meet">
        <rect x="-2000" y="-2000" width="4800" height="2300" fill="#fff4e0"/>
        <g opacity=".35">${Array.from({ length: 24 }, (_, i) => `<rect x="${(i - 8) * 100 + 4}" y="20" width="92" height="60" rx="6" fill="#ffe2b8"/>`).join('')}</g>
        <rect x="-2000" y="300" width="4800" height="2000" fill="#d9a46a"/>
        <rect x="-2000" y="296" width="4800" height="10" fill="#c48a4c"/>
        <g id="work"></g>
        <g id="fx"></g>
      </svg>
      <div class="cook-step"></div>
      <div class="cook-gauge" hidden><div class="cg-bar"><div class="cg-zone"></div><div class="cg-fill"></div></div><span class="cg-lbl"></span></div>
    </div>`);
  App.stage.replaceChildren(wrap);
  const svg = wrap.querySelector('svg');
  const work = svg.querySelector('#work'), fx = svg.querySelector('#fx');
  const stepEl = wrap.querySelector('.cook-step');
  const gauge = wrap.querySelector('.cook-gauge'), gFill = gauge.querySelector('.cg-fill'), gLbl = gauge.querySelector('.cg-lbl');
  const st = { burnt: false, good: 0 };
  const steps = ['🧼 てを あらう', ...(NO_SCALE.includes(f.id) ? [] : ['🐟 うろこ']), '🔪 さばく', d.how === 'kiru' ? (d.plate === 'mound' ? '🥢 たたく' : '🍣 もりつけ') : `${d.icon} ${{ yaku: 'やく', niru: 'にる', ageru: 'あげる' }[d.how]}`, '😋 たべる'];
  let stepI = 0;
  const showSteps = () => { stepEl.innerHTML = steps.map((s, i) => `<span class="${i < stepI ? 'done' : i === stepI ? 'now' : ''}">${s}</span>`).join(''); };
  const nextStep = () => { stepI++; showSteps(); };
  showSteps();

  const text = (t, x, y, cls = '') => {
    const tx = document.createElementNS(NS, 'text');
    tx.setAttribute('x', x); tx.setAttribute('y', y); tx.setAttribute('text-anchor', 'middle');
    tx.setAttribute('class', 'float-text ' + cls);
    tx.textContent = t;
    fx.appendChild(tx);
    setTimeout(() => tx.remove(), 1600);
  };
  const board = '<rect x="170" y="250" width="460" height="120" rx="18" fill="#f3dcb5" stroke="#c9a66e" stroke-width="5"/>';
  const fishOn = (x, y, w, style = '') => `<g style="${style}"><svg x="${x - w / 2}" y="${y - w * 0.32}" width="${w}" height="${w * 0.64}" viewBox="0 0 214 136">${fishInner(f)}</svg></g>`;

  /* ── りょうりの なかみ（なま → できあがり を かさねて きりかえる） ── */
  const many = Math.min(3, n);
  const friedKind = dishId === 'fry' ? 'fry' : dishId === 'tempura' ? 'tempura' : 'karaage';
  // おおきい さかなは きりみに する
  const useFillet = ['whole', 'stew', 'bowl'].includes(d.plate) && (f.size[1] >= 60 || d.plate === 'bowl' || (['teriyaki', 'misoni', 'nitsuke'].includes(dishId) && f.size[1] >= 40));
  const look = { glaze: !!d.glaze, stew: d.plate === 'stew', miso: !!d.miso, salt: dishId === 'shioyaki' };
  const row = (k, gap) => Array.from({ length: k }, (_, i) => (i - (k - 1) / 2) * gap);
  // cx,cy を まんなかに、なかみを ならべる。sc = おおきさ
  const items = (raw, cx, cy, sc, burnt = false) => {
    const o = { ...look, raw, burnt };
    if (d.plate === 'fried') {
      const k = Math.min(8, 3 + n * 2);
      const pos = [[-80, -10], [0, -18], [80, -10], [-40, 18], [40, 18], [-120, 18], [120, 18], [0, 34]].slice(0, k);
      return pos.map(([dx, dy], i) => `<g class="bite">${CookArt.fried(friedKind, cx + dx * sc, cy + dy * sc, 0.85 * sc, { raw, burnt, seed: 31 + i })}</g>`).join('');
    }
    if (d.plate === 'bowl') {
      if (name.includes('つみれ')) return row(3, 50 * sc).map((dx, i) => `<g class="bite"><path d="${CookArt.blobPath(cx + dx, cy, 20 * sc, 17 * sc, 10, 0.25, CookArt.rng(50 + i))}" fill="${raw ? '#b8908a' : '#8f7f72'}"/><circle cx="${cx + dx - 5}" cy="${cy - 5}" r="3" fill="#fff" opacity=".3"/></g>`).join('');
      return row(2, 80 * sc).map((dx, i) => `<g class="bite">${CookArt.fillet(f, cx + dx, cy, 70 * sc, 40 * sc, { raw, seed: 60 + i })}</g>`).join('');
    }
    if (useFillet) return row(many, 150 * sc).map((dx, i) => `<g class="bite">${CookArt.fillet(f, cx + dx, cy + (i % 2) * 8, 185 * sc, 88 * sc, { ...o, seed: 70 + i })}</g>`).join('');
    const L = (340 - (many - 1) * 60) * sc;
    return row(many, 60 * sc).map((dx, i) => `<g class="bite">${CookArt.wholeFish(f, cx + dx, cy + (i - (many - 1) / 2) * -14 * sc, L, { ...o, seed: 80 + i, maxH: 105 * sc })}</g>`).join('');
  };
  const lemon = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-26 8 A28 28 0 0 1 26 8 Z" fill="#ffe04a" stroke="#f2b705" stroke-width="4"/><path d="M0 8 L-14 -10 M0 8 L0 -16 M0 8 L14 -10" stroke="#fff6b0" stroke-width="2.5"/></g>`;
  const hajikami = (x, y) => `<g transform="translate(${x} ${y}) rotate(-30)"><rect x="-4" y="-40" width="8" height="58" rx="4" fill="#f4d9c8"/><rect x="-4" y="-40" width="8" height="16" rx="4" fill="#e8708a"/></g>`;
  const ginger = (x, y, r) => Array.from({ length: 8 }, () => `<path d="M${(x + (r() - 0.5) * 40).toFixed(1)} ${(y + (r() - 0.5) * 16).toFixed(1)} l${(14 + r() * 10).toFixed(1)} ${(-4 + r() * 8).toFixed(1)}" stroke="#f1d36a" stroke-width="3" stroke-linecap="round"/>`).join('');
  const cabbage = (x, y, r) => Array.from({ length: 50 }, () => { const px = x + (r() - 0.5) * 150, py = y + (r() - 0.5) * 40; return `<path d="M${px.toFixed(1)} ${py.toFixed(1)} q${((r() - 0.5) * 30).toFixed(1)} -8 ${((r() - 0.5) * 50).toFixed(1)} ${(-3 + r() * 6).toFixed(1)}" stroke="${r() < 0.5 ? '#d8efb0' : '#b6dc84'}" stroke-width="3" fill="none"/>`; }).join('');

  /* ── 1. てを あらう ── */
  const wash = () => {
    work.innerHTML = `<text x="400" y="230" text-anchor="middle" font-size="150">🚰</text><text x="400" y="380" text-anchor="middle" font-size="110">🙌</text><g id="bub"></g>`;
    const bub = work.querySelector('#bub');
    App.say(`${name}を つくろう!${n > 1 ? `（${n}ひきぶん）` : ''}\nまずは せっけんで てを あらうよ。さかなを さわる まえと あとは、かならず てを あらおうね。\nボタンを おしつづけて ごしごし!`);
    App.setControls(holdBtn('🧼 ごしごし あらう', {
      speed: 0.45,
      onProgress: () => {
        if (Math.random() < 0.3) {
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', 330 + Math.random() * 140); c.setAttribute('cy', 300 + Math.random() * 80);
          c.setAttribute('r', 6 + Math.random() * 12); c.setAttribute('class', 'soap');
          bub.appendChild(c);
          setTimeout(() => c.remove(), 900);
        }
      },
      onDone: () => { Sfx.good(); App.say('ぴかぴか! きれいに なったね。', 'wow'); nextStep(); App.setControls(); App.after(1400, NO_SCALE.includes(f.id) ? knife : scales); },
    }));
  };

  /* ── 2. うろこを とる: さかなの うえを ゆびで ごしごし ── */
  const scales = () => {
    work.innerHTML = board + fishOn(400, 300, 380) + '<rect id="scrub" x="190" y="170" width="420" height="200" fill="transparent"/>';
    App.say('つぎは うろこを とるよ。\nスプーンの うらで、しっぽから あたまの ほうへ ゆびで ごしごし こすってね!');
    gauge.hidden = false;
    gauge.classList.add('plain');
    gLbl.textContent = 'うろこ';
    gFill.style.width = '0%';
    let p = 0, last = null, done = false;
    const area = work.querySelector('#scrub');
    area.style.touchAction = 'none';
    const pt = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 800, y: (e.clientY - r.top) / r.height * 450 }; };
    area.addEventListener('pointerdown', e => { last = pt(e); try { area.setPointerCapture(e.pointerId); } catch (err) {} });
    area.addEventListener('pointermove', e => {
      if (last === null || done) return;
      const q = pt(e);
      const dist = Math.hypot(q.x - last.x, q.y - last.y);
      last = q;
      p = Math.min(1, p + dist / 2600);
      gFill.style.width = (p * 100) + '%';
      if (Math.random() < dist / 60) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); c.setAttribute('r', 4 + Math.random() * 3);
        c.setAttribute('class', 'scale-chip');
        c.style.setProperty('--dx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
        fx.appendChild(c);
        setTimeout(() => c.remove(), 700);
        if (Math.random() < 0.3) Sfx.click();
      }
      if (p >= 1) {
        done = true;
        gauge.hidden = true;
        gauge.classList.remove('plain');
        Sfx.good();
        text('つるつる!', 400, 200, 'big');
        App.say('うろこが とれて つるつるに なったね!', 'wow');
        nextStep();
        App.after(1400, knife);
      }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => area.addEventListener(ev, () => { last = null; }));
    App.setControls();
  };

  /* ── 3. ほうちょうは おとなが つかう ── */
  const knife = () => {
    work.innerHTML = board + fishOn(400, 300, 380) + '<text x="640" y="250" font-size="90" text-anchor="middle">🔪</text>';
    App.say(d.how === 'kiru'
      ? `つぎは さかなを さばいて、${d.plate === 'mound' ? 'こまかく きる' : 'おさしみに きる'}よ。\nほうちょうは どうする?`
      : 'つぎは さかなの おなかを ひらいて、はらわた（ないぞう）を とるよ。\nほうちょうは どうする?');
    let miss = false;
    const self = App.btn('🔪 じぶんで きる', {
      onClick: b => {
        miss = true;
        b.disabled = true;
        b.classList.add('wrong');
        Sfx.oops();
        App.say('あぶない! ほうちょうは よく きれるから、ゆびを きっちゃうよ。\nほうちょうは おとなに たのもうね。', 'think');
      },
    });
    const adult = App.btn('🙋 おとなに たのむ', {
      onClick: () => {
        Sfx.good();
        App.setControls();
        App.say(`せいかい!${miss ? '' : ' さすが!'} ほうちょうは おとなが つかうよ。\nきみは そばで みていてね。`, 'wow');
        const k = work.querySelector('text');
        k.classList.add('chop');
        App.after(700, () => { Sfx.whoosh(); text('トントン', 400, 210, 'big'); });
        App.after(1500, () => { Sfx.whoosh(); text('トントン', 430, 230, 'big'); });
        App.after(2600, () => {
          nextStep();
          if (d.how === 'kiru') plateRaw(); else cookFire();
        });
      },
    });
    App.setControls(...shuffle([self, adult]));
  };

  /* ── 4a. やく・にる・あげる: ちょうど いい ところで とめる ── */
  const cookFire = () => {
    const how = d.how;
    const sides = how === 'yaku' ? 2 : 1;
    const speed = how === 'ageru' ? 20 : how === 'niru' ? 13 : 15;
    const pan = how === 'yaku'
      ? '<ellipse cx="400" cy="320" rx="230" ry="60" fill="#3d3d3d"/><ellipse cx="400" cy="312" rx="210" ry="48" fill="#555"/><rect x="620" y="300" width="160" height="22" rx="10" fill="#2b2b2b"/>'
      : how === 'niru'
        ? '<path d="M180 260 h440 l-30 120 q-190 30 -380 0 z" fill="#8c5a3c"/><ellipse cx="400" cy="262" rx="220" ry="34" fill="#a0522d"/><ellipse cx="400" cy="266" rx="205" ry="26" fill="#7a3e1c"/>'
        : '<path d="M180 250 h440 l-30 130 q-190 30 -380 0 z" fill="#6d6d6d"/><ellipse cx="400" cy="252" rx="220" ry="34" fill="#888"/><ellipse cx="400" cy="256" rx="205" ry="26" fill="#f3c15b"/>';
    const fire = '<g class="fire"><text x="330" y="440" font-size="46">🔥</text><text x="380" y="440" font-size="46">🔥</text><text x="430" y="440" font-size="46">🔥</text></g>';
    const fy = how === 'yaku' ? 290 : 258, fs = how === 'yaku' ? 0.9 : 0.72;
    const inner = raw => (d.plate === 'rice' ? CookArt.rice(400, fy + 4, 190, 28, CookArt.rng(9), raw ? 0 : 0.3) + CookArt.wholeFish(f, 400, fy - 12, 240, { raw, seed: 90 }) : items(raw, 400, fy, fs));
    const food = `<g id="food"><g>${inner(true)}</g><g id="cooked" opacity="0">${inner(false)}</g></g>`;
    work.innerHTML = pan + food + fire + '<g id="steam"></g>';
    const foodG = work.querySelector('#food'), steam = work.querySelector('#steam');
    App.say(`${d.tip}\nひを つかう ときは、かならず おとなと いっしょにね。\nゲージが きいろの ところに きたら「${sides === 2 ? 'ひっくりかえす' : 'できた'}」を おそう!`);
    gauge.hidden = false;
    gLbl.textContent = how === 'yaku' ? 'やけぐあい' : how === 'niru' ? 'にえぐあい' : 'あげぐあい';
    let side = 0, p = 0, running = true;
    const cookedG = work.querySelector('#cooked');
    // なま → やけた えに だんだん かわる。きいろを すぎると くろく こげる
    const look = () => {
      cookedG.setAttribute('opacity', Math.min(1, p / 70).toFixed(2));
      foodG.style.filter = p > 88 ? `brightness(${(1 - (p - 88) / 12 * 0.55).toFixed(2)})` : '';
    };
    const btn = App.btn(sides === 2 ? '🔄 ひっくりかえす' : '✋ できた!', { cls: 'big', onClick: () => stop(false) });
    App.setControls(btn);
    const stop = burnt => {
      if (!running) return;
      if (!burnt && p < 60) {
        Sfx.oops();
        text('まだ なま!', 400, 180, 'big');
        App.say('まだ なまだよ! なかまで ひが とおるまで、もうすこし まとう。', 'think');
        return;
      }
      running = false;
      if (burnt) { st.burnt = true; Sfx.oops(); text('こげた!', 400, 180, 'big'); }
      else { st.good++; Sfx.good(); text(p <= 88 ? 'ちょうど いい!' : 'ぎりぎり!', 400, 180, 'big'); }
      side++;
      if (side < sides) {
        App.say(burnt ? 'あっ、こげちゃった! つぎは はやめに おそう。\nうらがえして、はんたいがわも やこう!' : 'いい いろ! うらがえして、はんたいがわも やこう!', burnt ? 'think' : 'wow');
        foodG.classList.remove('flip'); void foodG.getBBox(); foodG.classList.add('flip');
        btn.innerHTML = '✋ できた!';
        App.after(900, () => { p = 0; look(); running = true; });
      } else {
        gauge.hidden = true;
        App.setControls();
        App.say(st.burnt ? 'すこし こげちゃったけど、できあがり!\nこげた ところは のこしても いいよ。' : `おいしそうな ${name}が できたよ!`, st.burnt ? 'think' : 'wow');
        App.after(1600, () => { nextStep(); plate(); });
      }
    };
    App.loop(dt => {
      if (!running) return;
      p += speed * dt;
      gFill.style.width = Math.min(100, p) + '%';
      gFill.classList.toggle('over', p > 88);
      look();
      if (Math.random() < dt * 4) {
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', 300 + Math.random() * 200); t.setAttribute('y', 220);
        t.setAttribute('class', 'steam'); t.setAttribute('font-size', '30');
        t.textContent = how === 'ageru' ? '・' : '〰';
        steam.appendChild(t);
        setTimeout(() => t.remove(), 1200);
        if (how === 'ageru') Sfx.tone(2400 + Math.random() * 1200, 0.03, 'square', 0.02); else if (Math.random() < 0.3) Sfx.noise(0.15, 0.05, 2500);
      }
      if (p >= 100) stop(true);
    });
  };

  /* ── 4b. さしみ: おさらに ならべる / なめろう: トントン たたく ── */
  const slice = (x, y) => CookArt.slice(f, x, y, 1, -22);
  const plateRaw = () => {
    const mound = d.plate === 'mound';
    work.innerHTML = (mound ? board : '<ellipse cx="400" cy="330" rx="260" ry="80" fill="#fff" stroke="#9fc3e6" stroke-width="8"/><text x="250" y="330" font-size="60" text-anchor="middle">🌿</text>') + '<g id="slices"></g>';
    const sl = work.querySelector('#slices');
    App.say(mound
      ? `${d.tip}\nひかっている ところを タッチして、いっしょに トントン しよう!`
      : `${d.tip}\nきった おさしみを おさらに ならべよう! ひかっている ところを タッチしてね。`);
    const spots = mound ? [[320, 300], [380, 320], [440, 300], [500, 320], [400, 290]] : [[330, 315], [380, 325], [430, 335], [480, 345], [530, 355]];
    let k = 0;
    spots.forEach(([x, y]) => {
      tapSpot(work, x, y - 20, 26, c => {
        c.remove();
        Sfx.pop();
        if (mound) {
          text('トントン', x, y - 50, 'small');
          sl.innerHTML = CookArt.namero(f, 400, 300, 0.45 + k * 0.12, 5);
        } else sl.insertAdjacentHTML('beforeend', slice(x, y - 20));
        if (++k === spots.length) {
          Sfx.good();
          App.say(mound ? 'ねばりが でて、なめろうの できあがり!' : 'きれいに ならんだね! おしょうゆを つけて たべよう。', 'wow');
          App.after(1400, () => { nextStep(); plate(); });
        }
      });
    });
    App.setControls();
  };

  /* ── 5. もりつけて いただきます ── */
  const plate = () => {
    const burnt = st.burnt;
    const r = CookArt.rng(123);
    const round = '<ellipse cx="400" cy="322" rx="275" ry="88" fill="#e9eef3"/><ellipse cx="400" cy="316" rx="268" ry="82" fill="#fff" stroke="#9fc3e6" stroke-width="6"/>';
    let bg = round, food = '', garnish = '';
    if (d.plate === 'whole') {
      bg = '<rect x="140" y="250" width="520" height="130" rx="22" fill="#e3e8ee"/><rect x="146" y="244" width="508" height="124" rx="20" fill="#fff" stroke="#3f6fa0" stroke-width="5"/>';
      food = items(false, 400, 306, 1, burnt);
      garnish = d.glaze
        ? '<path d="M560 330 q20 -16 46 -6 q-18 14 -46 6z" fill="#4c9a3a"/><path d="M548 336 q22 -14 50 -2" stroke="#2c6a28" stroke-width="3" fill="none"/>'
        : hajikami(610, 340) + lemon(205, 340);
    } else if (d.plate === 'stew') {
      bg = '<ellipse cx="400" cy="322" rx="275" ry="88" fill="#2f5f8f"/><ellipse cx="400" cy="314" rx="250" ry="70" fill="#4f86bd"/>'
        + `<ellipse cx="400" cy="318" rx="225" ry="56" fill="${d.miso ? '#a8692e' : '#5e2e10'}"/><ellipse cx="370" cy="306" rx="120" ry="14" fill="#fff" opacity=".12"/>`;
      food = items(false, 400, 302, 0.9, burnt);
      garnish = name.includes('だいこん')
        ? [[230, 330], [575, 330]].map(([x, y]) => `<g class="bite"><ellipse cx="${x}" cy="${y + 8}" rx="50" ry="20" fill="#b5803e"/><ellipse cx="${x}" cy="${y}" rx="50" ry="20" fill="#d9a75a"/><ellipse cx="${x - 10}" cy="${y - 4}" rx="22" ry="7" fill="#f0cf8f" opacity=".7"/></g>`).join('')
        : ginger(560, 335, r) + (d.miso ? CookArt.negi(250, 335, r, 6, 25) : '');
    } else if (d.plate === 'fried') {
      if (dishId === 'tempura') {
        bg = '<rect x="150" y="245" width="500" height="140" rx="18" fill="#3c3c3c"/><path d="M220 255 L560 250 L590 370 L230 378 Z" fill="#fbf8ef" stroke="#e5dcc6" stroke-width="2"/>';
        food = items(false, 400, 312, 0.95, burnt);
        garnish = '<ellipse cx="610" cy="350" rx="22" ry="8" fill="#fff" stroke="#ddd"/>';
      } else if (d.veg) {
        bg = '<ellipse cx="400" cy="322" rx="275" ry="88" fill="#d6c7a8"/><ellipse cx="400" cy="315" rx="250" ry="72" fill="#f2b45e" opacity=".55"/>';
        food = items(false, 400, 305, 0.85, burnt);
        garnish = Array.from({ length: 14 }, () => { const x = 250 + r() * 300, y = 280 + r() * 60, c = ['#ff8a3d', '#6fbf4a', '#fff3e0'][Math.floor(r() * 3)]; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q20 -8 44 ${((r() - 0.5) * 10).toFixed(1)}" stroke="${c}" stroke-width="${c === '#fff3e0' ? 5 : 4}" fill="none" stroke-linecap="round" opacity=".95"/>`; }).join('');
      } else {
        garnish = cabbage(560, 290, r) + lemon(225, 345) + '<path d="M590 330 q-10 -30 10 -40 q20 10 6 40z" fill="#e84d3d"/>';
        food = items(false, 380, 312, 0.95, burnt);
      }
    } else if (d.plate === 'sashimi') {
      bg = '<ellipse cx="400" cy="322" rx="275" ry="88" fill="#1f2a36"/><ellipse cx="400" cy="315" rx="262" ry="80" fill="#2f3f52"/>';
      const k = Math.min(7, 5 + (n - 1) * 2);
      garnish = CookArt.tsuma(360, 285, r) + CookArt.shiso(255, 300, 0.9, -20) + CookArt.wasabi(600, 330) + '<ellipse cx="640" cy="370" rx="42" ry="13" fill="#fff"/><ellipse cx="640" cy="368" rx="34" ry="9" fill="#3a1606"/>';
      food = row(k, 40).map((dx, i) => `<g class="bite">${CookArt.slice(f, 400 + dx, 312 + i * 3, 1, -18)}</g>`).join('');
    } else if (d.plate === 'mound') {
      food = `<g class="bite">${CookArt.namero(f, 400, 305, 1 + (many - 1) * 0.15, 5)}</g>`;
    } else if (d.plate === 'bowl') {
      const clear = name.includes('うしお');
      bg = `<path d="M230 250 q170 190 340 0 z" fill="#9e2a22"/><path d="M250 262 q150 150 300 0" stroke="#c7473c" stroke-width="5" fill="none"/><ellipse cx="400" cy="250" rx="170" ry="42" fill="#7a1f19"/><ellipse cx="400" cy="254" rx="158" ry="34" fill="${clear ? '#efe3c6' : '#b77a3c'}"/>`
        + (clear ? '' : '<ellipse cx="370" cy="252" rx="70" ry="10" fill="#d9a25c" opacity=".6"/>');
      food = items(false, 400, 252, 0.75);
      garnish = CookArt.negi(400, 245, r, 9, 80) + (clear ? '<path d="M450 240 q12 -16 26 -6 q-10 10 -26 6z" fill="#4c9a3a"/>' : '');
    } else if (d.plate === 'rice') {
      bg = '<path d="M200 240 q200 190 400 0 z" fill="#4a3a2c"/><path d="M205 246 q195 160 390 0" stroke="#6b5440" stroke-width="5" fill="none"/><ellipse cx="400" cy="240" rx="200" ry="48" fill="#2e241c"/>';
      food = `<g class="bite">${CookArt.rice(400, 244, 184, 38, r, 0.3)}${CookArt.wholeFish(f, 400, 226, 250, { seed: 90, burnt })}</g>`;
      garnish = '<path d="M520 240 q14 -20 30 -8 q-12 12 -30 8z M535 246 q18 -10 28 4 q-16 6 -28 -4z" fill="#5aa04a"/>';
    }
    work.innerHTML = bg + garnish + food;
    confetti(App.stage, 30);
    Sfx.fanfare();
    App.say(`${name}、できあがり!${n > 1 ? `\n${n}ひきぶん、みんなで たべられるね。` : ''}\nさかなの いのちを いただくよ。てを あわせて「いただきます」!`, 'wow');
    App.setControls(App.btn('🙏 いただきます!', { cls: 'big pulse green', onClick: eat }));
  };

  const eat = () => {
    const bites = [...work.querySelectorAll('.bite')];
    const pieces = bites.length > 1;
    const total = pieces ? bites.length : 4;
    const bony = ['whole', 'stew', 'bowl', 'rice'].includes(d.plate);
    let k = 0;
    App.say(!bony
      ? 'たべものを タッチして たべよう! もぐもぐ。'
      : 'さかなを タッチして たべよう!\nさかなには ほねが あるから、よく みて ゆっくり たべようね。');
    App.setControls();
    const tap = h('<button class="eat-hit" aria-label="たべる"></button>');
    wrap.appendChild(tap);
    tap.addEventListener('click', () => {
      if (k >= total) return;
      k++;
      Sfx.pop();
      text(['もぐもぐ', 'おいしい!', 'ぱくっ', 'うまうま'][k % 4], 330 + Math.random() * 140, 220, 'big');
      if (pieces) bites[k - 1].setAttribute('opacity', '0');
      else bites[0].setAttribute('opacity', String(1 - k / total));
      if (k === 2 && bony) App.say('ほねが あったら、はしで よけて おさらの はしに おこうね。');
      if (k >= total) {
        tap.remove();
        finish();
      }
    });
  };

  const finish = () => {
    Save.data.cooked = Save.data.cooked || {};
    const first = !Save.data.cooked[name];
    Save.data.cooked[name] = (Save.data.cooked[name] || 0) + 1;
    Save.write();
    Sfx.good();
    nextStep();
    App.say(`ごちそうさまでした!${first ? ` はじめての ${name}、じょうずに できたね!` : ''}\nたべおわったら また てを あらおうね。じぶんで つった さかなは とくべつ おいしいね!`, 'wow');
    App.setControls(
      ...(Cooler.count() ? [App.btn(`🍳 ほかの さかなも りょうり（のこり ${Cooler.count()}ひき）`, { cls: 'big pulse', onClick: () => App.go('cook') })] : []),
      App.btn('🎣 つりに いく', { cls: Cooler.count() ? 'green' : 'big pulse green', onClick: () => (Loadout.ready() ? App.go('when') : App.go('shop')) }),
      App.btn('🏠', { cls: 'gray', onClick: () => App.go('title') }),
    );
  };

  wash();
}
