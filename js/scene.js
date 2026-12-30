/* scene.js
   رسم المدينة. كلها SVG متولّد من الكود، من غير ولا صورة.
   الألوان جاية من css/style.css، فلما الشمس ترجع كل حاجة بتتحول لنهار لوحدها. */

const City = {

  /* كل مبنى: [الحي، بداية x، العرض، الارتفاع، الشكل]
     الأحياء من 1 لـ 5، وكل مرحلة بتتحل بتنوّر حي */
  buildings: [
    [1, 20, 58, 120, 'flat'], [1, 84, 40, 186, 'capsule'], [1, 130, 66, 96, 'step'], [1, 202, 44, 150, 'blade'],
    [1, 252, 58, 112, 'dome'], [1, 316, 42, 196, 'lens'], [1, 364, 54, 132, 'flat'],
    [2, 424, 44, 176, 'blade'], [2, 474, 62, 118, 'step'], [2, 536, 40, 206, 'capsule'], [2, 580, 50, 92, 'dome'],
    [3, 902, 52, 112, 'dome'], [3, 960, 40, 190, 'ring'], [3, 1006, 56, 134, 'flat'],
    [4, 1068, 42, 208, 'lens'], [4, 1116, 64, 122, 'step'], [4, 1186, 40, 168, 'capsule'], [4, 1232, 52, 104, 'flat'],
    [5, 1290, 44, 188, 'blade'], [5, 1340, 60, 128, 'dome'], [5, 1406, 40, 204, 'capsule'], [5, 1452, 66, 108, 'step'], [5, 1524, 50, 160, 'flat']
  ],

  GROUND: 446,   // خط الأرض
  CENTER: 800,   // البرج في النص، والنور جاي من ناحيته

  /* شكل المبنى: body جسمه كله، و lit الجنب المنوّر، و top أول مكان للشبابيك */
  shape(type, x, w, h) {
    const g = this.GROUND, y = g - h, m = x + w / 2, r = w / 2;
    const side = m < this.CENTER ? x + w * .68 : x;       // الجنب اللي ناحية البرج
    const strip = (top, inset = 0) => `M${side + inset} ${top}h${w * .32 - inset}V${g}h${-(w * .32 - inset)}z`;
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
      default: return { body: `M${x} ${g}V${y}h${w}V${g}zM${m + 6} ${y - 20}h2.5v20h-2.5z`, lit: strip(y), top: y + 8 };
    }
  },

  /* الشبابيك: شبكة، وفيها شبابيك ناقصة عشان المبنى مايبقاش مسطرة */
  windows(district, x, w, top, seed, narrow) {
    const groups = ['', '', ''], pad = narrow ? w * .32 : 8, cell = 12;
    const cols = Math.max(1, Math.floor((w - pad * 2 + 5) / cell)), start = x + (w - (cols * cell - 5)) / 2;
    let n = seed;
    for (let y = top + 8; y < this.GROUND - 16; y += 14)
      for (let c = 0; c < cols; c++) {
        n = (n * 73 + 41) % 997;                            // أرقام شكلها عشوائي بس ثابتة كل مرة
        if (n % 5 === 0) continue;
        groups[n % 3] += `M${(start + c * cell).toFixed(1)} ${y}h7v8h-7z`;
      }
    return groups.map((d, i) => `<path class="w" data-d="${district}" style="--t:${i * 260 + (seed % 7) * 70}ms" d="${d}"/>`).join('');
  },

  draw(box, id) {
    const g = this.GROUND, c = this.CENTER;
    const buildings = this.buildings.map(([d, x, w, h, type], i) => {
      const s = this.shape(type, x, w, h);
      return `<path class="mid" d="${s.body}"/>${s.lit ? `<path class="mid-lit" d="${s.lit}"/>` : ''}${this.windows(d, x, w, s.top, i * 31 + 7, s.narrow)}`;
    }).join('');

    const stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${18 + (i * 83) % 210}" r="${i % 4 ? 1.3 : 2.2}"/>`).join('');
    const rays = (from, to, n) => Array.from({ length: n }, (_, i) => {
      const a = i * 2 * Math.PI / n, p = r => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
      return `M${p(from)}L${p(to)}`;
    }).join('');
    const lattice = Array.from({ length: 9 }, (_, i) => {
      const y = 236 + i * 24, half = r => 11 + 43 * Math.pow((r - 205) / 245, 2.1), a = half(y), b = half(y + 24);
      return `M${c - a} ${y}L${c + b} ${y + 24}M${c + a} ${y}L${c - b} ${y + 24}`;
    }).join('');

    box.innerHTML = `
<svg viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}-water" x2="0" y2="1"><stop class="water1"/><stop class="water2" offset="1"/></linearGradient>
    <linearGradient id="${id}-beam" x1="${c + 128}" y1="404" x2="${c}" y2="140" gradientUnits="userSpaceOnUse"><stop class="beam1"/><stop class="beam2" offset="1"/></linearGradient>
    <radialGradient id="${id}-sun"><stop offset="0" stop-color="#fff7d6"/><stop offset=".55" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff8a1f"/></radialGradient>
  </defs>

  <g class="stars">${stars}</g>
  <g class="dome-lines">
    <path d="M-200 500A1000 470 0 0 1 1800 500M100 500A700 470 0 0 1 1500 500M420 500A380 470 0 0 1 1180 500M690 500A110 470 0 0 1 910 500"/>
    <path d="M-140 336Q800 236 1740 336M56 188Q800 96 1544 188M330 84Q800 34 1270 84"/>
  </g>

  <path class="far" d="M500 ${g}L612 318L724 ${g}z"/><path class="far-lit" d="M612 318L724 ${g}H640z"/>
  <path class="far" d="M548 ${g}L694 270L840 ${g}z"/><path class="far-lit" d="M694 270L840 ${g}H728z"/>
  <path class="far" d="M860 ${g}V360q34 -50 68 0V${g}zM1000 ${g}V300l12 -46l12 46V${g}zM1180 ${g}V340q50 -60 100 0V${g}zM150 ${g}V300l14 -54l14 54V${g}zM1430 ${g}V310l12 -50l12 50V${g}z"/>

  <g class="taxi" style="--y:196px;--s:46s;--d:-8s;--x:610px"><path class="near" d="M0 0h20q10 0 14 7q-4 7 -14 7H0q-7 -7 0 -14z"/><path class="glass" d="M17 3h4q6 0 8 4h-12z"/><circle class="tail" cx="-3" cy="7" r="2.6"/></g>
  <g class="taxi" style="--y:262px;--s:64s;--d:-41s;--x:1010px"><path class="near" d="M0 0h20q10 0 14 7q-4 7 -14 7H0q-7 -7 0 -14z"/><path class="glass" d="M17 3h4q6 0 8 4h-12z"/><circle class="tail" cx="-3" cy="7" r="2.6"/></g>
  <g class="taxi" style="--y:232px;--s:55s;--d:-30s;--x:330px"><path class="near" d="M0 0h20q10 0 14 7q-4 7 -14 7H0q-7 -7 0 -14z"/><path class="glass" d="M17 3h4q6 0 8 4h-12z"/><circle class="tail" cx="-3" cy="7" r="2.6"/></g>

  ${buildings}

  <g class="tower">
    <path class="tower-body" d="M${c - 54} 450C${c - 26} 380 ${c - 12} 300 ${c - 11} 205h22C${c + 12} 300 ${c + 26} 380 ${c + 54} 450z"/>
    <path class="tower-lines" d="${lattice}"/>
    <path class="tower-body" d="M${c - 34} 222h68l-12 16h-44z"/><path class="tower-edge" d="M${c - 34} 222h68"/>
    <circle class="ring" cx="${c}" cy="140" r="64"/>
  </g>

  <path class="beam" fill="url(#${id}-beam)" d="M${c + 124} 408L${c - 58} 112A64 64 0 0 1 ${c + 34} 86z"/>
  <g class="chalk" transform="translate(${c} 140)"><circle r="27"/><path d="${rays(36, 49, 10)}"/></g>
  <g transform="translate(${c} 140)"><g class="sun"><circle class="halo" r="150"/><circle class="halo" r="100"/><path class="sun-rays" d="${rays(80, 98, 14)}"/><circle r="50" fill="url(#${id}-sun)"/></g></g>

  <rect class="water" y="${g}" width="1600" height="60" fill="url(#${id}-water)"/>
  <path class="shine" d="M770 458h60M782 468h36M756 479h88M790 490h22M470 462h40M1120 470h52M300 478h36M1330 460h40M600 486h30M980 488h44"/>
  <path class="near" d="M0 ${g}h1600v5H0zM880 ${g + 5}h120l-8 12H888zM0 500q150 -26 330 -10q90 8 130 10zM1600 500q-170 -30 -360 -12q-80 8 -110 12z"/>
  <path class="near" d="M612 ${g + 28}h74q-6 14 -20 14h-34q-14 0 -20 -14z"/><path class="sail" d="M646 ${g + 24}V${g - 30}q34 22 32 54z"/>

  <g class="dog" transform="translate(906 ${g + 2})">
    <path class="coat-dark" d="M44 -14q16 -4 15 -24" fill="none" stroke-width="5" stroke-linecap="round"/><circle class="led" cx="59" cy="-41" r="4"/>
    <path class="coat" d="M8 0q-2 -36 22 -38q22 2 22 38z"/><path class="coat-dark" d="M6 0q0 -9 9 -9h9V0zM34 0q0 -9 9 -9h11q4 4 2 9z"/>
    <path class="collar" d="M12 -36q12 8 27 1l1 6q-14 8 -29 -1z"/>
    <g transform="rotate(-24 24 -52)"><rect class="coat" x="2" y="-72" width="42" height="36" rx="15"/><rect class="visor" x="0" y="-64" width="30" height="13" rx="6.5"/><circle class="led" cx="9" cy="-57.500" r="3.600"/><path class="muzzle" d="M-7 -50q0 -6 7 -6h12v14H2q-9 0 -9 -8z"/><circle class="visor" cx="-5" cy="-51" r="3.200"/><path class="coat-dark" d="M30 -70q16 2 17 24q-2 8 -9 7q-8 -10 -8 -31z"/></g>
  </g>
</svg>`;
  },

  /* بتنوّر الأحياء لحد الرقم ده، في كل الرسومات الموجودة في الصفحة */
  light(districts) {
    document.querySelectorAll('.w').forEach(p => p.classList.toggle('on', Number(p.dataset.d) <= districts));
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
