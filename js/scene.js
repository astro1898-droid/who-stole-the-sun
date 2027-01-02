/* scene.js
   الرسومات: كل قضية ليها مشهد، وكله SVG متولّد من الكود، من غير ولا صورة.
     الشمس   برج مكان شمسه فاضي، ومرسوم بالطباشير
     الساعة  ساعة ناقصها حتة، زي قطعة بيتزا اتاكلت
     النيل   ميّته قليلة، وبتعلى مع كل مرحلة
     البرج   كل مبنى جاي من سطر في جدول buildings

   الألوان في css/scenes.css. والحركة ماشية بمتغير واحد اسمه done--: عدد المراحل اللي اتحلت */

const City = {
  GROUND: 446,   // خط الأرض. الأرض والمية طالعين بره الرسمة من الناحيتين، عشان الشاشات العريضة
  CENTER: 800,   // النص، واللي بيبان منه على الموبايل من 510 لـ 1090

  /* [بداية x، العرض، الارتفاع، الشكل] */
  skyline: {
    sun: [
      [20, 58, 120, 'flat'], [84, 40, 186, 'capsule'], [130, 66, 96, 'step'], [202, 44, 150, 'blade'], [252, 58, 112, 'dome'], [316, 42, 196, 'lens'],
      [364, 54, 132, 'flat'], [424, 44, 176, 'blade'], [474, 62, 118, 'step'], [536, 40, 206, 'capsule'], [580, 50, 92, 'dome'],
      [902, 52, 112, 'dome'], [960, 40, 190, 'ring'], [1006, 56, 134, 'flat'], [1068, 42, 208, 'lens'], [1116, 64, 122, 'step'], [1186, 40, 168, 'capsule'],
      [1232, 52, 104, 'flat'], [1290, 44, 188, 'blade'], [1340, 60, 128, 'dome'], [1406, 40, 204, 'capsule'], [1452, 66, 108, 'step'], [1524, 50, 160, 'flat']
    ],
    hour: [
      [10, 70, 96, 'dome'], [90, 48, 150, 'flat'], [146, 64, 82, 'step'], [220, 40, 168, 'capsule'], [268, 66, 104, 'dome'], [344, 46, 138, 'blade'],
      [398, 60, 76, 'flat'], [466, 44, 158, 'lens'], [518, 64, 98, 'step'], [590, 42, 142, 'capsule'], [640, 62, 74, 'dome'],
      [898, 60, 88, 'step'], [966, 42, 150, 'blade'], [1016, 62, 92, 'dome'], [1086, 46, 164, 'flat'], [1140, 66, 84, 'step'], [1214, 40, 146, 'lens'],
      [1262, 64, 100, 'dome'], [1334, 44, 172, 'capsule'], [1386, 60, 90, 'flat'], [1454, 42, 148, 'blade'], [1504, 70, 94, 'dome']
    ],
    nile: [
      [0, 74, 64, 'flat'], [84, 56, 92, 'dome'], [170, 62, 58, 'step'], [300, 50, 84, 'capsule'], [420, 70, 56, 'flat'], [512, 52, 78, 'dome'], [574, 64, 52, 'flat'],
      [890, 62, 60, 'step'], [962, 50, 88, 'dome'], [1036, 66, 54, 'flat'], [1180, 52, 82, 'capsule'], [1262, 70, 60, 'step'], [1400, 54, 90, 'dome'], [1490, 74, 58, 'flat']
    ]
  },

  /* شكل كل مبنى في قضية البرج وعرضه. الطول من عمود floors والمكان من عمود x */
  looks: {
    library: ['capsule', 46], mall: ['step', 70], hotel: ['blade', 48], museum: ['dome', 62], school: ['flat', 60], bank: ['lens', 46], opera: ['dome', 66], hospital: ['flat', 62],
    station: ['step', 66], bakery: ['dome', 48], factory: ['flat', 58], studio: ['ring', 44], cinema: ['capsule', 52], stadium: ['dome', 80], market: ['blade', 50]
  },
  FLOOR: 9.25,   // طول الدور الواحد

  /* ---------- حتت بتتكرر ---------- */

  /* شكل المبنى: body جسمه كله، و lit الجنب المنوّر، و top أول مكان للشبابيك */
  shape(type, x, w, h, g = this.GROUND) {
    const y = g - h, m = x + w / 2, r = w / 2;
    const side = m < this.CENTER ? x + w * .68 : x;       // الجنب اللي ناحية النص
    const strip = top => top < g ? `M${side} ${top}h${w * .32}V${g}h${-w * .32}z` : '';
    if (h < 40 && type !== 'flat') type = 'low';
    switch (type) {
      case 'capsule': return { body: `M${x} ${g}V${y + r}a${r} ${r} 0 0 1 ${w} 0V${g}z`, lit: strip(y + r), top: y + r };
      case 'blade': {
        const up = m < this.CENTER, a = up ? y + w * .9 : y, b = up ? y : y + w * .9;
        return { body: `M${x} ${g}V${a}L${x + w} ${b}V${g}z`, lit: up ? `M${side} ${y + w * .29}L${x + w} ${y}V${g}H${side}z` : `M${x} ${y}L${x + w * .32} ${y + w * .29}V${g}H${x}z`, top: y + w };
      }
      case 'dome': return { body: `M${x} ${g}V${y + r * .9}h${w * .12}a${w * .38} ${w * .4} 0 0 1 ${w * .76} 0h${w * .12}V${g}zM${m - 1.5} ${y - 16}h3v22h-3z`, lit: strip(y + r * .9), top: y + r };
      case 'step': return { body: `M${x} ${g}V${y + h * .5}h${w * .16}V${y + h * .22}h${w * .18}V${y}h${w * .32}v${h * .22}h${w * .18}v${h * .28}h${w * .16}V${g}z`, lit: strip(y + h * .5), top: y + h * .5 };
      case 'lens': return { body: `M${x + w * .2} ${g}C${x - w * .12} ${g - h * .4} ${x} ${y + h * .2} ${m} ${y - 14}C${x + w} ${y + h * .2} ${x + w * 1.12} ${g - h * .4} ${x + w * .8} ${g}z`, lit: '', top: y + h * .22 };
      case 'ring': return { body: `M${x + w * .22} ${g}V${y + 40}h${w * .56}V${g}zM${m - 2} ${y + 40}V${y + 26}h4v14zM${m - 17} ${y + 10}a17 17 0 1 0 34 0a17 17 0 1 0 -34 0zM${m - 10} ${y + 10}a10 10 0 1 1 20 0a10 10 0 1 1 -20 0z`, lit: '', top: y + 50, narrow: true };
      case 'low': return { body: `M${x} ${g}V${y}h${w}V${g}z`, lit: strip(y), top: y + 4 };
      default: return { body: `M${x} ${g}V${y}h${w}V${g}zM${m + 6} ${y - 20}h2.5v20h-2.5z`, lit: strip(y), top: y + 8 };
    }
  },

  /* الشبابيك: شبكة، وفيها شبابيك ناقصة عشان المبنى مايبقاش مسطرة. d رقم المرحلة اللي بتنوّرها */
  windows(d, x, w, top, seed, narrow, g = this.GROUND) {
    const groups = ['', '', ''], pad = narrow ? w * .32 : 8, cell = 12;
    const cols = Math.max(1, Math.floor((w - pad * 2 + 5) / cell)), start = x + (w - (cols * cell - 5)) / 2;
    let n = seed;
    for (let y = top + 8; y < g - 16; y += 14)
      for (let c = 0; c < cols; c++) {
        n = (n * 73 + 41) % 997;                            // أرقام شكلها عشوائي بس ثابتة كل مرة
        if (n % 5 === 0) continue;
        groups[n % 3] += `M${(start + c * cell).toFixed(1)} ${y.toFixed(1)}h7v8h-7z`;
      }
    return groups.map((path, i) => path && `<path class="w" data-d="${d}" style="--t:${i * 260 + (seed % 7) * 70}ms" d="${path}"/>`).join('');
  },

  /* صف مباني. كل مرحلة بتنوّر جزء منه */
  row(list, g = this.GROUND) {
    return list.map(([x, w, h, type], i) => {
      const s = this.shape(type, x, w, h, g), d = 1 + Math.floor(i * 8 / list.length);
      return `<path class="mid" d="${s.body}"/>${s.lit ? `<path class="mid-lit" d="${s.lit}"/>` : ''}${this.windows(d, x, w, s.top, i * 31 + 7, s.narrow, g)}`;
    }).join('');
  },

  /* خطوط طالعة من النص: أشعة الشمس وعلامات الساعة */
  rays(from, to, n, skip = () => false) {
    return Array.from({ length: n }, (_, i) => {
      const a = i * 2 * Math.PI / n - Math.PI / 2, p = r => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
      return skip(i) ? '' : `M${p(from)}L${p(to)}`;
    }).join('');
  },

  stars(n = 34) {
    const side = x => x < 560 ? 'left' : x > 1000 ? 'right' : 'middle';
    return `<g class="stars">${Array.from({ length: n }, (_, i) => `<circle class="${side((i * 397) % 1600)}" cx="${(i * 397) % 1600}" cy="${18 + (i * 83) % 210}" r="${i % 4 ? 1.3 : 2.2}"/>`).join('')}</g>`;
  },

  taxi(y, seconds, delay, x) {
    return `<g class="taxi" style="--y:${y}px;--s:${seconds}s;--d:${delay}s;--x:${x}px"><path class="near" d="M0 0h20q10 0 14 7q-4 7 -14 7H0q-7 -7 0 -14z"/><path class="glass" d="M17 3h4q6 0 8 4h-12z"/><circle class="tail" cx="-3" cy="7" r="2.6"/></g>`;
  },

  /* الأهرامات والمآذن البعيدة. في النيل بنشيل اللي على الأطراف عشان الكلام بييجي فوقها */
  far(g = this.GROUND, sides = true) {
    return `<g transform="translate(0 ${g - this.GROUND})"><path class="far" d="M500 446L612 318L724 446z"/><path class="far-lit" d="M612 318L724 446H640z"/>
      <path class="far" d="M548 446L694 270L840 446z"/><path class="far-lit" d="M694 270L840 446H728z"/>
      <path class="far" d="M860 446V360q34 -50 68 0V446zM1000 446V300l12 -46l12 46V446zM1180 446V340q50 -60 100 0V446z"/>${sides ? '<path class="far" d="M150 446V300l14 -54l14 54V446zM1430 446V310l12 -50l12 50V446z"/>' : ''}</g>`;
  },

  /* البرج نفسه. c مكان نصه */
  tower(c) {
    const lattice = Array.from({ length: 9 }, (_, i) => {
      const y = 236 + i * 24, half = r => 11 + 43 * Math.pow((r - 205) / 245, 2.1), a = half(y), b = half(y + 24);
      return `M${c - a} ${y}L${c + b} ${y + 24}M${c + a} ${y}L${c - b} ${y + 24}`;
    }).join('');
    return `<path class="tower-body" d="M${c - 54} 450C${c - 26} 380 ${c - 12} 300 ${c - 11} 205h22C${c + 12} 300 ${c + 26} 380 ${c + 54} 450z"/><path class="tower-lines" d="${lattice}"/>
      <path class="tower-body" d="M${c - 34} 222h68l-12 16h-44z"/><path class="tower-edge" d="M${c - 34} 222h68"/><circle class="ring" cx="${c}" cy="140" r="64"/>`;
  },

  /* المية، وقدامها رصيف بندق بيقف عليه */
  water(id, quay = 880) {
    const g = this.GROUND;
    return `<rect class="water" x="-800" y="${g}" width="3200" height="60" fill="url(#${id}-water)"/>
      <path class="shine" d="M770 458h60M782 468h36M756 479h88M790 490h22M470 462h40M1120 470h52M300 478h36M1330 460h40M600 486h30M980 488h44"/>
      <path class="near" d="M-800 ${g}h3200v5H-800zM${quay} ${g + 5}h120l-8 12h-104zM0 500q150 -26 330 -10q90 8 130 10zM1600 500q-170 -30 -360 -12q-80 8 -110 12z"/>`;
  },

  boat(x, y) {
    return `<g transform="translate(${x} ${y})"><path class="near" d="M-34 0h74q-6 14 -20 14h-34q-14 0 -20 -14z"/><path class="sail" d="M0 -4V-58q34 22 32 54z"/></g>`;
  },

  /* بندق واقف بيبص لفوق */
  dog(x, y) {
    return `<g class="dog" transform="translate(${x} ${y})">
      <path class="coat-dark" d="M44 -14q16 -4 15 -24" fill="none" stroke-width="5" stroke-linecap="round"/><circle class="led" cx="59" cy="-41" r="4"/>
      <path class="coat" d="M8 0q-2 -36 22 -38q22 2 22 38z"/><path class="coat-dark" d="M6 0q0 -9 9 -9h9V0zM34 0q0 -9 9 -9h11q4 4 2 9z"/>
      <path class="collar" d="M12 -36q12 8 27 1l1 6q-14 8 -29 -1z"/>
      <g transform="rotate(-24 24 -52)"><rect class="coat" x="2" y="-72" width="42" height="36" rx="15"/><rect class="visor" x="0" y="-64" width="30" height="13" rx="6.5"/><circle class="led" cx="9" cy="-57.500" r="3.600"/><path class="muzzle" d="M-7 -50q0 -6 7 -6h12v14H2q-9 0 -9 -8z"/><circle class="visor" cx="-5" cy="-51" r="3.200"/><path class="coat-dark" d="M30 -70q16 2 17 24q-2 8 -9 7q-8 -10 -8 -31z"/></g>
    </g>`;
  },

  /* ---------- المشاهد ---------- */

  sun(id) {
    const c = this.CENTER, g = this.GROUND;
    return `<defs>
        <linearGradient id="${id}-beam" x1="${c + 128}" y1="404" x2="${c}" y2="140" gradientUnits="userSpaceOnUse"><stop class="beam1"/><stop class="beam2" offset="1"/></linearGradient>
        <radialGradient id="${id}-sun"><stop offset="0" stop-color="#fff7d6"/><stop offset=".55" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff8a1f"/></radialGradient>
      </defs>
      ${this.stars()}
      <g class="dome-lines"><path d="M-200 500A1000 470 0 0 1 1800 500M100 500A700 470 0 0 1 1500 500M420 500A380 470 0 0 1 1180 500M690 500A110 470 0 0 1 910 500"/><path d="M-140 336Q800 236 1740 336M56 188Q800 96 1544 188M330 84Q800 34 1270 84"/></g>
      ${this.far()}${this.taxi(196, 46, -8, 610)}${this.taxi(262, 64, -41, 1010)}${this.taxi(232, 55, -30, 330)}
      ${this.row(this.skyline.sun)}${this.tower(c)}
      <path class="beam" fill="url(#${id}-beam)" d="M${c + 124} 408L${c - 58} 112A64 64 0 0 1 ${c + 34} 86z"/>
      <g class="chalk" transform="translate(${c} 140)"><circle r="27"/><path d="${this.rays(36, 49, 10)}"/></g>
      <g transform="translate(${c} 140)"><g class="sun"><circle class="halo" r="150"/><circle class="halo" r="100"/><path class="sun-rays" d="${this.rays(80, 98, 14)}"/><circle r="50" fill="url(#${id}-sun)"/></g></g>
      ${this.water(id)}${this.boat(646, g + 28)}${this.dog(906, g + 2)}`;
  },

  hour(id) {
    const c = this.CENTER, g = this.GROUND, R = 118, cy = 168;
    const at = (degrees, r) => `${(Math.sin(degrees * Math.PI / 180) * r).toFixed(1)} ${(-Math.cos(degrees * Math.PI / 180) * r).toFixed(1)}`;
    const slice = (from, to, r, big) => `M0 0L${at(from, r)}A${r} ${r} 0 ${big} 1 ${at(to, r)}z`;      // حتة من الدايرة
    const numbers = Array.from({ length: 12 }, (_, i) => i + 1).filter(n => n !== 5).map(n => `<text transform="translate(${at(n * 30, 90)})" dy=".36em">${n}</text>`).join('');
    const missing = i => i > 22 && i < 28;                                                           // دقايق الساعة 5
    return `${this.stars(22)}${this.far()}${this.taxi(226, 52, -12, 560)}${this.taxi(262, 66, -38, 1010)}
      ${this.row(this.skyline.hour)}
      <path class="tower-body" d="M${c - 76} ${g + 4}L${c - 62} 262h124L${c + 76} ${g + 4}z"/><path class="tower-shade" d="M${c + 18} ${g + 4}L${c + 14} 262h48L${c + 76} ${g + 4}z"/>
      <path class="tower-lines" d="M${c - 66} 318h132M${c - 71} 372h142M${c - 75} 424h150"/>
      <path class="door" d="M${c - 20} ${g + 4}v-30a20 20 0 0 1 40 0v30zM${c - 46} 408v-16a9 9 0 0 1 18 0v16zM${c + 28} 408v-16a9 9 0 0 1 18 0v16zM${c - 42} 354v-16a9 9 0 0 1 18 0v16zM${c - 9} 354v-16a9 9 0 0 1 18 0v16zM${c + 24} 354v-16a9 9 0 0 1 18 0v16z"/>
      <path class="tower-body" d="M${c - 30} 62q30 -46 60 0zM${c - 2} 12h4v30h-4z"/>
      <g transform="translate(${c} ${cy})" class="clock">
        <circle class="hole" r="${R + 9}"/>
        <path class="face" d="${slice(165, 495, R, 1)}"/>
        <path class="slice" d="${slice(135, 165, R, 0)}"/>
        <circle class="rim" r="${R + 5}"/>
        <path class="ticks" d="${this.rays(106, 113, 60, missing)}"/>
        <g class="numbers">${numbers}</g>
        <path class="chalk-line" d="${slice(135, 165, R, 0)}"/>
        <text class="five" transform="translate(${at(150, 90)})" dy=".36em">5</text>
        <path class="hand hour-hand" d="M-4.500 12L-3 -58L0 -66L3 -58L4.500 12z"/><path class="hand minute-hand" d="M-3 16L-2 -88L0 -96L2 -88L3 16z"/><circle class="pin" r="7"/>
      </g>
      ${this.water(id)}${this.boat(636, g + 28)}${this.dog(920, g + 2)}`;
  },

  nile(id) {
    const c = this.CENTER, bank = 300;
    const palm = (x, h) => `<path class="trunk" d="M${x} ${bank}q-3 -${h / 2} 6 -${h}"/><path class="palm" d="M${x + 6} ${bank - h}q-22 -18 -36 4q18 -6 36 -4q-14 -26 4 -34q-2 16 -4 34q6 -28 26 -22q-16 8 -26 22q24 -12 36 6q-20 -6 -36 -6z"/>`;
    const marks = Array.from({ length: 21 }, (_, i) => `M${c - 21} ${214 + i * 13.5}h${i % 4 ? 12 : 22}`).join('');
    const bird = (x, y, s) => `<path class="bird" d="M${x} ${y}q${6 * s} ${-8 * s} ${13 * s} 0q${6 * s} ${-9 * s} ${14 * s} ${-2 * s}"/>`;
    return `${this.stars(26)}${this.far(bank, false)}${bird(560, 118, 1)}${bird(596, 138, .7)}${bird(1010, 96, .9)}
      ${palm(148, 52)}${palm(376, 58)}${palm(396, 42)}${palm(668, 96)}${palm(690, 70)}${palm(1118, 58)}${palm(1140, 42)}${palm(1350, 54)}
      ${this.row(this.skyline.nile, bank)}
      <rect class="wall" x="-800" y="${bank}" width="3200" height="34"/><path class="wall-lines" d="M-800 ${bank + 17}h3200M60 ${bank}v17M180 ${bank + 17}v17M300 ${bank}v17M430 ${bank + 17}v17M540 ${bank}v17M640 ${bank + 17}v17M900 ${bank}v17M1000 ${bank + 17}v17M1090 ${bank}v17M1210 ${bank + 17}v17M1330 ${bank}v17M1460 ${bank + 17}v17"/>
      <path class="mud" d="M-800 334h3200v170H-800z"/><path class="mud-dark" d="M-800 400h800q220 -26 420 4q180 24 380 4q220 -24 420 2q200 22 380 -4h800v98H-800z"/>
      <path class="cracks" d="M520 352l34 12l-8 22l30 14M554 364l40 -10l26 14M600 424l28 -12l38 10l20 -14M700 356l-22 20l12 24M880 350l26 16l-10 26l32 10M906 366l44 -8M940 420l36 -14l30 12M1010 352l20 22l-14 20M1060 410l34 -12M420 360l30 16l-12 20M360 418l40 -10M1160 356l26 18l38 -8M1240 416l30 -14M250 356l-20 24l22 14M140 410l34 -14l30 10M1370 362l-22 18M1450 412l38 -10"/>
      <g class="sneaker" transform="translate(716 462) rotate(-9)"><path d="M0 0q-2 -16 4 -18h13q3 8 14 9q12 1 13 9z"/><path class="sole" d="M-1 0h46v5H1q-3 -1 -2 -5z"/></g>
      <g class="level"><rect class="water" x="-800" y="334" width="3200" height="170" fill="url(#${id}-water)"/><path class="shine" d="M560 352h70M600 366h36M880 348h54M916 364h80M1010 384h40M540 398h48M690 380h52M300 356h64M1180 360h70M1340 350h44M150 372h50"/></g>
      <g class="ship" style="--tilt:-1.9deg;--x:648px"><path class="hull" d="M-86 -8h172q-14 32 -46 32h-84q-30 0 -42 -32z"/><path class="sail" d="M-16 -14L-30 -150Q66 -96 78 -22z"/><path class="mast" d="M-22 -8L-32 -158"/></g>
      <path class="column" d="M${c - 22} 500V208h44V500z"/><path class="column-dark" d="M${c + 8} 500V208h14V500z"/><path class="column" d="M${c - 34} 192h68l-8 16h-52zM${c - 26} 176h52v16h-52z"/><path class="tower-edge" d="M${c - 34} 192h68"/><path class="marks" d="${marks}"/><circle class="lamp" cx="${c}" cy="164" r="10"/>
      <path class="chalk-line was-here" d="M520 334h246M834 334h250"/>
      <g class="hippo"><path class="hippo-skin" d="M-62 26q-10 -44 26 -56q-2 -18 12 -16q12 2 10 14q16 -4 30 0q0 -14 12 -14q14 0 10 18q34 10 26 54z"/><circle class="hippo-dark" cx="-18" cy="-12" r="5"/><circle class="hippo-dark" cx="26" cy="-12" r="5"/><path class="hippo-snout" d="M-46 26q-6 -30 50 -30q56 0 50 30z"/><circle class="hippo-dark" cx="-12" cy="8" r="4"/><circle class="hippo-dark" cx="20" cy="8" r="4"/></g>
      <path class="near" d="M914 464h176l-14 36H928z"/>${this.dog(970, 465)}
      <path class="near" d="M0 500q190 -40 360 -14q80 10 120 14zM1600 500q-190 -44 -370 -14q-50 8 -80 14z"/>`;
  },

  deleted(id) {
    const c = this.CENTER, g = this.GROUND;
    return `<defs><radialGradient id="${id}-moon"><stop offset="0" stop-color="#fffdf0"/><stop offset=".7" stop-color="#fff0b8"/><stop offset="1" stop-color="#ffdf80"/></radialGradient></defs>
      ${this.stars(46)}
      <g transform="translate(880 142)"><g class="moon"><circle class="halo" r="156"/><circle class="halo" r="108"/><circle r="66" fill="url(#${id}-moon)"/><path class="craters" d="M-26 -20a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M14 10a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M-20 28a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M10 -36a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"/></g></g>
      <g class="clouds"><path d="M560 118q8 -34 46 -28q20 -30 54 -12q40 -12 46 24q28 4 22 24H566q-20 -2 -6 -8zM890 92q8 -28 38 -22q18 -24 46 -8q32 -8 36 20q24 4 18 20H896q-18 -2 -6 -10zM250 150q8 -28 38 -22q18 -24 46 -8q32 -8 36 20q24 4 18 20H256q-18 -2 -6 -10zM1240 132q8 -28 38 -22q18 -24 46 -8q32 -8 36 20q24 4 18 20h-132q-18 -2 -6 -10z"/></g>
      ${this.far()}${this.taxi(206, 48, -10, 600)}${this.taxi(252, 62, -40, 1020)}
      <g class="chalk-tower"><path d="M${c - 54} 444C${c - 26} 380 ${c - 12} 300 ${c - 11} 205M${c + 54} 444C${c + 26} 380 ${c + 12} 300 ${c + 11} 205M${c - 34} 222h68l-12 16h-44z"/><circle cx="${c}" cy="140" r="64"/></g>
      <g class="map"></g>
      ${this.water(id, 560)}${this.boat(826, g + 30)}
      <g class="window-of" transform="translate(-98 0)"><path class="near" d="M1002 500V372l70 -34l70 34V500z"/><path class="pane" d="M1038 446v-44a34 34 0 0 1 68 0v44z"/><path class="grandma" d="M1052 446q0 -26 18 -28q-9 -4 -9 -14q-7 -4 -1 -12q-4 -10 8 -10q12 -2 13 11q9 9 0 18q-2 6 -5 7q17 3 18 28z"/><path class="bars" d="M1072 368v78M1038 410h68"/></g>
      <g transform="translate(1290 0) scale(-1 1)">${this.dog(638, g + 2)}</g>`;
  },

  /* المباني من سطور الجدول. ولو فيه before بنقارن: اللي اتغيّر بياخد لون، واللي اتمسح بيتساب مكانه بالطباشير */
  map(rows, before) {
    const key = b => [b.name, b.x, b.floors].join(), spot = b => [b.name, b.x].join();
    const old = before && new Set(before.map(key)), still = new Set(rows.map(spot));
    const gone = (before || []).filter(b => !still.has(spot(b)) && this.looks[b.name]).map(b => `<path class="gone" d="${this.shape(this.looks[b.name][0], b.x, this.looks[b.name][1], b.floors * this.FLOOR).body}"/>`).join('');
    return gone + rows.map((b, i) => {
      const fresh = old && !old.has(key(b)) ? ' fresh' : '', h = Math.max(6, Math.min(425, b.floors * this.FLOOR));
      if (b.name === 'sun_tower') return `<g class="tower-row${fresh}" transform="translate(0 ${this.GROUND}) scale(1 ${h / 370}) translate(0 ${-this.GROUND})">${this.tower(b.x)}</g>`;
      const [type, w] = this.looks[b.name] || ['flat', 50], s = this.shape(type, b.x, w, h);
      return `<path class="mid${fresh}" d="${s.body}"/>${s.lit ? `<path class="mid-lit${fresh}" d="${s.lit}"/>` : ''}${before ? '' : this.windows(1 + i % 8, b.x, w, s.top, i * 31 + 7, s.narrow)}`;
    }).join('');
  },

  /* المدينة في قضية البرج بعد كام مرحلة، من غير ما نستنى قاعدة البيانات تحمّل. الاختبار بيتأكد إنها زي القاعدة بالظبط */
  rowsAfter(done) {
    const { buildings, yesterday } = CASES.find(c => c.id === 'tower').tables;
    const read = sql => [...sql.matchAll(/\((\d+),\s*'(\w+)',\s*'\w+',\s*(\d+),\s*(\d+)\)/g)].map(([, id, name, x, floors]) => ({ id: +id, name, x: +x, floors: +floors }));
    const right = read(yesterday.sql), original = b => right.find(r => r.id === b.id);
    let city = read(buildings.sql);
    if (done >= 2) city = city.map(b => b.name === 'library' ? original(b) : b);
    if (done >= 3) city = city.filter(original);
    if (done >= 4) city = city.map(original);
    if (done >= 8) city.push({ ...right.find(b => b.name === 'sun_tower'), x: 690 });
    return city.map(({ name, x, floors }) => ({ name, x, floors }));
  },

  /* صورة صغيرة للمدينة جنب نتيجة أي أمر تعديل. ولو مفيش برج، بنمط الطول شوية عشان الفرق بين الأدوار يبان */
  small(rows, before) {
    const g = this.GROUND, tall = Math.min(425, this.FLOOR * Math.max(...[...rows, ...before].map(b => b.floors))), stretch = tall < 300 ? 1.6 : 1, height = tall * stretch + 60;
    return `<svg viewBox="0 ${g - height} 1600 ${height + 14}" role="img" aria-label="${t('cityNow')}"><g class="map" transform="translate(0 ${g}) scale(1 ${stretch}) translate(0 ${-g})">${this.map(rows, before)}</g><path class="near" d="M0 ${g}h1600v14H0z"/></svg>`;
  },

  /* ---------- الرسم والتحديث ---------- */

  draw(box, id, caseId) {
    box.innerHTML = `<svg viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs><linearGradient id="${id}-water" x2="0" y2="1"><stop class="water1"/><stop class="water2" offset="1"/></linearGradient></defs>
      ${caseId === 'tower' ? this.deleted(id) : this[caseId](id)}</svg>`;
  },

  /* done عدد المراحل اللي اتحلت. بيغيّر كل الرسومات الموجودة في الصفحة */
  progress(done) {
    document.documentElement.style.setProperty('--done', done);
    document.querySelectorAll('.scene .map').forEach(map => { map.innerHTML = this.map(this.rowsAfter(done)); });
    document.querySelectorAll('.w').forEach(path => path.classList.toggle('on', Number(path.dataset.d) <= done));
  }
};

