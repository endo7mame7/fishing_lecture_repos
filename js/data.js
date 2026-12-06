/* ゲームの ないよう（ここを かえると セリフ・どうぐ・さかなを かえられます） */

// すすみぐあい バー
const STEPS = [
  { icon: '🏪', label: 'つりぐや' },
  { icon: '🪝', label: 'じゅんび' },
  { icon: '🎣', label: 'なげる' },
  { icon: '👀', label: 'まつ' },
  { icon: '🔄', label: 'まく' },
];

/* ───────── つりかた ─────────
   cast:      throw = とおくへ なげる / drop = あしもとに おとす
   indicator: bobber = ウキで アタリを みる / rodtip = さおさきで アタリを みる
   gear:      それぞれの たなで いちばん ぴったりな どうぐ
*/
const METHODS = [
  {
    id: 'choinage', name: 'ちょいなげ', art: 'tenbin',
    desc: 'おもりの ついた しかけを かるく なげて、すなの そこに いる さかなを ねらうよ。',
    cast: 'throw', indicator: 'rodtip',
    fish: ['kisu', 'haze', 'megochi', 'karei', 'ishimochi', 'kawahagi', 'hirame', 'tai', 'gonzui', 'kusafugu'],
    gear: { rod: 'choinage_rod', rig: 'tenbin', bait: 'aoisome' },
  },
  {
    id: 'sabiki', name: 'サビキづり', art: 'sabiki',
    desc: 'ちいさな はりが たくさん ついた しかけを あしもとに おとして、むれで およぐ さかなを いっぺんに つるよ。',
    cast: 'drop', indicator: 'rodtip',
    fish: ['aji', 'iwashi', 'sappa', 'saba', 'sodagatsuo', 'gonzui', 'aigo', 'kusafugu'],
    gear: { rod: 'iso_rod', rig: 'sabiki', bait: 'amiebi' },
  },
  {
    id: 'uki', name: 'ウキづり', art: 'uki_shikake',
    desc: 'ウキを うかべて まつよ。ウキが ぐーっと しずんだら さかなの あいず!',
    cast: 'throw', indicator: 'bobber',
    fish: ['umitanago', 'mebaru', 'aji', 'mejina', 'kurodai', 'tai', 'ishidai', 'aigo', 'haokoze', 'kusafugu'],
    gear: { rod: 'iso_rod', rig: 'uki_shikake', bait: 'okiami' },
  },
  {
    id: 'lure', name: 'ルアーづり', art: 'jig',
    desc: 'えさの かわりに さかなの かたちの ルアーを なげて、まきながら さかなを さそうよ。',
    cast: 'throw', indicator: 'rodtip',
    fish: ['kamasu', 'saba', 'tachiuo', 'suzuki', 'inada', 'buri'],
    gear: { rod: 'lure_rod', rig: 'leader', bait: 'jig' },
  },
  {
    id: 'saguri', name: 'さぐりづり', art: 'burakuri',
    desc: 'あしもとの いわや ブロックの すきまに しかけを そっと おとして、かくれている さかなを ねらうよ。',
    cast: 'drop', indicator: 'rodtip',
    fish: ['kasago', 'murasoi', 'mebaru', 'ainame', 'ishidai', 'haokoze', 'gonzui'],
    gear: { rod: 'ana_rod', rig: 'burakuri', bait: 'aoisome' },
  },
];
const METHOD_BY_ID = Object.fromEntries(METHODS.map(m => [m.id, m]));

