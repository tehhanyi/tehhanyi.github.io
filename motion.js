// Phone motion effects: tilt, compass and shake.
// If the browser needs permission (iPhones do), a "Turn on motion" button asks for it. Otherwise it starts on its own.
// Sensor readings stay on the page; nothing is saved or sent.
(() => {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isTouch || typeof DeviceOrientationEvent === 'undefined') return;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const buzz = pattern => navigator.vibrate?.(pattern); // Android only; iPhones ignore it

  // A light tap on the main controls
  document.addEventListener('click', e => {
    if (e.target.closest('.rnav-item, .pip-tab, .exp-job-header, .exp-back, .hero-btn')) buzz(10);
  });

  if (reduceMotion) return;

  const RAD = Math.PI / 180;
  const compass = document.getElementById('compass');
  const compassTrack = document.getElementById('compass-track');
  const compassText = document.getElementById('compass-text');
  const motionButton = document.getElementById('motion-btn');

  // ── TILT ───────────────────────────────────
  // How the phone is held when the page opens counts as level. That resting
  // position follows slowly, so the screen settles again after the visitor moves.
  const FULL_TILT = 0.4; // about 24 degrees
  let rest = null;
  const target = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let tiltedElements = [];

  function readTilt({ beta, gamma }) {
    if (beta === null || gamma === null) return;
    // Direction of gravity across the screen. Unlike raw angles, it doesn't jump when the phone is upright.
    const downX = Math.cos(beta * RAD) * Math.sin(gamma * RAD);
    const downY = -Math.sin(beta * RAD);
    const turned = (screen.orientation?.angle ?? 0) * RAD;
    const x = downX * Math.cos(turned) - downY * Math.sin(turned);
    const y = downX * Math.sin(turned) + downY * Math.cos(turned);

    if (!rest) rest = { x, y };
    rest.x += (x - rest.x) * 0.008;
    rest.y += (y - rest.y) * 0.008;
    target.x = clamp((x - rest.x) / FULL_TILT, -1, 1);
    target.y = clamp((y - rest.y) / FULL_TILT, -1, 1);
  }

  // Only the section on screen is tilted, which keeps scrolling smooth
  function elementsFor(section) {
    if (section === 'about') return document.querySelectorAll('.pip-device');
    if (section === 'experience') return document.querySelectorAll('.exp-grid');
    if (section === 'projects') return document.querySelectorAll('.proj-card');
    return document.querySelectorAll('.hero-body');
  }

  // ── COMPASS ────────────────────────────────
  const PX_PER_DEGREE = 2.4;
  const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  let headingTarget = null;
  let heading = 0;

  function buildCompass() {
    // Two full turns, so the strip never runs out while wrapping past north
    let html = '';
    for (let degree = 0; degree < 1080; degree += 15) {
      const label = degree % 45 === 0 ? POINTS[(degree / 45) % 8] : '';
      html += `<i class="${label ? 'major' : ''}" style="left:${degree * PX_PER_DEGREE}px">${label}</i>`;
    }
    compassTrack.innerHTML = html;
  }

  // Works for a phone lying flat or held upright
  function headingFromAngles({ alpha, beta, gamma }) {
    const a = alpha * RAD;
    const b = beta * RAD;
    const g = gamma * RAD;
    const east = -Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
    const north = Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
    return (Math.atan2(east, north) / RAD + 360) % 360;
  }

  function readHeading(e) {
    let value = null;
    if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) value = e.webkitCompassHeading;
    else if (e.absolute && e.alpha !== null && e.beta !== null && e.gamma !== null) value = headingFromAngles(e);
    if (value === null) return;

    value = (value + (screen.orientation?.angle ?? 0)) % 360;
    if (headingTarget === null) {
      heading = value;
      motionButton.hidden = true;
      compass.hidden = false;
    }
    headingTarget = value;
  }

  // ── SHAKE ──────────────────────────────────
  let hits = [];
  let lastShake = 0;

  function readShake({ acceleration }) {
    if (!acceleration || acceleration.x === null) return;
    const force = Math.hypot(acceleration.x, acceleration.y, acceleration.z);
    if (force < 14) return;
    const now = performance.now();
    // Three strong movements within a second count as a shake, so walking or a bump doesn't
    hits = hits.filter(time => now - time < 1000);
    if (!hits.length || now - hits[hits.length - 1] > 90) hits.push(now);
    if (hits.length < 3 || now - lastShake < 2500) return;
    lastShake = now;
    hits = [];
    shake();
  }

  function shake() {
    buzz([30, 40, 70]);
    document.body.classList.add('shaken');
    setTimeout(() => document.body.classList.remove('shaken'), 700);
    window.dispatchEvent(new Event('phoneshake'));
    // On Projects, a shake picks another project at random
    if (sectionNames[cur] === 'projects') {
      projStep(1 + Math.floor(Math.random() * (projectCount - 1)), true);
    }
  }

  // ── DRAWING ────────────────────────────────
  let shownSection = null;
  let frame = 0;

  function draw() {
    frame = requestAnimationFrame(draw);

    const section = sectionNames[cur];
    if (section !== shownSection) {
      tiltedElements.forEach(el => { el.style.removeProperty('--tilt-x'); el.style.removeProperty('--tilt-y'); });
      tiltedElements = [...elementsFor(section)];
      shownSection = section;
      tilt.x += 0.01; // makes sure the new section is drawn once
    }

    const stepX = (target.x - tilt.x) * 0.12;
    const stepY = (target.y - tilt.y) * 0.12;
    if (Math.abs(stepX) + Math.abs(stepY) > 0.0006) {
      tilt.x += stepX;
      tilt.y += stepY;
      tiltedElements.forEach(el => {
        el.style.setProperty('--tilt-x', tilt.x.toFixed(3));
        el.style.setProperty('--tilt-y', tilt.y.toFixed(3));
      });
      window.dispatchEvent(new CustomEvent('phonetilt', { detail: tilt }));
    }

    if (headingTarget !== null && section === 'hero') {
      const turn = ((headingTarget - heading + 540) % 360) - 180; // shortest way round
      heading = (heading + turn * 0.14 + 360) % 360;
      compassTrack.style.transform = `translateX(${-(heading + 360) * PX_PER_DEGREE}px)`;
      const rounded = Math.round(heading) % 360;
      compassText.textContent = `${String(rounded).padStart(3, '0')}° ${POINTS[Math.round(rounded / 45) % 8]}`;
    }
  }

  function start() {
    document.body.classList.add('motion-on');
    buildCompass();
    window.addEventListener('deviceorientation', e => { readTilt(e); readHeading(e); });
    window.addEventListener('deviceorientationabsolute', readHeading);
    window.addEventListener('devicemotion', readShake);
    screen.orientation?.addEventListener?.('change', () => { rest = null; });
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(frame);
      rest = null;
      if (!document.hidden) draw();
    });
    draw();
  }

  // ── PERMISSION ─────────────────────────────
  async function askPermission() {
    const requests = [DeviceOrientationEvent.requestPermission(true)]; // true includes the compass
    if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
      requests.push(DeviceMotionEvent.requestPermission());
    }
    const answers = await Promise.all(requests);
    return answers.every(answer => answer === 'granted');
  }

  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    // Asking without a tap only works if motion is already allowed. Otherwise, show the button.
    askPermission()
      .then(granted => { if (granted) start(); })
      .catch(() => { motionButton.hidden = false; });
    motionButton.addEventListener('click', async () => {
      let granted = false;
      try { granted = await askPermission(); } catch { /* the browser refused to ask */ }
      motionButton.hidden = true;
      if (granted) start();
    });
  } else {
    start();
  }
})();
