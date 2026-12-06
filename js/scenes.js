/* それぞれの ばめん */

const Scenes = {};

/* ───────── タイトル ───────── */
Scenes.title = {
  step: -1,
  enter() {
    App.say('こんにちは! ぼくは クマせんせい。\nいっしょに つりを してみよう!');
    App.stage.classList.add('stage-title');
    App.stage.innerHTML = `
      <div class="title-screen">
        <div class="title-sub">クマせんせいの</div>
        <h1 class="title-main">つり きょうしつ</h1>
        <div class="title-fish">
          ${['aji', 'tai', 'saba'].map((id, i) => `<div class="swim swim-${i}">${Art.fish(FISH_BY_ID[id])}</div>`).join('')}
        </div>
        <button class="ver-chip">ver ${VERSION}</button>
        <div class="coin-chip">🪙 ${Shop.coins()}</div>
      </div>`;
    App.stage.querySelector('.ver-chip').addEventListener('click', () => { Sfx.click(); App.go('version'); });
    const again = Loadout.ready()
      ? App.btn('🎣 おなじ どうぐで つる', { cls: 'green', onClick: () => App.go('when') })
      : null;
    App.setControls(
      App.btn('🏪 つりぐやさんへ', { cls: 'big pulse', onClick: () => App.go('shop') }),
      ...(again ? [again] : []),
      App.btn('📖 ずかん', { cls: 'blue', onClick: () => App.go('zukan') }),
      ...(Cooler.count() ? [App.btn(`🍳 りょうり（${Cooler.count()}）`, { cls: '', onClick: () => App.go('cook') })] : []),
      App.btn('🛒 おみせ', { cls: '', onClick: () => App.go('store') }),
      App.btn('ℹ️', { cls: 'gray', onClick: () => App.go('version') }),
    );
  },
};

/* ───────── おみせ（おこづかいで どうぐを かう） ───────── */
Scenes.store = {
  step: -1,
  clerk: true,
  enter() {
    let sel = null;
    const render = () => {
      const wrap = h(`
        <div class="store">
          <div class="store-head"><span>🛒 どうぐの おみせ</span><span class="coin-chip big">🪙 ${Shop.coins()}</span></div>
          <div class="store-grid">
            ${UPGRADES.map(u => `
              <button class="ucard ${Shop.has(u.id) ? 'owned' : ''} ${sel === u.id ? 'selected' : ''}" data-id="${u.id}">
                <span class="u-ico">${u.icon}</span>
                <span class="u-name">${u.name}</span>
                <span class="u-price">${Shop.has(u.id) ? '✔ もっている' : `🪙 ${u.price}`}</span>
              </button>`).join('')}
          </div>
        </div>`);
      wrap.querySelectorAll('.ucard').forEach(c => c.addEventListener('click', () => {
        const u = UPGRADES.find(x => x.id === c.dataset.id);
        sel = u.id;
        Sfx.pop();
        render();
        if (Shop.has(u.id)) { App.say(`${u.name}。もう もっているよ!\n${u.say}`); return; }
        App.say(`${u.name}。${u.say}\n${u.price}コインだよ。${Shop.coins() >= u.price ? 'かう?' : 'コインが たりないね。さかなを つって ためよう!'}`);
        App.setControls(
          App.btn('◀', { cls: 'gray', onClick: () => App.go('title') }),
          ...(Shop.coins() >= u.price ? [App.btn(`🪙 ${u.price}で かう`, {
            cls: 'big green pulse',
            onClick: () => {
              if (!Shop.buy(u)) return;
              Sfx.coin();
              App.say(`まいど ありがとう! ${u.name}を てに いれたよ。`, 'wow');
              render();
              App.setControls(App.btn('◀', { cls: 'gray', onClick: () => App.go('title') }));
            },
          })] : []),
        );
      }));
      App.stage.replaceChildren(wrap);
    };
    render();
    App.say(`いらっしゃい! さかなを つって ためた コインで、べんりな どうぐが かえるよ。\nいまは ${Shop.coins()}コイン もっているね。`);
    App.setControls(App.btn('◀', { cls: 'gray', onClick: () => App.go('title') }));
  },
};