/* ───────── つりぐやさんの たな ─────────
   さお・しかけ・エサの 3つを えらぶ。くみあわせは レジで てんいんさんが チェックする
   art が あれば え（SVG）、なければ icon（えもじ）を つかう
*/
const SHELVES = [
  {
    id: 'rod', title: 'ロッド・リール', type: 'one',
    say: 'まずは さお。リールが ついた さおを 1ぽん えらんでね。',
    items: [
      { id: 'choinage_rod', art: 'choinage_rod', name: 'ちょいなげロッド', say: 'ちょいなげロッド。ふつうの ながさで、おもりを かるく なげるのに ちょうど いい さおだよ。' },
      { id: 'iso_rod', art: 'iso_rod', name: 'いそざお', say: 'いそざお。ながくて やわらかい さお。ウキづりや サビキづりに つかうよ。' },
      { id: 'lure_rod', art: 'lure_rod', name: 'ルアーロッド', say: 'ルアーロッド。かるくて シャキッとした さお。ルアーを とおくへ なげられるよ。' },
      { id: 'ana_rod', art: 'ana_rod', name: 'あなづりロッド', say: 'あなづりロッド。みじかい さお。あしもとの すきまに しかけを おとしやすいよ。' },
    ],
  },
  {
    id: 'rig', title: 'しかけ', type: 'one',
    say: 'つぎは しかけ。いとの さきに つける ものだよ。',
    items: [
      { id: 'tenbin', art: 'tenbin', name: 'てんびん しかけ', say: 'てんびん しかけ。おもりで とおくへ とばして、すなの うえで えさを まつよ。ちょいなげ よう。' },
      { id: 'sabiki', art: 'sabiki', name: 'サビキ しかけ', say: 'サビキ しかけ。ちいさな はりが たくさん。むれの さかなが いっぺんに かかるよ。' },
      { id: 'uki_shikake', art: 'uki_shikake', name: 'ウキ しかけ', say: 'ウキ しかけ。ウキで えさを みずの なかに ぷかぷか させて まつよ。' },
      { id: 'leader', art: 'leader', name: 'リーダーと スナップ', say: 'リーダーと スナップ。ルアーを つけかえる ための いとと かなぐだよ。' },
      { id: 'burakuri', art: 'burakuri', name: 'ブラクリ', say: 'ブラクリ。おもりと はりが いっしょに なっていて、いわの すきまに すとんと おとせるよ。' },
    ],
  },
  {
    id: 'bait', title: 'エサ・ルアー', type: 'one',
    say: 'さいごに エサか ルアーを えらぼう。さかなの ごはんだね。',
    items: [
      { id: 'aoisome', art: 'aoisome', name: 'アオイソメ', say: 'アオイソメ。にょろにょろの うみの むし。すなや いわの さかなが だいすきだよ。' },
      { id: 'amiebi', art: 'amiebi', name: 'アミエビ', say: 'アミエビ。ちいさな えびの かたまり。まくと さかなが あつまってくるよ。サビキづり よう。' },
      { id: 'okiami', art: 'okiami', name: 'オキアミ', say: 'オキアミ。ピンクいろの えび。ウキづりの ていばん エサだよ。' },
      { id: 'jig', art: 'jig', name: 'メタルジグ', say: 'メタルジグ。きらきら ひかる きんぞくの ルアー。さかなが ちいさな さかなと まちがえて たべにくるよ。' },
    ],
  },
];
const ITEM_BY_ID = Object.fromEntries(SHELVES.flatMap(s => s.items.map(i => [i.id, i])));

/* ───────── うみへ いく とちゅうの まめちしき（ランダムで 1つ） ───────── */
const TIPS = {
  quiz: [
    { q: 'つりには だれと いく?',
      a: { icon: '👪', label: 'おとなと いっしょ', say: 'つりは かならず おとなの ひとと いっしょに いこうね。' },
      b: { icon: '🧒', label: 'こどもだけ', say: 'こどもだけは あぶないよ。みずの ちかくには おとなと いっしょに いこうね。' } },
    { q: 'みずの ちかくでは どうする?',
      a: { icon: '🚶', label: 'ゆっくり あるく', say: 'みずの ちかくは すべりやすいから、ゆっくり あるこうね。' },
      b: { icon: '🏃', label: 'はしる', say: 'はしると すべって、みずに おちちゃうかも。ゆっくり あるこうね。' } },
    { q: 'みずの ちかくで きるものは?',
      a: { icon: '🦺', label: 'ライフジャケット', say: 'ライフジャケットを きていれば、みずに おちても からだが うくよ。' },
      b: { icon: '👕', label: 'Tシャツだけ', say: 'Tシャツだけだと、みずに おちたとき あぶないよ。ライフジャケットを きようね。' } },
    { q: 'とがった「はり」は どうする?',
      a: { icon: '🙋', label: 'おとなに たのむ', say: 'はりは とがっていて あぶないから、おとなの ひとに たのもうね。' },
      b: { icon: '✊', label: 'ぎゅっと にぎる', say: 'いたたた! はりは とがっているよ。にぎっちゃ だめだよ。' } },
    { q: 'さおを なげる まえに どうする?',
      a: { icon: '👀', label: 'うしろを みる', say: 'うしろに ひとが いないか、かならず みてから なげようね。' },
      b: { icon: '💨', label: 'すぐ なげる', say: 'うしろに ひとが いたら、はりが ささっちゃうかも。まず うしろを みようね。' } },
    { q: 'かみなりが なったら どうする?',
      a: { icon: '🏠', label: 'すぐ かえる', say: 'つりざおに かみなりが おちると たいへん! すぐに やめて かえろうね。' },
      b: { icon: '🎣', label: 'つりを つづける', say: 'ながい つりざおには かみなりが おちやすいよ。すぐに やめて かえろうね。' } },
    { q: 'とげに どくが ある さかなが つれたら?',
      a: { icon: '🙋', label: 'さわらずに おとなを よぶ', say: 'ゴンズイや ハオコゼの とげには どくが あるよ。さわらずに おとなを よぼうね。' },
      b: { icon: '✋', label: 'てで つかむ', say: 'いたたた! どくの とげが ささると とても いたいよ。さわらずに おとなを よぼうね。' } },
  ],
  need: [
    { icon: '🦺', name: 'ライフジャケット', say: 'みずに おちても からだが うくよ。つりでは かならず きようね。' },
    { icon: '🧢', name: 'ぼうし', say: 'おひさまから あたまを まもるよ。なげた しかけが あたっても あんしん。' },
    { icon: '🥤', name: 'のみもの', say: 'うみは あつくて のどが かわくよ。こまめに みずを のもうね。' },
    { icon: '👟', name: 'すべらない くつ', say: 'みずの ちかくは ぬれて すべりやすい。サンダルより くつが あんしんだよ。' },
  ],
  handy: [
    { art: 'cooler', name: 'クーラーボックス', say: 'つった さかなを つめたい まま もってかえれるよ。' },
    { icon: '🧊', name: 'こおり', say: 'クーラーボックスに いれて、さかなを ひやすよ。' },
    { art: 'grip', name: 'フィッシュグリップ', say: 'とげの ある さかなも、てを けがせずに つかめるよ。' },
    { icon: '✂️', name: 'ハサミ', say: 'からまった いとを きるときに つかうよ。' },
    { art: 'plier', name: 'プライヤー', say: 'さかなの くちから はりを はずすときに つかうよ。' },
    { icon: '🪣', name: 'みずくみバケツ', say: 'うみの みずを くんで、てを ぬらしたり さかなを いれたりするよ。' },
    { art: 'towel', name: 'タオル', say: 'ぬれた てや どうぐを ふくよ。' },
    { icon: '🕶️', name: 'へんこう サングラス', say: 'みずの ぎらぎらが きえて、みずの なかが よく みえるよ。とんでくる はりから めも まもってくれる。' },
  ],
  trivia: [
    { icon: '🌅', name: 'あさと ゆうがたは よく つれる', say: 'さかなは あさや ゆうがたに ごはんを たべに くるよ。この じかんを「まずめ」って いうんだ。' },
    { icon: '🌊', name: 'しおの みちひき', say: 'うみの みずは 1にちに 2かい ふえたり へったり するよ。みずが うごく ときは さかなも げんき!' },
    { icon: '🗑️', name: 'ごみは もちかえろう', say: 'いとや はりを すてると、とりや さかなが けがを しちゃう。ごみは ぜんぶ もってかえろうね。' },
    { icon: '🐟', name: 'さかなの いき', say: 'さかなは「えら」で、みずの なかの さんそを すって いきを しているよ。' },
    { icon: '🤫', name: 'しずかに つろう', say: 'さかなは おとや かげに びんかん。どたどた あるくと にげちゃうよ。' },
    { icon: '📏', name: 'ちいさい さかなは にがそう', say: 'ちいさい さかなは うみに かえすと、おおきく なって また あえるよ。' },
  ],
};
const TIP_TAGS = { quiz: 'あんぜん クイズ', handy: 'あると べんりな もの', trivia: 'つり まめちしき' };