/* بندق، الشريك الآلي. الوش بيتغير بـ data-mood من CSS */
const BONDOK = `
<svg viewBox="0 0 120 112" aria-hidden="true" focusable="false">
  <path class="coat-dark" d="M60 24V12" fill="none" stroke-width="5"/><circle class="led" cx="60" cy="9" r="6"/>
  <rect class="coat" x="25" y="20" width="70" height="70" rx="28"/>
  <path class="coat-dark" d="M33 30C10 30 6 58 14 78c4 8 16 6 20 -6c3 -12 0 -26 8 -40zM87 30c23 0 27 28 19 48c-4 8 -16 6 -20 -6c-3 -12 0 -26 -8 -40z"/>
  <rect class="visor" x="35" y="36" width="50" height="25" rx="12.500"/>
  <g class="eyes idle"><circle cx="49" cy="48.500" r="5.500"/><circle cx="71" cy="48.500" r="5.500"/></g>
  <g class="eyes think"><circle cx="52" cy="45" r="4.500"/><circle cx="74" cy="45" r="4.500"/></g>
  <g class="eyes happy"><path d="M42.500 51q6.500 -9 13 0M64.500 51q6.500 -9 13 0"/></g>
  <g class="eyes oops"><path d="M43 48.500h12M65 48.500h12"/></g>
  <ellipse class="muzzle" cx="60" cy="75" rx="18" ry="13"/><path class="tongue" d="M55 82h10v5a5 5 0 0 1 -10 0z"/><rect class="visor" x="52.500" y="65" width="15" height="10" rx="5"/>
  <rect class="collar" x="36" y="90" width="48" height="9" rx="4.500"/><circle class="tag" cx="60" cy="101" r="7"/>
</svg>`;
