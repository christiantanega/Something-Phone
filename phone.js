document.body.insertAdjacentHTML('afterbegin', `
  <svg class="symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h18m-8-8 8 8-8 8"/></symbol>
    <symbol id="phone" viewBox="0 0 550 1040">
      <image href="assets/titanium.webp" width="550" height="1040"/>
      <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="#300e0066"/></pattern>
      <rect x="352" y="80" width="104" height="72" fill="url(#dots)"/>
      <g fill="none" stroke-linecap="round" stroke-width="11" stroke="#fff" class="lights">
        <path d="M303 207v26q0 32 32 32h122"/>
        <circle cx="295" cy="519" r="155" stroke-dasharray="335 35 222 35 312 35" transform="rotate(-79 295 519)"/>
        <path d="M294 786v104"/>
      </g>
      <text x="135" y="915" font-family="Manrope,sans-serif" font-weight="800" font-size="12" letter-spacing="2" fill="#371102">SOMETHING</text>
    </symbol>
  </svg>
  <header>
    <div class="wrap bar">
      <a class="brand" href="index.html" aria-label="Something home">
        <svg viewBox="0 0 35 35" aria-hidden="true"><defs><pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="2.1" fill="currentColor"/></pattern></defs>
          <path fill="url(#grid)" d="M5 0h30v10H10v5h20v5h5v10h-5v5H0V25h25v-5H5v-5H0V5h5Z"/>
        </svg>Something
      </a>
      <nav id="menu" aria-label="Product">
        <a href="index.html">Overview</a>
        <a href="design.html">Design</a>
        <a href="explore.html">3D view</a>
        <a href="specs.html">Tech specs</a>
      </nav>
      <a class="button small" href="configure.html">Configure <svg class="arrow up" aria-hidden="true"><use href="#arrow"/></svg></a>
      <button class="toggle" aria-label="Menu" aria-controls="menu" aria-expanded="false"></button>
    </div>
  </header>
`);

const menu = document.querySelector('nav');
const toggle = document.querySelector('.toggle');
function showMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
}
document.addEventListener('click', event => {
  const opening = toggle.contains(event.target) && !menu.classList.contains('open');
  showMenu(opening);
  if (opening) menu.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== toggle) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});

const page = document.querySelector('main section').id;
const filename = page === 'overview' ? 'index.html' : `${page}.html`;
document.querySelector(`header a:not(.brand)[href="${filename}"]`).setAttribute('aria-current', 'page');

const finishes = document.querySelectorAll('[data-tone]');
const capacities = document.querySelectorAll('[data-price]');
const summary = document.querySelector('output');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let pendingLink;

async function transition(phase) {
  document.body.classList.add(phase);
  const panels = document.getAnimations().filter(a =>
    a.effect.target === document.body && a.effect.pseudoElement);
  await Promise.allSettled(panels.map(a => a.finished));
  if (phase === 'entering') document.body.classList.remove(phase);
  if (pendingLink) {
    if (phase === 'entering') transition('leaving');
    else location.assign(pendingLink.href);
  }
}

const navigationType = performance.getEntriesByType('navigation')[0]?.type;
const previousPage = window.navigation?.activation?.from?.url || document.referrer;
if (!reducedMotion.matches && navigationType !== 'reload' &&
    (navigationType === 'back_forward' || (previousPage && new URL(previousPage).origin === location.origin))) {
  transition('entering');
}
window.addEventListener('pagehide', () => {
  pendingLink = null;
  document.body.classList.remove('entering', 'leaving');
});
window.addEventListener('pageshow', event => {
  if (event.persisted && !reducedMotion.matches) transition('entering');
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href$=".html"]');
  if (!link || link.target || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
  event.preventDefault();
  // Keep only the last destination while the panels are moving.
  pendingLink = link.getAttribute('href') === filename ? null : link;
  if (!pendingLink) document.body.classList.remove('leaving');
  else if (!document.body.matches('.entering,.leaving')) transition('leaving');
});

const specs = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= .45) entry.target.classList.add('playing');
    else if (!entry.isIntersecting) entry.target.classList.remove('playing');
  }
}, {threshold: [0, .45]});
document.querySelectorAll('#specs dl div').forEach(row => specs.observe(row));