let lastTip = null;
function pickTip() {
  const types = Object.keys(TIPS);
  for (let i = 0; i < 10; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const list = TIPS[type];
    const item = list[Math.floor(Math.random() * list.length)];
    if (item !== lastTip) { lastTip = item; return { type, item }; }
  }
  return { type: 'trivia', item: TIPS.trivia[0] };
}

/* ───────── さかな ─────────
   rarity: レアど ★1〜★5（おおきいほど でにくい）
   times:  この じかんだけ でる（なければ いつでも） / boost: この じかんや てんきだと でやすい
   spiky:  とげや はが あって さわるとき ちゅうい
   danger: さわっちゃ ダメな さかな（どくの とげ・どく・するどい は）。つれると「どうする?」を えらぶ
           kind: 'spine' どくの とげ / 'teeth' するどい はと どく
   じかん: morning あさ / day ひる / evening ゆうがた / night よる
   てんき: sunny はれ / cloudy くもり / rain あめ / wind かぜ
*/
const RARITY = {
  1: { label: 'ふつう', weight: 40, coin: 10 },
  2: { label: 'すこし めずらしい', weight: 18, coin: 25 },
  3: { label: 'めずらしい', weight: 7, coin: 60 },
  4: { label: 'とても めずらしい', weight: 2.5, coin: 150 },
  5: { label: 'でんせつ', weight: 0.8, coin: 400 },
};
const stars = r => '★'.repeat(r) + '☆'.repeat(5 - r);