/* ───────── いつ いく?（じかんを えらぶ。てんきは その ひ しだい） ───────── */
Scenes.when = {
  step: 0,
  enter() {
    App.say('いつ つりに いく?\nあさと ゆうがたは「まずめ」と いって、さかなが よく たべる じかんだよ。');
    const wrap = h(`<div class="methods"><div class="shop-head">🕐 いつ いく?</div><div class="methods-grid when-grid"></div></div>`);
    const grid = wrap.querySelector('.when-grid');
    Object.entries(TIMES).forEach(([id, t]) => {
      const card = h(`<button class="mcard when-${id}"><span class="w-ico">${t.icon}</span><span class="m-name">${t.name}</span><span class="m-fish">${id === 'morning' || id === 'evening' ? '⭐ よく つれる' : id === 'night' ? '💡 ケミホタルが あると いい' : 'つりやすい'}</span></button>`);
      card.addEventListener('click', () => {
        Trip.time = id;
        Trip.rollWeather();
        Sfx.pop();
        grid.querySelectorAll('.mcard').forEach(c => c.classList.toggle('selected', c === card));
        App.say(t.say + (id === 'night' && !Shop.has('kemi') ? '\nケミホタルは おみせで かえるよ。' : ''));
        App.after(2200, () => App.go('travel'));
      });
      grid.appendChild(card);
    });
    App.stage.appendChild(wrap);
    App.setControls(App.btn('◀', { cls: 'gray', onClick: () => App.go('title') }));
  },
};

/* ───────── バージョン じょうほう ───────── */
Scenes.version = {
  step: -1,
  enter() {
    const cur = HISTORY[0];
    App.say(`いまの バージョンは ${VERSION} だよ。\nこれまでに ふえた ことを みてみよう。`);
    App.stage.appendChild(h(`
      <div class="version">
        <div class="ver-head">
          <div class="ver-title">ℹ️ バージョン じょうほう</div>
          <div class="ver-now">ver <b>${VERSION}</b><span>${cur.date.replace(/-/g, '/')}</span></div>
        </div>
        <ul class="ver-list">
          ${HISTORY.map((v, i) => `
            <li class="${i === 0 ? 'now' : ''}">
              <span class="v-no">${v.ver}</span>
              <span class="v-date">${v.date.replace(/-/g, '/')}</span>
              <span class="v-text">${v.text}</span>
            </li>`).join('')}
        </ul>
      </div>`));
    App.setControls(App.btn('🏠 もどる', { cls: 'gray', onClick: () => App.go('title') }));
  },
};

/* ───────── 1. つりぐやさん（さお・しかけ・エサを えらぶ） ─────────
   opts.shelf: ひらく たな / opts.fix: レジから なおしに きた / opts.hint: おすすめの どうぐ */
