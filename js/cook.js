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
    const food = how === 'ageru'
      ? `<g id="food">${[[330, 250], [400, 240], [470, 250]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="48" ry="24" fill="#f6e7c8" stroke="#e8cf9a" stroke-width="3"/>`).join('')}</g>`
      : `<g id="food">${fishOn(400, how === 'yaku' ? 285 : 250, 330)}</g>`;
    work.innerHTML = pan + food + fire + '<g id="steam"></g>';
    const foodG = work.querySelector('#food'), steam = work.querySelector('#steam');
    App.say(`${d.tip}\nひを つかう ときは、かならず おとなと いっしょにね。\nゲージが きいろの ところに きたら「${sides === 2 ? 'ひっくりかえす' : 'できた'}」を おそう!`);
    gauge.hidden = false;
    gLbl.textContent = how === 'yaku' ? 'やけぐあい' : how === 'niru' ? 'にえぐあい' : 'あげぐあい';
    let side = 0, p = 0, running = true;
    const look = () => {
      const k = Math.min(1.3, p / 75);
      const filt = how === 'ageru'
        ? `sepia(${Math.min(1, k)}) saturate(${1 + k * 2}) brightness(${1.05 - Math.max(0, k - 1) * 1.4})`
        : `sepia(${Math.min(1, k * 0.9)}) brightness(${1 - k * 0.25 - Math.max(0, k - 1) * 1.2})`;
      foodG.style.filter = filt;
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
  const slice = (x, y) => `<g transform="translate(${x} ${y}) rotate(-25)"><rect x="-22" y="-34" width="44" height="68" rx="12" fill="${fl}" stroke="${f.body}" stroke-width="6"/></g>`;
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
          sl.innerHTML = `<ellipse cx="400" cy="300" rx="${40 + k * 18}" ry="${16 + k * 6}" fill="#d9a07a"/><ellipse cx="400" cy="296" rx="${30 + k * 14}" ry="${10 + k * 4}" fill="${fl}" opacity=".7"/>`;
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
    const many = Math.min(3, n); // さかなが おおいと おさらの うえも ふえる
    const plateBg = '<ellipse cx="400" cy="320" rx="270" ry="85" fill="#fff" stroke="#9fc3e6" stroke-width="8"/>';
    const fishes = (w, tint) => Array.from({ length: many }, (_, i) => fishOn(400 + (i - (many - 1) / 2) * 70, 300 - (i - (many - 1) / 2) * 12, w - (many - 1) * 40, tint)).join('');
    let food = '', bg = plateBg, garnish = '';
    if (d.plate === 'whole') {
      const tint = burnt ? 'filter:sepia(1) brightness(.55)' : d.glaze ? 'filter:sepia(1) saturate(2.2) brightness(.62)' : 'filter:sepia(.8) brightness(.85)';
      food = `<g class="bite">${fishes(340, tint)}${d.glaze ? '<path d="M290 300 q110 -30 220 0" stroke="#5a2a0a" stroke-width="10" fill="none" opacity=".5"/>' : '<path d="M300 280 l20 40 M350 275 l20 40 M400 275 l20 40 M450 278 l20 40" stroke="#5a3a1a" stroke-width="7" opacity=".5"/>'}</g>`;
      garnish = d.glaze ? '<text x="600" y="345" font-size="50" text-anchor="middle">🥬</text>' : '<text x="600" y="345" font-size="50" text-anchor="middle">🍋</text>';
    } else if (d.plate === 'stew') {
      bg = `<ellipse cx="400" cy="320" rx="270" ry="85" fill="#3f6fa0"/><ellipse cx="400" cy="314" rx="240" ry="66" fill="${d.miso ? '#b5783a' : '#6b3a1a'}"/>`;
      food = `<g class="bite">${fishes(320, d.miso ? 'filter:sepia(1) brightness(.8)' : 'filter:sepia(1) brightness(.55)')}</g>`;
      garnish = name.includes('だいこん') ? '<ellipse cx="560" cy="340" rx="48" ry="22" fill="#e8c890"/><ellipse cx="250" cy="335" rx="44" ry="20" fill="#e8c890"/>' : '<text x="600" y="350" font-size="44" text-anchor="middle">🫚</text>';
    } else if (d.plate === 'fried') {
      const col = burnt ? ['#6e4018', '#40240c'] : dishId === 'tempura' ? ['#f2d98c', '#d9b25a'] : dishId === 'karaage' ? ['#c9822e', '#8f561a'] : ['#e5a540', '#b87a22'];
      const pos = [[320, 300], [400, 290], [480, 300], [360, 330], [440, 330], [280, 330], [520, 330], [400, 345]].slice(0, Math.min(8, 3 + n * 2));
      food = pos.map(([x, y]) => `<g class="bite"><ellipse cx="${x}" cy="${y}" rx="46" ry="24" fill="${col[0]}" stroke="${col[1]}" stroke-width="4"/>${d.crumb ? [-20, -5, 10, 22].map(dx => `<circle cx="${x + dx}" cy="${y - 6 + (dx % 3) * 3}" r="3" fill="${col[1]}"/>`).join('') : ''}</g>`).join('');
      garnish = d.veg ? '<path d="M240 300 h120 M250 315 h110 M440 285 h120" stroke="#ff8a3d" stroke-width="7"/><path d="M260 330 h100 M450 300 h100" stroke="#6fbf4a" stroke-width="6"/>'
        : dishId === 'tempura' ? '<text x="600" y="330" font-size="50" text-anchor="middle">🧂</text>' : '<text x="600" y="320" font-size="58" text-anchor="middle">🥬</text><text x="225" y="335" font-size="44" text-anchor="middle">🍋</text>';
    } else if (d.plate === 'sashimi') {
      const xs = [300, 345, 390, 435, 480, 525, 570].slice(0, Math.min(7, 5 + (n - 1) * 2));
      food = xs.map((x, i) => `<g class="bite">${slice(x, 285 + i * 9)}</g>`).join('');
      garnish = '<text x="235" y="330" font-size="60" text-anchor="middle">🌿</text><ellipse cx="620" cy="360" rx="36" ry="12" fill="#5a2e14"/>';
    } else if (d.plate === 'mound') {
      food = `<g class="bite"><ellipse cx="400" cy="305" rx="${110 + many * 20}" ry="${36 + many * 6}" fill="#d9a07a"/><ellipse cx="400" cy="298" rx="${85 + many * 15}" ry="${24 + many * 4}" fill="${fl}" opacity=".7"/>${[-50, -20, 15, 45, 70].map((dx, i) => `<circle cx="${400 + dx}" cy="${292 + (i % 2) * 10}" r="5" fill="#6fbf4a"/>`).join('')}</g>`;
      garnish = '<text x="250" y="330" font-size="60" text-anchor="middle">🌿</text>';
    } else if (d.plate === 'bowl') {
      bg = '<path d="M240 250 q160 170 320 0 z" fill="#b8322a"/><ellipse cx="400" cy="250" rx="160" ry="40" fill="#8a2a22"/><ellipse cx="400" cy="254" rx="148" ry="32" fill="#c9924a"/>';
      const balls = name.includes('つみれ');
      food = `<g class="bite">${balls ? [[350, 250], [400, 258], [450, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#9b8a7a"/>`).join('') : '<path d="M330 252 q30 -18 60 0 q-30 14 -60 0 M410 258 q30 -18 60 0 q-30 14 -60 0" fill="#f1e6da" stroke="#d8c6b0" stroke-width="2"/>'}${[-60, -30, 0, 30, 60].map(dx => `<circle cx="${400 + dx}" cy="${246 + (dx % 20 === 0 ? 6 : -2)}" r="5" fill="#6fbf4a"/>`).join('')}</g>`;
      garnish = '<text x="620" y="320" font-size="50" text-anchor="middle">🥢</text>';
    } else if (d.plate === 'rice') {
      bg = '<path d="M210 240 q190 180 380 0 z" fill="#5a4636"/><ellipse cx="400" cy="240" rx="190" ry="46" fill="#3e2f24"/><ellipse cx="400" cy="244" rx="176" ry="38" fill="#fffaf0"/>';
      food = `<g class="bite">${fishOn(400, 225, 260, 'filter:sepia(.8) brightness(.9)')}${[-120, -80, 90, 130].map(dx => `<ellipse cx="${400 + dx}" cy="${250 + (dx > 0 ? -4 : 4)}" rx="8" ry="4" fill="#f0e2c0"/>`).join('')}</g>`;
      garnish = '<text x="640" y="330" font-size="50" text-anchor="middle">🍚</text>';
    }
    work.innerHTML = bg + food + garnish;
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