const FISH = [
  // ちょいなげ
  { id: 'haze', name: 'ハゼ', body: '#b89a6a', belly: '#efe2c4', fin: '#9c7f52', pattern: 'spots', patColor: '#7a5f3a', len: 0.85, h: 0.8, rarity: 1, size: [8, 15],
    fact: 'すなの うえで じっとしている ちいさな さかな。まんまるの めが かわいいね。' },
  { id: 'kisu', name: 'キス', body: '#e7cdb8', belly: '#fbf3ec', fin: '#d9b79c', pattern: 'none', patColor: '', len: 1.15, h: 0.6, rarity: 1, size: [12, 25], boost: ['day', 'sunny'],
    fact: 'すなはまに いる、すきとおった きれいな さかな。はれた ひが すき。' },
  { id: 'megochi', name: 'メゴチ', body: '#9a8466', belly: '#efe6d2', fin: '#7d6a4e', pattern: 'spots', patColor: '#5e4f3a', len: 1.0, h: 0.55, rarity: 1, size: [12, 22],
    fact: 'すなに すんでいる ひらべったい さかな。からだが ぬるぬる しているよ。' },
  { id: 'karei', name: 'カレイ', body: '#8a6d4a', belly: '#f2ead8', fin: '#76593a', pattern: 'spots', patColor: '#5e4630', len: 0.95, h: 1.25, rarity: 2, size: [15, 35],
    fact: 'からだが ひらべったくて、すなに かくれるのが じょうず。めが かたほうに よっているよ。' },
  { id: 'ishimochi', name: 'イシモチ', body: '#b7bcc4', belly: '#f1f2f4', fin: '#9da3ab', pattern: 'none', patColor: '', len: 1.05, h: 0.8, rarity: 2, size: [15, 30], boost: ['evening', 'night', 'cloudy'],
    fact: 'つれると「グーグー」と なく さかな。あたまの なかに いしの ような ほねが あるよ。' },
  { id: 'kawahagi', name: 'カワハギ', body: '#a99a7e', belly: '#e9e1cf', fin: '#8f7f62', pattern: 'blotch', patColor: '#7a6a50', len: 0.85, h: 1.15, rarity: 3, size: [12, 25], spiky: true,
    fact: 'かわを はいで たべるから カワハギ。エサだけ とるのが とても じょうずな「エサとり めいじん」。' },
  { id: 'hirame', name: 'ヒラメ', body: '#7a6448', belly: '#f4ecdc', fin: '#66523a', pattern: 'spots', patColor: '#4e3d2a', len: 1.2, h: 1.1, rarity: 4, size: [30, 70], boost: ['morning'],
    fact: 'カレイの なかま。「ひだり ヒラメに みぎ カレイ」って、めの むきで みわけるよ。' },
  // サビキ
  { id: 'aji', name: 'アジ', body: '#7f9fb8', belly: '#e9f0f5', fin: '#c9b95a', pattern: 'line', patColor: '#e6c84a', len: 1.0, h: 0.8, rarity: 1, size: [12, 30], boost: ['evening', 'morning'],
    fact: 'みんなで むれを つくって およぐよ。ぎんいろに ぴかぴか ひかるね。' },
  { id: 'iwashi', name: 'イワシ', body: '#5a7fa8', belly: '#eef3f8', fin: '#7d97b3', pattern: 'dots', patColor: '#1f2a38', len: 0.95, h: 0.6, rarity: 1, size: [10, 20],
    fact: 'おおきな むれで およぐ ちいさな さかな。よこに くろい てんてんが ならんでいるよ。' },
  { id: 'sappa', name: 'サッパ', body: '#9fb4c6', belly: '#f4f7fa', fin: '#b9c7d3', pattern: 'none', patColor: '', len: 0.85, h: 0.75, rarity: 1, size: [10, 18],
    fact: 'イワシの なかまの ひらべったい ぎんいろの さかな。こぼねが おおいよ。' },
  { id: 'saba', name: 'サバ', body: '#3f8a8c', belly: '#eef4f2', fin: '#2f6d70', pattern: 'stripes', patColor: '#1e4f55', len: 1.1, h: 0.75, rarity: 2, size: [20, 40],
    fact: 'せなかの しましま もようが めじるし。とっても はやく およぐよ。' },
  { id: 'sodagatsuo', name: 'ソウダガツオ', body: '#2f5f8a', belly: '#e8eef4', fin: '#294f72', pattern: 'stripes', patColor: '#173651', len: 1.15, h: 0.85, rarity: 3, size: [25, 40], times: ['morning', 'day'], boost: ['morning'],
    fact: 'カツオの なかま。すごい はやさで むれで やってくる。あさに よく くるよ。' },
  // ウキづり
  { id: 'umitanago', name: 'ウミタナゴ', body: '#b9a7a2', belly: '#f2e9e6', fin: '#a08c86', pattern: 'none', patColor: '', len: 0.9, h: 1.0, rarity: 1, size: [12, 22],
    fact: 'おなかの なかで あかちゃんを そだてて うむ、めずらしい さかなだよ。' },
  { id: 'mebaru', name: 'メバル', body: '#5a4a52', belly: '#cdb8b0', fin: '#4a3a42', pattern: 'none', patColor: '', len: 0.9, h: 0.95, rarity: 2, size: [12, 25], eyeBig: true, boost: ['evening', 'night'],
    fact: 'めが とっても おおきいから「メバル」って いうんだよ。よるに よく たべにくる。' },
  { id: 'mejina', name: 'メジナ', body: '#34465c', belly: '#8a99a8', fin: '#28384a', pattern: 'none', patColor: '', len: 1.05, h: 1.0, rarity: 3, size: [20, 45], boost: ['rain', 'cloudy'],
    fact: 'いその つりで にんきの さかな。ひきが とっても つよいよ。くもりや あめの ひが すき。' },
  { id: 'kurodai', name: 'クロダイ', body: '#4d5560', belly: '#b9bec5', fin: '#3a4049', pattern: 'none', patColor: '', len: 1.05, h: 1.1, rarity: 4, size: [25, 50], spiky: true, boost: ['rain', 'evening'],
    fact: 'かしこくて なかなか つれない さかな。にごった あめの ひは チャンス!' },
  { id: 'tai', name: 'マダイ', body: '#ec6f84', belly: '#fbd6dc', fin: '#d95870', pattern: 'spots', patColor: '#7fd3ff', len: 1.0, h: 1.05, rarity: 4, size: [20, 50], boost: ['morning'],
    fact: '「めでたい」の タイ! おいわいの ひに たべる さかなだよ。すごい!' },
  { id: 'ishidai', name: 'イシダイ', body: '#d9d6cc', belly: '#f4f2ec', fin: '#3a3a3a', pattern: 'bands', patColor: '#2b2b2b', len: 1.05, h: 1.1, rarity: 5, size: [25, 55], spiky: true,
    fact: 'くろい しましまの「いその おうさま」。つるのが とても むずかしい、でんせつの さかなだよ!' },
  // ルアー
  { id: 'kamasu', name: 'カマス', body: '#9a9a7a', belly: '#f0efe6', fin: '#c9b65a', pattern: 'none', patColor: '', len: 1.35, h: 0.45, rarity: 1, size: [20, 40], spiky: true, boost: ['morning', 'evening'],
    fact: 'ほそながくて、くちに するどい はが あるよ。さわるときは きをつけてね。' },
  { id: 'tachiuo', name: 'タチウオ', body: '#d8dee6', belly: '#f4f7fa', fin: '#b9c3ce', pattern: 'none', patColor: '', len: 1.4, h: 0.38, rarity: 3, size: [60, 110], spiky: true, times: ['evening', 'night'],
    fact: 'かたなみたいに ぎんいろで ほそながい。たって およぐんだ。ゆうがたと よるだけ くるよ。' },
  { id: 'suzuki', name: 'スズキ', body: '#8fa2b0', belly: '#eef2f5', fin: '#6f8494', pattern: 'none', patColor: '', len: 1.3, h: 0.75, rarity: 3, size: [30, 70], spiky: true, boost: ['evening', 'night', 'rain'],
    fact: 'おおきく なると なまえが かわる「しゅっせうお」。こどもの ころは セイゴって いうよ。' },
  { id: 'inada', name: 'イナダ', body: '#4f7fa8', belly: '#eef3f8', fin: '#d7c24a', pattern: 'line', patColor: '#e6c84a', len: 1.25, h: 0.7, rarity: 4, size: [35, 60], times: ['morning', 'evening'], boost: ['morning'],
    fact: 'ブリの こども。おおきく なるに つれて なまえが かわる しゅっせうおだよ。' },
  { id: 'buri', name: 'ブリ', body: '#3e6f97', belly: '#eef3f8', fin: '#d7c24a', pattern: 'line', patColor: '#e6c84a', len: 1.35, h: 0.8, rarity: 5, size: [60, 90], times: ['morning'],
    fact: 'イナダが おおきく なった すがた。ちからもちの でんせつの おおもの! あさに だけ くるよ。' },
  // さぐりづり
  { id: 'kasago', name: 'カサゴ', body: '#d0573f', belly: '#f3c9a8', fin: '#b8432f', pattern: 'blotch', patColor: '#9c3322', len: 0.9, h: 1.0, rarity: 1, size: [10, 25], spines: true, spiky: true,
    fact: 'いわの すきまに かくれているよ。とげとげが あるから、さわるときは きをつけてね。' },
  { id: 'murasoi', name: 'ムラソイ', body: '#5b4a3c', belly: '#c9b49a', fin: '#4a3a2e', pattern: 'blotch', patColor: '#3a2c22', len: 0.9, h: 0.95, rarity: 2, size: [12, 28], spines: true, spiky: true, boost: ['night'],
    fact: 'カサゴの なかまで、くろっぽい からだ。いわの あなの なかに じっと かくれているよ。' },
  { id: 'ainame', name: 'アイナメ', body: '#8a5a3a', belly: '#e6c9a8', fin: '#6e4429', pattern: 'blotch', patColor: '#5a3520', len: 1.1, h: 0.8, rarity: 3, size: [20, 40],
    fact: 'いわの あいだに すんでいるよ。からだの いろを まわりに あわせて かえられるんだ。' },
  // さわっちゃ ダメな さかな（いろいろな つりかたで まざって つれる）
  { id: 'gonzui', name: 'ゴンズイ', body: '#3b2f2a', belly: '#cdb9a8', fin: '#2e2420', pattern: 'line', patColor: '#f2d24a', len: 1.15, h: 0.6, rarity: 1, size: [10, 20], spines: true, spiky: true, boost: ['night'],
    danger: { kind: 'spine', say: 'せびれと むなびれの とげに どくが あるよ。ささると とても いたくて、はれちゃうんだ。しんでも どくは のこるよ。' },
    fact: 'くろい からだに きいろい せん。みんなで ぎゅっと かたまった「ゴンズイだま」で およぐよ。' },
  { id: 'haokoze', name: 'ハオコゼ', body: '#c2603a', belly: '#f0c9a5', fin: '#a84a2c', pattern: 'blotch', patColor: '#7a2e1a', len: 0.75, h: 0.85, rarity: 1, size: [5, 10], spines: true, spiky: true,
    danger: { kind: 'spine', say: 'せなかの とげとげに どくが あるよ。ちいさくても、さされると すごく いたいんだ。' },
    fact: 'もみじのような いろの ちいさな さかな。もばや いわの あいだに かくれているよ。' },
  { id: 'aigo', name: 'アイゴ', body: '#8a8460', belly: '#ddd8c0', fin: '#6f6a4c', pattern: 'spots', patColor: '#eee7c8', len: 1.0, h: 0.95, rarity: 2, size: [15, 35], spines: true, spiky: true, boost: ['cloudy'],
    danger: { kind: 'spine', say: 'ひれの とげに どくが あるよ。ちからが つよくて あばれるから、とくに きをつけて。' },
    fact: 'かいそうが だいすきな さかな。ひきが つよくて、つりびとを びっくり させるよ。' },
  { id: 'kusafugu', name: 'クサフグ', body: '#6f8256', belly: '#fbf8ee', fin: '#8fa070', pattern: 'spots', patColor: '#f1eedc', len: 0.8, h: 0.95, rarity: 1, size: [8, 15], eyeBig: true, spiky: true,
    danger: { kind: 'teeth', say: 'からだに つよい どくが あるから、ぜったいに たべちゃ ダメ。はも するどくて、ゆびを かまれると けがを するよ。' },
    fact: 'おこると おなかを ぷくーっと ふくらませるよ。エサを とるのが とっても じょうず。' },
];
FISH.forEach(f => { f.rare = f.rarity >= 3; });
const FISH_BY_ID = Object.fromEntries(FISH.map(f => [f.id, f]));
// さかなの ねだん（コイン）: レアどと おおきさで きまる
const fishCoins = (f, size) => Math.round(RARITY[f.rarity].coin * Math.max(0.7, Math.min(1.6, size / ((f.size[0] + f.size[1]) / 2))));

