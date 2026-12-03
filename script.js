/* Анимированные буквы в заголовке */
document.querySelectorAll('.split span').forEach((line, li) => {
  const words = line.textContent.split(' ');
  line.textContent = '';
  line.classList.add('line');
  let n = 0;
  words.forEach((w, wi) => {
    const word = document.createElement('span');
    word.className = 'word';
    [...w].forEach(c => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      s.style.animationDelay = (0.15 + li * 0.35 + n++ * 0.03) + 's';
      word.appendChild(s);
    });
    line.appendChild(word);
    if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
  });
});

/* Точечная сетка, которая отталкивается от курсора */
const cv = document.getElementById('bg'), ctx = cv.getContext('2d');
const mouse = { x: -999, y: -999 };
let dots = [], W, H;
const GAP = 38;
function resize() {
  const d = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  dots = [];
  for (let x = GAP / 2; x < W; x += GAP)
    for (let y = GAP / 2; y < H; y += GAP)
      dots.push({ ox: x, oy: y, x, y });
}
addEventListener('resize', resize); resize();

const glow = document.querySelector('.cursor');
addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  glow.style.left = e.clientX + 'px';
  glow.style.top = e.clientY + 'px';
});

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw() {
  ctx.clearRect(0, 0, W, H);
  for (const d of dots) {
    const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
    if (dist < 130 && !still) {
      const f = (130 - dist) / 130;
      d.x += (dx / dist) * f * 4;
      d.y += (dy / dist) * f * 4;
    }
    d.x += (d.ox - d.x) * 0.08;
    d.y += (d.oy - d.y) * 0.08;
    const near = Math.max(0, 1 - dist / 180);
    ctx.fillStyle = near > 0.05
      ? `rgba(242,183,5,${0.25 + near * 0.75})`
      : 'rgba(141,163,150,.22)';
    ctx.beginPath();
    ctx.arc(d.x, d.y, 1.4 + near * 1.8, 0, 6.283);
    ctx.fill();
  }
  requestAnimationFrame(draw);
}
draw();

/* Магнитные кнопки */
document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.35;
    el.style.transform = `translate(${x}px,${y}px)`;
  });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

/* Аккордеон */
document.querySelectorAll('.acc-item').forEach(item =>
  item.addEventListener('click', () => {
    const open = item.classList.contains('open');
    document.querySelectorAll('.acc-item').forEach(i => i.classList.remove('open'));
    if (!open) item.classList.add('open');
  })
);

/* Появление блоков, линия шагов и счётчики */
document.querySelectorAll('.block h2, .lead:not(.hero .lead), .acc, .links').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.dataset.count) countUp(e.target);
    io.unobserve(e.target);
  });
}, { threshold: 0.25 });
document.querySelectorAll('.rv, .steps, [data-count]').forEach(el => io.observe(el));

function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
    else if (to >= 40) el.textContent = to + '+';
  })(t0);
}

document.getElementById('year').textContent = new Date().getFullYear();

/* Почта: копируем адрес по клику, если почтовая программа не настроена */
const mail = document.querySelector('.mail');
if (mail) {
  const address = mail.getAttribute('href').replace('mailto:', '').split('?')[0];

  const hint = document.createElement('p');
  hint.className = 'mail-hint';
  const a = encodeURIComponent(address);
  const providers = [
    ['Gmail', 'https://mail.google.com/mail/?view=cm&to=' + a],
    ['Яндекс Почта', 'https://mail.yandex.ru/compose?to=' + a],
    ['Mail.ru', 'https://e.mail.ru/compose/?To=' + a],
  ];
  hint.innerHTML = '<span>Нажмите на адрес, чтобы скопировать, или откройте письмо в:</span><span class="row">' +
    providers.map(p => '<a target="_blank" rel="noopener" href="' + p[1] + '">' + p[0] + '</a>').join('') + '</span>';
  mail.after(hint);

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = 'Адрес скопирован';
  document.body.appendChild(toast);

  mail.addEventListener('click', async e => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const t = document.createElement('textarea');
      t.value = address; document.body.appendChild(t); t.select();
      document.execCommand('copy'); t.remove();
    }
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  });
}