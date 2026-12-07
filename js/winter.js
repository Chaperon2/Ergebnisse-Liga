const preference = 'strikeclub-winter-snow';
const berlinDate = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Berlin', month: 'numeric', day: 'numeric' });
const date = Object.fromEntries(berlinDate.formatToParts(new Date()).map(({ type, value }) => [type, Number(value)]));
if ([12, 1, 2].includes(date.month)) showWinter(date.month === 12 || (date.month === 1 && date.day <= 6));

function node(tag, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  return element;
}

function makeSnow() {
  const snow = node('div', 'strike-winter-snow');
  const shapes = ['❄', '❅', '❆', '❄', '·'];
  for (let i = 0; i < 58; i++) {
    const depth = i % 3;
    const flake = node('span', depth === 2 ? 'strike-winter-near' : '');
    const duration = 13 + (2 - depth) * 5 + (i % 7);
    const drift = ((i % 9) - 4) * 0.9;
    const turn = i % 2 ? 80 + depth * 20 : -80 - depth * 20;
    flake.textContent = shapes[i % shapes.length];
    flake.style.setProperty('--snow-x', `${(i * 43.3 + 5) % 100}%`);
    flake.style.setProperty('--snow-size', `${0.62 + depth * 0.28 + (i % 4) * 0.11}rem`);
    flake.style.setProperty('--snow-opacity', String(0.7 + depth * 0.14));
    flake.style.setProperty('--snow-time', `${duration}s`);
    flake.style.setProperty('--snow-delay', `${-(i * 5.37 % duration)}s`);
    flake.style.setProperty('--snow-drift', `${drift}rem`);
    flake.style.setProperty('--snow-crosswind', `${drift * -0.65}rem`);
    flake.style.setProperty('--snow-turn', `${turn}deg`);
    flake.style.setProperty('--snow-reverse', `${turn * -0.62}deg`);
    snow.append(flake);
  }
  return snow;
}

function makeLights() {
  const lights = node('div', 'strike-winter-lights');
  const colors = ['#e45349', '#ffbd55', '#55b77d', '#70b4ff', '#ffd77e'];
  for (let i = 0; i < 31; i++) {
    const wire = node('span', 'strike-winter-wire');
    const bulb = node('i', 'strike-winter-bulb');
    bulb.style.setProperty('--bulb-color', colors[i % colors.length]);
    bulb.style.setProperty('--bulb-angle', `${i % 2 ? 14 : -11}deg`);
    bulb.style.setProperty('--bulb-time', `${2.8 + (i % 6) * 0.67}s`);
    bulb.style.setProperty('--bulb-delay', `${-(i * 1.53 % 6)}s`);
    wire.append(bulb);
    lights.append(wire);
  }
  return lights;
}

function makeSparkles(festive) {
  const sparkles = node('div', 'strike-winter-sparkles');
  for (let i = 0; i < 8; i++) {
    const sparkle = node('span');
    const edge = 2 + i % 5;
    sparkle.textContent = i % 3 === 0 ? '✧' : '✦';
    sparkle.style.setProperty('--spark-color', festive ? '#f6cd78' : '#f5fbff');
    sparkle.style.setProperty('--spark-x', `${i % 2 ? edge : 100 - edge}%`);
    sparkle.style.setProperty('--spark-y', `${11 + (i * 21) % 79}%`);
    sparkle.style.setProperty('--spark-delay', `${-(i * 1.16 % 5.7)}s`);
    sparkles.append(sparkle);
  }
  return sparkles;
}

function showWinter(festive) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = node('div', 'strike-winter-overlay');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.append(overlay);
  if (getComputedStyle(overlay).position !== 'fixed') {
    overlay.remove();
    return;
  }
  const toggle = node('button', 'strike-winter-toggle');
  toggle.type = 'button';
  const icon = node('span');
  icon.textContent = '❄';
  icon.setAttribute('aria-hidden', 'true');
  const text = node('span');
  text.textContent = 'Winterdeko';
  toggle.append(icon, text);

  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch { /* optional preference */ }
  let lightsAdded = false;
  let snow = null;

  function update() {
    overlay.hidden = !enabled;
    if (enabled && festive && !lightsAdded) {
      overlay.append(makeLights(), node('i', 'strike-winter-ornament'), node('i', 'strike-winter-ornament'));
      lightsAdded = true;
    }
    if (enabled && !reducedMotion.matches && !snow) {
      snow = makeSnow();
      overlay.append(snow, makeSparkles(festive));
    }
    if (snow) snow.hidden = reducedMotion.matches;
    toggle.hidden = reducedMotion.matches && !festive;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Winterdeko ausschalten' : 'Winterdeko einschalten';
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch { /* optional preference */ }
    update();
  });
  reducedMotion.addEventListener('change', update);
  document.body.append(toggle);
  update();
}