/* ───────── おうちで りょうり ─────────
   DISHES は りょうりの しゅるい（つくりかた）。
   how:   yaku やく（とちゅうで ひっくりかえす） / niru にる / ageru あげる / kiru ほうちょうで きる（ひを つかわない）
   plate: できあがりの みため（whole まるごと / stew にもの / fried あげもの / sashimi さしみ / mound たたき / bowl おわん / rice ごはん）
   cost:  つくるのに かかる コイン / tip: つくる ときに クマせんせいが おしえる こと */
const DISHES = {
  shioyaki: { name: 'しおやき', icon: '🔥', how: 'yaku', plate: 'whole', cost: 10, tip: 'しおを ふって やくよ。なかまで しっかり やこうね。' },
  teriyaki: { name: 'てりやき', icon: '🍳', how: 'yaku', plate: 'whole', glaze: true, cost: 20, tip: 'フライパンで やいて、あまからい たれを からめるよ。' },
  nitsuke: { name: 'につけ', icon: '🍲', how: 'niru', plate: 'stew', cost: 20, tip: 'しょうゆと さとうで あまからく にるよ。' },
  misoni: { name: 'みそに', icon: '🍲', how: 'niru', plate: 'stew', miso: true, cost: 20, tip: 'みそで にると、さかなの くさみが きえて おいしいよ。' },
  soup: { name: 'おしる', icon: '🥣', how: 'niru', plate: 'bowl', cost: 15, tip: 'ほねから おいしい だしが でるよ。' },
  meshi: { name: 'たきこみごはん', icon: '🍚', how: 'niru', plate: 'rice', cost: 30, tip: 'おこめの うえに さかなを のせて、いっしょに たくよ。' },
  tempura: { name: 'てんぷら', icon: '🍤', how: 'ageru', plate: 'fried', cost: 30, tip: 'ころもを つけて あげるよ。あぶらは はねるから おとなが いれるよ。' },
  karaage: { name: 'からあげ', icon: '🍗', how: 'ageru', plate: 'fried', cost: 30, tip: 'こなを まぶして カラッと あげるよ。あぶらは はねるから おとなが いれるよ。' },
  fry: { name: 'フライ', icon: '🍽️', how: 'ageru', plate: 'fried', crumb: true, cost: 30, tip: 'パンこを つけて サクサクに あげるよ。あぶらは はねるから おとなが いれるよ。' },
  nanban: { name: 'なんばんづけ', icon: '🥕', how: 'ageru', plate: 'fried', veg: true, cost: 30, tip: 'あげた さかなを、やさいと すっぱい たれに つけるよ。ほねまで やわらかく なるよ。' },
  sashimi: { name: 'おさしみ', icon: '🍣', how: 'kiru', plate: 'sashimi', cost: 15, tip: 'つれたての しんせんな さかなを、おとなが うすく きるよ。' },
  namero: { name: 'なめろう', icon: '🥢', how: 'kiru', plate: 'mound', cost: 15, tip: 'さかなを みそと ねぎと いっしょに、ほうちょうで トントン たたくよ。りょうしさんの りょうりだよ。' },
};
// さかなごとに つくれる りょうり: [しゅるい, とくべつな なまえ（なければ「○○の しおやき」）]
const COOK = {
  haze: [['tempura', 'ハゼの てんぷら'], ['karaage']],
  kisu: [['tempura', 'キスの てんぷら'], ['shioyaki']],
  megochi: [['tempura', 'メゴチの てんぷら'], ['karaage']],
  karei: [['nitsuke', 'カレイの につけ'], ['karaage']],
  ishimochi: [['shioyaki'], ['soup', 'イシモチの みそしる']],
  kawahagi: [['sashimi', 'カワハギの きもじょうゆ さしみ'], ['nitsuke']],
  hirame: [['sashimi', 'ヒラメの えんがわ さしみ'], ['fry']],
  aji: [['fry', 'アジフライ'], ['namero', 'アジの なめろう'], ['shioyaki']],
  iwashi: [['fry', 'イワシフライ'], ['soup', 'イワシの つみれじる'], ['nitsuke', 'イワシの うめに']],
  sappa: [['nanban', 'サッパの なんばんづけ'], ['karaage']],
  saba: [['misoni', 'サバの みそに'], ['shioyaki']],
  sodagatsuo: [['teriyaki'], ['shioyaki']],
  umitanago: [['shioyaki'], ['nitsuke']],
  mebaru: [['nitsuke', 'メバルの につけ'], ['karaage']],
  mejina: [['shioyaki'], ['sashimi']],
  kurodai: [['shioyaki'], ['sashimi']],
  tai: [['meshi', 'たいめし'], ['sashimi', 'タイの おさしみ'], ['soup', 'タイの うしおじる']],
  ishidai: [['sashimi', 'イシダイの おさしみ'], ['shioyaki']],
  kamasu: [['shioyaki', 'カマスの しおやき'], ['fry']],
  tachiuo: [['shioyaki', 'タチウオの しおやき'], ['fry']],
  suzuki: [['shioyaki'], ['fry']],
  inada: [['sashimi'], ['teriyaki']],
  buri: [['teriyaki', 'ブリの てりやき'], ['nitsuke', 'ぶりだいこん'], ['sashimi']],
  kasago: [['karaage', 'カサゴの からあげ'], ['soup', 'カサゴの みそしる']],
  murasoi: [['karaage'], ['nitsuke']],
  ainame: [['shioyaki'], ['nitsuke']],
};
// みの いろ（さしみ・なめろう）
const FLESH = { buri: '#e2756c', inada: '#e8857a', sodagatsuo: '#c94f4f', saba: '#e9958a', aji: '#eda79a', iwashi: '#e39a8f', sappa: '#efb3a6', mejina: '#f4d6cc', ishidai: '#f6ded4', kurodai: '#f6dcd2', tai: '#f9dfd6' };
const fleshOf = f => FLESH[f.id] || '#fbe9e0';
const dishName = (f, [type, special]) => special || `${f.name}の ${DISHES[type].name}`;