function updateBuild(tone, capacity, animate = false) {
  document.body.dataset.finish = tone;
  if (!finishes.length) return;
  finishes.forEach(item => item.setAttribute('aria-pressed', item.dataset.tone === tone));
  const finish = document.querySelector('[data-tone][aria-pressed=true]');
  document.querySelectorAll('.finish-name').forEach(label => label.textContent = finish.ariaLabel);
  if (!summary) return;
  capacities.forEach(item => item.setAttribute('aria-pressed', item.dataset.price === capacity));
  const storage = document.querySelector('[data-price][aria-pressed=true]');
  const price = summary.querySelector('strong');
  const previous = Number(price.textContent.slice(1));
  const next = Number(storage.dataset.price);
  if (previous !== next) {
    price.textContent = '$' + next;
    price.getAnimations().forEach(animation => animation.cancel());
    if (animate && !reducedMotion.matches) {
      price.animate([
        { transform: `translateY(${next > previous ? 14 : -14}px)`, color: 'var(--orange)' },
        { transform: 'translateY(0)', color: 'var(--ink)' }
      ], {duration: 420, easing: 'ease-out'});
    }
  }
  summary.querySelector('span').textContent = `${finish.ariaLabel} · ${storage.textContent}`;
}
let tone = 'orange';
let capacity = '799';
function restoreBuild() {
  try {
    const saved = sessionStorage.getItem('phone.finish');
    if (['orange', 'silver', 'black'].includes(saved)) tone = saved;
    capacity = sessionStorage.getItem('phone.price') === '899' ? '899' : '799';
  } catch { /* Storage may be disabled for local files. */ }
  updateBuild(tone, capacity);
}
restoreBuild();
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreBuild();
});
for (const button of [...finishes, ...capacities]) {
  button.onclick = () => {
    tone = button.dataset.tone ?? tone;
    capacity = button.dataset.price ?? capacity;
    updateBuild(tone, capacity, true);
    try {
      sessionStorage.setItem('phone.finish', tone);
      sessionStorage.setItem('phone.price', capacity);
    } catch { /* The current page still works without storage. */ }
  };
}

const patterns = {
  call: ['Two long pulses for an incoming call.', [1, .1, 1, 1, .1, 1]],
  message: ['A quick double flash for a new message.', [1, .1, 1, .1, 1]],
  timer: ['A slow fade as your timer runs out.', [1, .08, .08, 1]]
};
const demo = document.querySelector('.demo');
const waveHost = document.querySelector('#design .copy, #explore .viewer-info');
if (waveHost) {
  waveHost.insertAdjacentHTML('beforeend', `
    <div class="wave">
      <canvas aria-hidden="true"></canvas>
      <input type="range" aria-label="Synth wave position" value="50">
      <button type="button" aria-label="Pause wave"></button>
    </div>`);
  const canvas = waveHost.querySelector('canvas');
  const slider = waveHost.querySelector('input');
  const playback = waveHost.querySelector('.wave button');
  const ctx = canvas.getContext('2d');
  const ripples = [];
  const offsets = new Float32Array(161);
  let frame;
  let paused = reducedMotion.matches;
  let time = 0;
  let last = 0;
  function draw(now) {
    if (!paused && last) time += Math.min(64, now - last) / 1000;
    last = now;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const center = .5 + .09 * Math.sin(time * .8);
    const swell = .29 + .07 * Math.sin(time * 1.6);
    while (ripples.length && time - ripples[0].start >= 1.6) ripples.shift();
    offsets.fill(0);
    for (const {position, start} of ripples) {
      const age = time - start;
      const strength = 2.5 * (1 - age / 1.6) ** 2;
      for (let i = 0; i <= 160; i++) {
        const distance = Math.abs(i / 160 - position) - age * .36;
        offsets[i] += strength * Math.cos(distance * 44) * Math.exp(-95 * distance ** 2);
      }
    }
    ctx.clearRect(0, 0, w, h);
    for (let layer = 9; layer >= 0; layer--) {
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const d = i / 160 - center;
        const amplitude = Math.exp(-10 * d * d) * swell;
        const phase = d * ((demo ? 23 : 29) + layer * 1.25) - time * 2 + layer * .11 * Math.sin(time);
        const lift = .32 * Math.tanh(offsets[i]);
        const y = Math.sin(phase + lift * 4) * amplitude * (1 - Math.abs(lift) * 1.6) - lift;
        ctx.lineTo(i / 160 * w, h * (.5 + y * (1 - layer * .055)));
      }
      ctx.strokeStyle = layer ? '#ff65245c' : '#ff7738';
      ctx.lineWidth = layer ? 1 : 1.8;
      ctx.stroke();
    }
    if (slider.matches(':focus-visible') || paused) {
      ctx.beginPath();
      ctx.arc(w * slider.valueAsNumber / 100, h / 2, 4, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
    }
    if (!paused) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    playback.setAttribute('aria-label', paused ? 'Play wave' : 'Pause wave');
    draw(performance.now());
  }
  new ResizeObserver(() => {
    canvas.width = canvas.clientWidth * devicePixelRatio;
    canvas.height = canvas.clientHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    refresh();
  }).observe(canvas);
  function disturb(position) {
    if (paused) return refresh();
    ripples.push({position, start: time});
  }
  slider.onpointerdown = event => {
    if (event.button === 0) disturb(event.offsetX / slider.clientWidth);
  };
  slider.oninput = () => {
    if (slider.matches(':focus-visible')) disturb(slider.valueAsNumber / 100);
    else if (paused) refresh();
  };
  playback.onclick = () => {
    paused = !paused;
    refresh();
  };
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    refresh();
  });
}
const signals = document.querySelectorAll('[data-pattern]');
let pulse;
for (const button of signals) {
  button.onclick = () => {
    signals.forEach(item => item.setAttribute('aria-pressed', item === button));
    const [caption, levels] = patterns[button.dataset.pattern];
    document.querySelector('.caption').textContent = caption;
    pulse?.cancel();
    if (!reducedMotion.matches) {
      pulse = demo.animate(levels.map(value => ({'--lit': String(value)})), {
        duration: button.dataset.pattern === 'message' ? 1100 : 2600
      });
    }
  };
}