Scenes.shop = {
  step: 0,
  clerk: true,
  enter(opts) {
    let idx = opts.shelf || 0;
    let firstVisit = !opts.fix;
    let token = 0; // えらびなおしたら まえの「つぎへ」を とりけす

    const render = () => {
      const sh = SHELVES[idx];
      const wrap = h(`
        <div class="shop">
          <div class="shop-tabs">
            ${SHELVES.map((s, i) => `<span class="tab ${i === idx ? 'now' : ''} ${Loadout.gear[s.id] && i !== idx ? 'done' : ''}">${i + 1}. ${s.title}</span>`).join('')}
          </div>
          <div class="shop-head">🏪 ${sh.title}</div>
          <div class="shelf shelf-few"></div>
        </div>`);
      const shelf = wrap.querySelector('.shelf');
      const cards = [];
      const my = ++token;
      const last = idx === SHELVES.length - 1;
      // えらんだら じどうで つぎの たな（さいごは レジ）へ
      const advance = () => {
        if (my !== token) return;
        if (opts.fix || last) App.go('check');
        else { idx++; render(); }
      };
      let timer = null;

      sh.items.forEach(it => {
        const card = h(`
          <button class="gcard ${Loadout.gear[sh.id] === it.id ? 'selected' : ''} ${opts.fix && opts.hint === it.id ? 'hint' : ''}">
            <span class="g-ico">${Art.icon(it)}</span>
            <span class="g-name">${it.name}</span>
            <span class="badge good">${Loadout.gear[sh.id] === it.id ? '✔' : ''}</span>
          </button>`);
        card.addEventListener('click', () => {
          Loadout.gear[sh.id] = it.id;
          cards.forEach(c => { c.classList.remove('selected'); c.querySelector('.badge').textContent = ''; });
          card.classList.add('selected');
          card.querySelector('.badge').textContent = '✔';
          Sfx.pop();
          App.say(it.say + (opts.fix || last ? '\nレジに もっていくね。' : ''));
          if (timer) clearTimeout(timer);
          timer = App.after(2200, advance);
        });
        cards.push(card);
        shelf.appendChild(card);
      });
      App.stage.replaceChildren(wrap);

      if (opts.fix) {
        App.say(`${sh.title}を えらびなおそう。\nおすすめは「${ITEM_BY_ID[opts.hint].name}」だよ。`);
      } else {
        App.say((firstVisit ? 'いらっしゃい! ここは つりぐやさん。\nさお・しかけ・エサの 3つを えらんで、レジに もってきてね。\n' : '') + `${idx + 1}つめは ${sh.title}。`);
      }
      firstVisit = false;

      const back = App.btn('◀', {
        cls: 'gray',
        onClick: () => {
          if (opts.fix) App.go('check');
          else if (idx === 0) App.go('title');
          else { idx--; render(); }
        },
      });
      // まえに えらんだ ものが ある たなは「このまま」で すすめる
      const keep = Loadout.gear[sh.id] && !opts.fix
        ? App.btn('このまま ▶', { cls: 'green', onClick: advance })
        : null;
      App.setControls(back, ...(keep ? [keep] : []));
    };

    render();
  },
};

/* ───────── 1-b. レジ（てんいんさんが くみあわせを チェック） ───────── */
Scenes.check = {
  step: 0,
  clerk: true,
  enter() {
    if (!Loadout.picked()) { App.go('shop'); return; }
    const { method: M, wrong } = Loadout.check();
    const ok = wrong.length === 0;

    const rows = SHELVES.map((s, i) => {
      const it = ITEM_BY_ID[Loadout.gear[s.id]];
      const w = wrong.find(x => x.shelf.id === s.id);
      return `
        <li class="${w ? 'ng' : 'ok'}" data-i="${i}">
          <span class="r-ico">${Art.icon(it)}</span>
          <span class="r-txt"><small>${s.title}</small>${it.name}${w ? `<em>→「${w.best.name}」に しよう</em>` : ''}</span>
          ${w ? '<button class="fix-btn">なおす</button>' : '<span class="r-mark">⭕</span>'}
        </li>`;
    }).join('');

    const wrap = h(`
      <div class="receipt">
        <div class="shop-head">🧾 レジ</div>
        <ul class="r-list">${rows}</ul>
        ${ok ? `<div class="r-ok">これは <b>${M.name}</b> の どうぐ!</div>` : ''}
      </div>`);
    wrap.querySelectorAll('.fix-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        Sfx.click();
        const i = +btn.closest('li').dataset.i;
        const w = wrong.find(x => x.shelf.id === SHELVES[i].id);
        App.go('shop', { shelf: i, fix: true, hint: w.best.id });
      });
    });
    App.stage.appendChild(wrap);

    if (ok) {
      Loadout.method = M.id;
      Loadout.save();
      Sfx.fanfare();
      confetti(App.stage);
      App.say(`ばっちり! これは「${M.name}」の どうぐだね。\n${M.desc}\nいってらっしゃい!`, 'wow');
      // じどうで うみへ しゅっぱつ
      App.setControls(App.btn('◀ えらびなおす', { cls: 'gray', onClick: () => App.go('shop') }));
      App.after(3800, () => App.go('when'));
    } else {
      Sfx.oops();
      const rig = ITEM_BY_ID[Loadout.gear.rig];
      const fixes = wrong.map(w => `${w.shelf.title}は「${w.best.name}」が ぴったりだよ。`).join('\n');
      const lead = Loadout.gear.rig === M.gear.rig
        ? `${rig.name}は「${M.name}」の しかけだね。`
        : `この くみあわせなら「${M.name}」が できるよ。`;
      App.say(`ちょっと まって! ${lead}\n${fixes}\n「なおす」を おしてね。`, 'think');
      // なおす ところが 1つなら、ボタンでも すぐ なおしに いける
      const first = wrong[0];
      App.setControls(App.btn(`🔧 ${first.shelf.title}を なおす`, {
        cls: 'big pulse',
        onClick: () => App.go('shop', { shelf: SHELVES.indexOf(first.shelf), fix: true, hint: first.best.id }),
      }));
    }
  },
};