// ときどき つれる ごみ（うみを きれいに しよう）
const JUNK = [
  { id: 'boot', name: 'ながぐつ', icon: '👢', say: 'ながぐつが つれた! うみに おちている ごみだね。もちかえって すてよう。' },
  { id: 'can', name: 'あきかん', icon: '🥫', say: 'あきかんが つれた! ごみを ひろって、うみを きれいに したね。' },
  { id: 'bag', name: 'ビニールぶくろ', icon: '🛍️', say: 'ビニールぶくろは、ウミガメが クラゲと まちがえて たべちゃうことも あるんだ。ひろえて えらい!' },
];

/* ───────── いまの どうぐ ───────── */
const Loadout = {
  method: null,
  gear: { rod: null, rig: null, bait: null },

  get m() { return METHOD_BY_ID[this.method]; },
  picked() { return SHELVES.every(s => this.gear[s.id]); },

  // えらんだ どうぐに いちばん ちかい つりかたと、ちがっている どうぐを しらべる
  check() {
    let best = null;
    for (const m of METHODS) {
      const score = SHELVES.filter(s => this.gear[s.id] === m.gear[s.id]).length
        + (this.gear.rig === m.gear.rig ? 0.5 : 0); // しかけが あっている つりかたを ゆうせん
      if (!best || score > best.score) best = { m, score };
    }
    const wrong = SHELVES
      .filter(s => this.gear[s.id] !== best.m.gear[s.id])
      .map(s => ({ shelf: s, picked: ITEM_BY_ID[this.gear[s.id]], best: ITEM_BY_ID[best.m.gear[s.id]] }));
    return { method: best.m, wrong };
  },
  ready() {
    return !!(this.m && this.picked() && this.check().wrong.length === 0);
  },
  save() {
    Save.data.loadout = { method: this.method, gear: this.gear };
    Save.write();
  },
  load() {
    const l = Save.data.loadout;
    if (!l || !l.gear) return;
    SHELVES.forEach(s => { if (ITEM_BY_ID[l.gear[s.id]]) this.gear[s.id] = l.gear[s.id]; });
    if (METHOD_BY_ID[l.method]) this.method = l.method;
  },
};

