// Landing page animations: start-up terminal, title decode, typed tagline and the animated Singapore skyline
(() => {
  const hero = document.getElementById('hero');
  const canvas = document.getElementById('hero-canvas');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── TITLE AND TAGLINE ──────────────────────
  const GLYPHS = '01#/<>_%$+=';

  // Shows random symbols that settle into the real word, left to right
  function decodeWord(el, delay) {
    const text = el.dataset.text;
    if (el.dataset.decoding) return;
    el.dataset.decoding = '1';
    setTimeout(() => {
      el.style.width = `${el.offsetWidth}px`; // stops the title from shifting while the symbols change
      const start = performance.now();
      const timer = setInterval(() => {
        const settled = Math.floor((performance.now() - start) / 75);
        el.textContent = [...text]
          .map((char, i) => (i < settled ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('');
        if (settled >= text.length) {
          clearInterval(timer);
          el.style.width = '';
          delete el.dataset.decoding;
        }
      }, 45);
    }, delay);
  }

  function typeTagline(delay) {
    const sub = document.querySelector('.hero-sub');
    const text = sub.textContent.trim();
    // The untyped part keeps its space, so the buttons below don't move
    sub.innerHTML = '<span></span><i class="hero-cursor"></i><span class="hero-untyped"></span>';
    const [typed, , untyped] = sub.children;
    untyped.textContent = text;

    let count = 0;
    setTimeout(() => {
      const timer = setInterval(() => {
        count += 1;
        typed.textContent = text.slice(0, count);
        untyped.textContent = text.slice(count);
        if (count >= text.length) clearInterval(timer);
      }, 28);
    }, delay);
  }

  function startHero() {
    document.body.classList.remove('booting');
    if (!reduceMotion) {
      document.querySelectorAll('.hw').forEach((el, i) => decodeWord(el, 350 + i * 230));
      typeTagline(1400);
    }
    startScene();
  }

  // ── START-UP TERMINAL ──────────────────────
  // Plays once per browser tab. Any click or key skips it.
  function bootAlreadySeen() {
    try {
      const seen = sessionStorage.getItem('booted');
      sessionStorage.setItem('booted', '1');
      return Boolean(seen);
    } catch {
      return false;
    }
  }

  function playBoot() {
    const lines = [
      ['POWER', 'OK'],
      ['LOCATION', 'SINGAPORE'],
      ['EXPERIENCE', `${experience.length} RECORDS`],
      ['PROJECTS', `${projects.length} RECORDS`],
    ];
    const boot = document.createElement('div');
    boot.id = 'boot';
    boot.innerHTML = `
      <div class="boot-screen">
        <div class="boot-title">HARLEY.DEV // PERSONAL TERMINAL</div>
        ${lines.map(([name, value], i) => `
          <div class="boot-line" style="animation-delay:${0.3 + i * 0.28}s">
            <span>&gt; ${name}</span><i></i><b>${value}</b>
          </div>`).join('')}
        <div class="boot-bar"><div></div></div>
        <div class="boot-line boot-welcome" style="animation-delay:1.75s">WELCOME, VISITOR<span class="hero-cursor"></span></div>
      </div>
      <div class="boot-skip">CLICK OR PRESS ANY KEY TO SKIP</div>`;
    document.body.append(boot);
    document.body.classList.add('booting');

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      document.removeEventListener('keydown', finish);
      boot.classList.add('off');
      setTimeout(() => {
        boot.remove();
        startHero();
      }, 380);
    }
    const timer = setTimeout(finish, 2500);
    boot.addEventListener('click', finish);
    document.addEventListener('keydown', finish);
  }

  // ── SKYLINE SCENE ──────────────────────────
  const ctx = canvas.getContext('2d');
  const BLUE = '0,183,255';
  const CITY_FILL = '#020a28';

  let w = 0;
  let h = 0;
  let horizon = 0;
  let unit = 0;          // height of the tallest landmark
  let city = null;       // the buildings, drawn once per resize
  let beacons = [];      // blinking rooftop lights
  let windows = [];      // windows that switch on and off
  let traffic = [];
  const EDGE = 40;       // extra city drawn past both sides, so tilting never shows a gap
  let dust = [];
  let pointer = 0;       // -1 (left) to 1 (right)
  let drift = 0;         // smoothed pointer
  let lean = 0;          // phone tilted up or down, -1 to 1
  let surge = 0;         // extra energy after a shake, fades from 1 to 0
  let gridOffset = 0;
  let sceneStart = 0;
  let frame = 0;

  // How far each layer moves with the mouse or a tilted phone. Nearer layers move more.
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const shift = isTouch
    ? { city: 26, traffic: 46, dust: 70, grid: 90 }
    : { city: 10, traffic: 0, dust: 0, grid: 40 };

  // Repeatable random numbers, so the city keeps its shape when the window is resized
  function seeded(seed) {
    return () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  function outline(c, points, alpha = 0.55) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = CITY_FILL;
    c.fill();
    c.strokeStyle = `rgba(${BLUE},${alpha})`;
    c.stroke();
  }

  function drawTower(c, x, width, height, rand) {
    outline(c, [[x, horizon], [x, horizon - height], [x + width, horizon - height], [x + width, horizon]], 0.35);
    const gap = Math.max(6, unit * 0.045);
    for (let wy = horizon - height + gap; wy < horizon - gap; wy += gap) {
      for (let wx = x + gap * 0.7; wx < x + width - gap * 0.6; wx += gap) {
        const lit = rand();
        if (lit > 0.45) continue;
        c.fillStyle = `rgba(${BLUE},${0.12 + lit})`;
        c.fillRect(wx, wy, gap * 0.35, gap * 0.35);
        if (lit < 0.03) windows.push({ x: wx, y: wy, size: gap * 0.35, phase: rand() * 9 });
      }
    }
  }

  // Marina Bay Sands: three splayed towers under one long deck
  function drawMarinaBaySands(c, x) {
    const height = unit * 0.82;
    const top = horizon - height;
    for (let i = 0; i < 3; i += 1) {
      const cx = x + (i - 1) * unit * 0.4;
      outline(c, [
        [cx - unit * 0.15, horizon], [cx - unit * 0.075, top],
        [cx + unit * 0.075, top], [cx + unit * 0.12, horizon],
      ], 0.75);
      c.strokeStyle = `rgba(${BLUE},0.22)`;
      for (let row = 1; row < 14; row += 1) {
        const p = row / 14;
        const y = top + height * p;
        c.beginPath();
        c.moveTo(cx - unit * (0.075 + 0.075 * p), y);
        c.lineTo(cx + unit * (0.075 + 0.045 * p), y);
        c.stroke();
      }
    }
    c.beginPath();
    c.moveTo(x - unit * 0.66, top - unit * 0.07);
    c.quadraticCurveTo(x, top - unit * 0.12, x + unit * 0.62, top - unit * 0.07);
    c.quadraticCurveTo(x + unit * 0.55, top, x + unit * 0.42, top);
    c.lineTo(x - unit * 0.48, top);
    c.quadraticCurveTo(x - unit * 0.6, top - unit * 0.01, x - unit * 0.66, top - unit * 0.07);
    c.fillStyle = CITY_FILL;
    c.fill();
    c.strokeStyle = `rgba(${BLUE},0.95)`;
    c.stroke();
    beacons.push({ x: x - unit * 0.66, y: top - unit * 0.07 }, { x: x + unit * 0.62, y: top - unit * 0.07 });
  }

  // Gardens by the Bay Supertrees
  function drawSupertree(c, x, height) {
    const top = horizon - height;
    const spread = height * 0.36;
    c.strokeStyle = `rgba(${BLUE},0.6)`;
    for (let i = -5; i <= 5; i += 1) {
      const p = i / 5;
      c.beginPath();
      c.moveTo(x + p * height * 0.06, horizon);
      c.quadraticCurveTo(x + p * height * 0.03, top + height * 0.25, x + p * spread, top);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(x, top, spread, height * 0.06, 0, 0, Math.PI * 2);
    c.stroke();
  }

  function flyerCentre() {
    const radius = unit * 0.42;
    return { x: w * (w < 700 ? 0.8 : 0.79), y: horizon - radius - unit * 0.12, radius };
  }

  function buildCity(ratio) {
    beacons = [];
    windows = [];
    city = document.createElement('canvas');
    city.width = canvas.width + EDGE * 2 * ratio;
    city.height = canvas.height;
    const c = city.getContext('2d');
    c.scale(ratio, ratio);
    c.translate(EDGE, 0);
    c.lineWidth = 1;

    const rand = seeded(270901);
    for (let x = -EDGE; x < w + EDGE;) {
      const width = unit * (0.14 + rand() * 0.16);
      // The business district rises in the middle, lower at both sides
      const middle = Math.max(0, 1 - Math.abs(x / w - 0.52) * 4);
      const height = unit * (0.14 + rand() * 0.2 + middle * (0.15 + rand() * 0.42));
      drawTower(c, x, width, height, rand);
      if (height > unit * 0.62) {
        const mast = x + width / 2;
        c.beginPath();
        c.moveTo(mast, horizon - height);
        c.lineTo(mast, horizon - height - unit * 0.1);
        c.stroke();
        beacons.push({ x: mast, y: horizon - height - unit * 0.1 });
      }
      x += width + unit * rand() * 0.05;
    }

    drawMarinaBaySands(c, w * (w < 700 ? 0.27 : 0.21));
    const trees = w * (w < 700 ? 0.55 : 0.64);
    drawSupertree(c, trees, unit * 0.36);
    drawSupertree(c, trees + unit * 0.24, unit * 0.27);
    drawSupertree(c, trees - unit * 0.22, unit * 0.24);
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    horizon = Math.round(h * 0.8);
    unit = Math.min(h * 0.3, w * 0.36);

    buildCity(ratio);

    const count = w < 700 ? 8 : 16;
    traffic = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: horizon - unit * (0.25 + (i % 4) * 0.2),
      speed: (40 + Math.random() * 70) * (i % 2 ? 1 : -1),
      length: 10 + Math.random() * 22,
    }));
    dust = Array.from({ length: count * 3 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 0.6 + Math.random() * 1.4,
      speed: 5 + Math.random() * 12,
      phase: Math.random() * 6,
    }));
  }

  function drawFlyer(time) {
    const { x, y, radius } = flyerCentre();
    ctx.strokeStyle = `rgba(${BLUE},0.45)`;
    ctx.beginPath();
    ctx.moveTo(x - radius * 0.45, horizon);
    ctx.lineTo(x, y);
    ctx.lineTo(x + radius * 0.45, horizon);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${BLUE},0.8)`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 28; i += 1) {
      const angle = (i / 28) * Math.PI * 2 + time * 0.08;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      ctx.strokeStyle = `rgba(${BLUE},0.16)`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.fillStyle = '#8fdcff';
      ctx.fillRect(px - 1.2, py - 1.2, 2.4, 2.4);
    }
  }

  // Neon floor grid that moves towards the visitor
  function drawGrid() {
    const depth = h - horizon;
    const vanishX = w / 2 - drift * shift.grid;
    const fade = ctx.createLinearGradient(0, horizon, 0, h);
    fade.addColorStop(0, `rgba(${BLUE},0.05)`);
    fade.addColorStop(0.35, `rgba(${BLUE},0.34)`);
    fade.addColorStop(1, `rgba(${BLUE},0.16)`);
    ctx.strokeStyle = fade;
    ctx.beginPath();
    const gap = Math.max(70, w / 16);
    for (let i = -34; i <= 34; i += 1) {
      ctx.moveTo(vanishX + i * gap * 0.16, horizon);
      ctx.lineTo(vanishX + i * gap * 1.7, h);
    }
    for (let i = 0; i < 12; i += 1) {
      const p = ((i + gridOffset) % 12) / 12;
      const y = horizon + depth * p ** 2.4;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  function draw(time, delta) {
    ctx.clearRect(0, 0, w, h);
    drift += (pointer - drift) * Math.min(1, delta * 4);
    surge = Math.max(0, surge - delta * 0.7);
    gridOffset += delta * (0.35 + surge * 5);

    // Glow behind the city
    const glow = ctx.createLinearGradient(0, horizon - unit * 1.3, 0, horizon);
    glow.addColorStop(0, 'rgba(0,90,255,0)');
    glow.addColorStop(1, 'rgba(0,120,255,0.28)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizon - unit * 1.3, w, unit * 1.3);

    // The city rises from the horizon when the page opens
    const rise = reduceMotion ? 1 : 1 - (1 - Math.min(1, time / 1.8)) ** 3;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, horizon);
    ctx.clip();
    ctx.translate(-drift * shift.city, (1 - rise) * unit * 1.1 + Math.max(0, lean) * 8);
    // The wheel stands further back, so it moves less
    ctx.save();
    ctx.translate(drift * shift.city * 0.6, 0);
    drawFlyer(time);
    ctx.restore();
    ctx.drawImage(city, -EDGE, 0, w + EDGE * 2, h);
    windows.forEach(({ x, y, size, phase }) => {
      if (surge < 0.1 && Math.sin(time * 0.9 + phase) < 0.2) return;
      ctx.fillStyle = '#b5e9ff';
      ctx.fillRect(x, y, size, size);
    });
    beacons.forEach(({ x, y }, i) => {
      const pulse = Math.max(0, Math.sin(time * 2.4 + i * 1.7));
      ctx.fillStyle = `rgba(${BLUE},${pulse * 0.3})`;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(210,243,255,${0.25 + pulse * 0.75})`;
      ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
    });
    ctx.restore();

    // Flying traffic
    traffic.forEach(car => {
      car.x += car.speed * delta * (1 + surge * 5);
      if (car.x < -60) car.x = w + 60;
      if (car.x > w + 60) car.x = -60;
      const tail = car.x - Math.sign(car.speed) * car.length;
      const trail = ctx.createLinearGradient(car.x, 0, tail, 0);
      trail.addColorStop(0, `rgba(150,225,255,${0.75 * rise})`);
      trail.addColorStop(1, `rgba(${BLUE},0)`);
      ctx.fillStyle = trail;
      ctx.fillRect(Math.min(car.x, tail) - drift * shift.traffic, car.y, car.length, 1.6);
    });

    drawGrid();
    ctx.fillStyle = `rgba(${BLUE},0.85)`;
    ctx.fillRect(0, horizon, w, 1.5);

    // Glowing dust
    dust.forEach(mote => {
      mote.y -= mote.speed * delta * (1 + surge * 12);
      if (mote.y < -5) mote.y = h + 5;
      ctx.fillStyle = `rgba(120,215,255,${0.15 + 0.3 * Math.abs(Math.sin(time * 0.7 + mote.phase))})`;
      ctx.fillRect(mote.x + Math.sin(time * 0.4 + mote.phase) * 14 - drift * shift.dust, mote.y - lean * shift.dust * 0.6, mote.size, mote.size);
    });
  }

  function startScene() {
    resize();
    sceneStart = performance.now();
    canvas.classList.add('on');

    if (reduceMotion) {
      draw(0, 0);
      new ResizeObserver(() => { resize(); draw(0, 0); }).observe(hero);
      return;
    }

    let last = sceneStart;
    function loop(now) {
      const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      draw(Math.max(0, (now - sceneStart) / 1000), delta);
      frame = requestAnimationFrame(loop);
    }

    new ResizeObserver(() => {
      if (hero.clientWidth !== w || hero.clientHeight !== h) resize();
    }).observe(hero);

    // Only animate while the landing page is on screen
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    }).observe(hero);

    if (!isTouch) {
      window.addEventListener('pointermove', e => {
        pointer = (e.clientX / window.innerWidth) * 2 - 1;
      }, { passive: true });
    }

    // Sent by motion.js on phones
    window.addEventListener('phonetilt', e => {
      pointer = e.detail.x;
      lean = e.detail.y;
    });
    window.addEventListener('phoneshake', () => {
      surge = 1;
      document.querySelectorAll('.hw').forEach((el, i) => decodeWord(el, i * 90));
    });
  }

  // Links straight to another section (such as #projects) skip the start-up screen
  if (reduceMotion || cur !== 0 || bootAlreadySeen()) startHero();
  else playBoot();
})();
