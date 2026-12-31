(function () {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  let W, H, flakes = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function createFlake(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -20,
      r: Math.random() * 5 + 4.5,
      speed: Math.random() * 0.55 + 0.3,
      drift: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.35 + 0.5,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.012
    };
  }

  const COUNT = Math.min(90, Math.max(40, Math.floor(W / 11)));
  for (let i = 0; i < COUNT; i++) flakes.push(createFlake(true));

  function drawSnowflake(x, y, r, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();

    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const cosA = Math.cos(a), sinA = Math.sin(a);

      ctx.moveTo(0, 0);
      ctx.lineTo(cosA * r, sinA * r);

      const bx = cosA * r * 0.62, by = sinA * r * 0.62, bl = r * 0.34;
      for (const side of [-1, 1]) {
        const ba = a + side * Math.PI / 3;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ba) * bl, by + Math.sin(ba) * bl);
      }

      const tx = cosA * r * 0.84, ty = sinA * r * 0.84, tl = r * 0.19;
      for (const side of [-1, 1]) {
        const ba = a + side * Math.PI / 3;
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + Math.cos(ba) * tl, ty + Math.sin(ba) * tl);
      }
    }

    ctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
    ctx.lineWidth = Math.max(1.2, r * 0.16);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(214, 63, 106, .35)';
    ctx.shadowBlur = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.2, r * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, alpha + 0.15).toFixed(3) + ')';
    ctx.fill();

    ctx.restore();
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.01;

    for (const f of flakes) {
      const alpha = f.alpha * (0.75 + 0.25 * Math.sin(t * 2 + f.phase));
      drawSnowflake(f.x, f.y, f.r, f.rot, alpha);

      f.y += f.speed;
      f.x += f.drift + Math.sin(t + f.phase) * 0.22;
      f.rot += f.rotSpeed;

      if (f.y > H + 20) { f.y = -20; f.x = Math.random() * W; }
      if (f.x > W + 20) f.x = -20;
      if (f.x < -20)   f.x = W + 20;
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

const book        = document.getElementById('book');
const cover       = document.getElementById('cover');
const tapHint     = document.getElementById('tapHint');
const insideRight = document.querySelector('.inside-right');
let opened = false;

const MOBILE_BP = 900;
function isMobile() {
  return window.matchMedia(`(max-width: ${MOBILE_BP}px)`).matches;
}

function fit() {
  const W = book.offsetWidth;
  const H = book.offsetHeight;
  if (!W || !H) return;

  if (!opened) {
    book.style.transform = 'translateX(0px) scale(1)';
    return;
  }

  const margin = isMobile() ? 8 : 16;
  const availW = window.innerWidth  - margin * 2;
  const availH = window.innerHeight - margin * 2;

  if (isMobile()) {
    const s = Math.min(availW / W, availH / H);
    book.style.transform = `translateX(0px) scale(${s})`;
  } else {
    const s = Math.min(1, availW / (2 * W), availH / H);
    const shift = 0.5 * s * W;
    book.style.transform = `translateX(${shift}px) scale(${s})`;
  }
}

function toggleBook() {
  opened = !opened;
  cover.classList.toggle('open', opened);
  book.classList.toggle('opened', opened);
  tapHint.classList.toggle('hidden', opened);
  fit();
}

cover.addEventListener('click', toggleBook);

insideRight.addEventListener('click', (e) => {
  if (isMobile() && opened && !e.target.closest('button')) {
    toggleBook();
  }
});

window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));
fit();

const modal   = document.getElementById('modal');
const giftBtn = document.getElementById('giftBtn');

giftBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  modal.classList.add('open');
});

document.getElementById('closeBtn').addEventListener('click', () => {
  modal.classList.remove('open');
});
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.remove('open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') modal.classList.remove('open');
});