function pickFish() {
  const m = Loadout.m || METHODS[0];
  const time = Trip.time, weather = Trip.weather;
  const pool = m.fish.map(id => FISH_BY_ID[id]).filter(f => !f.times || f.times.includes(time));
  const lucky = Shop.has('lucky');
  const w = f => RARITY[f.rarity].weight
    * (f.boost && (f.boost.includes(time) || f.boost.includes(weather)) ? 3 : 1)
    * (lucky && f.rarity >= 3 ? 2 : 1)
    * (f.danger ? 0.6 : 1); // さわっちゃ ダメな さかなは すこし でにくく
  const total = pool.reduce((sum, f) => sum + w(f), 0);
  let r = Math.random() * total;
  for (const f of pool) {
    r -= w(f);
    if (r <= 0) return f;
  }
  return pool[0];
}

/* ───────── きょうの つり（じかん・てんき） ───────── */
const TIMES = {
  morning: { name: 'あさ', icon: '🌅', say: 'あさまずめ! さかなが ごはんを たべに くる じかん。よく つれるよ。', bite: 0.6 },
  day: { name: 'ひる', icon: '☀️', say: 'おひるは あかるくて つりやすいけど、さかなは すこし のんびり。', bite: 1.0 },
  evening: { name: 'ゆうがた', icon: '🌇', say: 'ゆうまずめ! また さかなが よく たべる じかん。タチウオも くるかも。', bite: 0.6 },
  night: { name: 'よる', icon: '🌙', say: 'よるは くらくて ウキが みえにくい。ケミホタルが あると あんしん。よるだけの さかなも いるよ。', bite: 0.9 },
};
const WEATHERS = {
  sunny: { name: 'はれ', icon: '☀️', w: 45, bite: 1.0, say: 'きょうは はれ。ぼうしを かぶって、みずも のもうね。' },
  cloudy: { name: 'くもり', icon: '☁️', w: 25, bite: 0.85, say: 'きょうは くもり。さかなが けいかいしにくくて、つれやすいよ。' },
  rain: { name: 'あめ', icon: '🌧️', w: 15, bite: 0.8, say: 'きょうは あめ。すべりやすいから ゆっくり あるこう。にごると さかなが よく たべるよ。' },
  wind: { name: 'かぜ', icon: '🌬️', w: 15, bite: 1.0, say: 'きょうは かぜが つよい。なげた しかけが よこに ながされるよ。' },
};
const Trip = {
  time: 'day',
  weather: 'sunny',
  rollWeather() {
    const total = Object.values(WEATHERS).reduce((a, w) => a + w.w, 0);
    let r = Math.random() * total;
    for (const [id, w] of Object.entries(WEATHERS)) { r -= w.w; if (r <= 0) { this.weather = id; return id; } }
    this.weather = 'sunny';
    return 'sunny';
  },
};