/* ───────── うみへ いどう（まめちしき） ───────── */
Scenes.travel = {
  step: 1,
  enter() {
    const DUR = 10;
    const { type, item } = pickTip();
    let body;
    if (type === 'quiz') {
      body = `
        <div class="tip-q">${item.q}</div>
        <div class="tip-choices">
          ${shuffle([{ ...item.a, ok: true }, { ...item.b, ok: false }]).map(o =>
            `<button class="tip-choice" data-ok="${o.ok}"><span class="ico">${o.icon}</span><span>${o.label}</span><span class="mark"></span></button>`).join('')}
        </div>`;
    } else {
      body = `
        <div class="tip-body">
          <div class="tip-ico">${Art.icon(item)}</div>
          <div><div class="tip-name">${item.name}</div><div class="tip-text">${item.say}</div></div>
        </div>`;
    }
    const wrap = h(`
      <div class="travel">
        <div class="road">
          <div class="road-fill"></div>
          <span class="car">🚗</span>
          <span class="goal">🌊</span>
        </div>
        <div class="travel-lbl">うみへ いどうちゅう…</div>
        <div class="forecast">${TIMES[Trip.time].icon} ${TIMES[Trip.time].name} ・ きょうの てんき ${WEATHERS[Trip.weather].icon} ${WEATHERS[Trip.weather].name}</div>
        <div class="tip tip-${type}">
          <div class="tip-tag">${TIP_TAGS[type]}</div>
          ${body}
        </div>
      </div>`);
    App.stage.appendChild(wrap);
    const fill = wrap.querySelector('.road-fill');
    const car = wrap.querySelector('.car');
    const lbl = wrap.querySelector('.travel-lbl');

    let endAt = DUR;
    let answered = false;
    const reveal = picked => {
      answered = true;
      wrap.querySelectorAll('.tip-choice').forEach(b => {
        b.disabled = true;
        const ok = b.dataset.ok === 'true';
        if (ok) { b.classList.add('yes'); b.querySelector('.mark').textContent = '⭕'; }
        else if (b === picked) { b.classList.add('no'); b.querySelector('.mark').textContent = '❌'; }
      });
    };

    if (type === 'quiz') {
      App.say(`あんぜん クイズ!\n${item.q}`);
      wrap.querySelectorAll('.tip-choice').forEach(b => {
        b.addEventListener('click', () => {
          if (answered) return;
          const ok = b.dataset.ok === 'true';
          reveal(b);
          if (ok) { Sfx.good(); App.say('せいかい! ' + item.a.say, 'wow'); }
          else { Sfx.oops(); App.say(item.b.say, 'think'); }
          endAt = Math.max(endAt, t + 5); // せつめいを きく じかん
        });
      });
    } else {
      App.say(`${TIP_TAGS[type]}。${item.name}。\n${item.say}`);
    }

    let t = 0;
    App.loop(dt => {
      t += dt;
      if (type === 'quiz' && !answered && t > 6.5) {
        reveal(null);
        App.say(`こたえは「${item.a.label}」。\n${item.a.say}`);
        endAt = Math.max(endAt, t + 4.5);
      }
      const p = Math.min(1, t / endAt);
      fill.style.width = (p * 100) + '%';
      car.style.left = (p * 100) + '%';
      if (p > 0.85) lbl.textContent = 'もうすぐ つくよ!';
      if (t >= endAt) {
        App.go('prep');
        return false;
      }
    });
  },
};

/* ───────── ずかん ───────── */
Scenes.zukan = {
  step: -1,
  enter() {
    const kinds = Save.kinds();
    App.say(kinds === 0
      ? 'これは さかな ずかん。\nつった さかなが ここに のるよ。つりに いってみよう!'
      : `いままでに ${kinds}しゅるいの さかなを つったよ!\nさかなを タッチすると おはなし するよ。`);

    const junk = Save.data.junk || 0;
    const wrap = h(`<div class="zukan"><div class="zukan-head">📖 さかな ずかん <b>${kinds} / ${FISH.length}</b>${junk ? ` <span class="zjunk">🗑️ ごみ ひろい ${junk}こ</span>` : ''}</div><div class="zukan-grid"></div></div>`);
    const grid = wrap.querySelector('.zukan-grid');
    FISH.forEach(f => {
      const n = Save.data.caught[f.id] || 0;
      const best = (Save.data.best || {})[f.id] || 0;
      const where = METHODS.filter(m => m.fish.includes(f.id)).map(m => m.name).join('・');
      const when = f.times ? f.times.map(t => TIMES[t].name).join('・') + 'に ' : '';
      const card = h(`
        <button class="zcard ${n ? '' : 'unknown'}">
          <span class="zrare r${f.rarity}">${stars(f.rarity)}</span>
          ${f.danger ? '<span class="zdanger" title="さわっちゃ ダメ">⚠️</span>' : ''}
          ${Art.fish(f, { silhouette: !n })}
          <span class="zname">${n ? f.name : '？？？'}</span>
          <span class="zcount">${n ? `${n}ひき${best ? ` ・ さいだい ${best}センチ` : ''}` : where}</span>
        </button>`);
      card.addEventListener('click', () => {
        if (n) { Sfx.pop(); App.say(`${f.name}。レアどは ${'★'.repeat(f.rarity)}。${best ? `いちばん おおきいのは ${best}センチ。` : ''}\n${f.fact}${f.danger ? `\n⚠️ さわっちゃ ダメ! ${f.danger.say}` : ''}`, f.danger ? 'think' : 'happy'); }
        else {
          Sfx.click();
          App.say(`まだ つれていない さかなだよ。レアどは ${'★'.repeat(f.rarity)}（${RARITY[f.rarity].label}）。\n${when}${where}で つれるかも!${f.danger ? '\n⚠️ さわっちゃ ダメな さかなだよ。つれたら おとなを よぼうね。' : ''}`, 'think');
        }
      });
      grid.appendChild(card);
    });
    App.stage.appendChild(wrap);

    App.setControls(
      App.btn('🎣 つりに いく', {
        cls: 'big green',
        onClick: () => (Loadout.ready() ? App.go('when') : App.go('shop')),
      }),
      App.btn('🏠 もどる', { cls: 'gray', onClick: () => App.go('title') }),
    );
  },
};