/* ───────── おこづかいで かえる どうぐ ───────── */
const UPGRADES = [
  { id: 'kemi', icon: '💡', name: 'ケミホタル', price: 50, say: 'よるに ウキや さおさきが ひかって よく みえるよ。' },
  { id: 'net', icon: '🥅', name: 'おおきな タモ', price: 80, say: 'あみが おおきくて、さかなを すくいやすいよ。' },
  { id: 'line', icon: '🧵', name: 'つよい いと', price: 120, say: 'いとが きれにくく なるよ。' },
  { id: 'bait', icon: '🦐', name: 'とくせい エサ', price: 150, say: 'さかなが はやく よってくるよ。' },
  { id: 'drag', icon: '⚙️', name: 'ドラグつき リール', price: 200, say: 'さかなが ひっぱると いとが すこし でて、いとが はりにくく なるよ。' },
  { id: 'lucky', icon: '🍀', name: 'ラッキー おまもり', price: 300, say: 'めずらしい さかなが でやすく なるよ。' },
];
const Shop = {
  has(id) { return (Save.data.owned || []).includes(id); },
  coins() { return Save.data.coins || 0; },
  add(n) { Save.data.coins = Math.max(0, this.coins() + n); Save.write(); },
  buy(u) {
    if (this.has(u.id) || this.coins() < u.price) return false;
    Save.data.coins = this.coins() - u.price;
    Save.data.owned = [...(Save.data.owned || []), u.id];
    Save.write();
    return true;
  },
};

// つった きろく（ブラウザに ほぞん）
const Save = {
  KEY: 'fishing-lecture-save-v1',
  data: { caught: {}, best: {}, junk: 0, coins: 0, cooler: [], cooked: {}, owned: [], tutorialDone: false, loadout: null, prepDone: {}, bgm: true },
  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) this.data = Object.assign(this.data, JSON.parse(raw));
    } catch (e) { /* ほぞん できない かんきょう */ }
  },
  write() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {}
  },
  addFish(id) {
    this.data.caught[id] = (this.data.caught[id] || 0) + 1;
    this.write();
  },
  total() {
    return Object.values(this.data.caught).reduce((s, n) => s + n, 0);
  },
  kinds() {
    return Object.keys(this.data.caught).length;
  },
};
Save.load();
Loadout.load();
