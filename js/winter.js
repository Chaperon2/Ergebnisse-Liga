const settingsUrl = 'https://firestore.googleapis.com/v1/projects/liga-velten/databases/(default)/documents/publicConfig/winterDecoration';
const berlinDate = new Intl.DateTimeFormat('en', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric',
});

const { year, month, day } = Object.fromEntries(berlinDate.formatToParts(new Date())
  .map(({ type, value }) => [type, Number(value)]));

if ([12, 1, 2].includes(month)) {
  const winterYear = month === 12 ? year : year - 1;
  const festive = month === 12 || (month === 1 && day <= 6);
  startWinter(winterYear, festive).catch(() => {
    // A settings or stylesheet outage must not affect the rest of the site.
  });
}

async function startWinter(winterYear, festive) {
  const field = `y${winterYear}`;
  const response = await fetch(`${settingsUrl}?mask.fieldPaths=${field}`, {
    cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(6000),
  });
  if (!response.ok && response.status !== 404) return;
  const fields = response.ok ? (await response.json()).fields : undefined;
  const enabled = fields?.[field]?.booleanValue ?? (winterYear === 2026);
  if (enabled !== true) return;

  await loadWinterStyles();
  document.body.append(makeSnow());
  if (festive) placeGarland(makeGarland());
}

function node(tag, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  return element;
}

function loadWinterStyles() {
  const href = new URL('../css/winter.css?v=2026-12-08', import.meta.url).href;
  const link = document.querySelector('link[href*="css/winter.css"]') ?? node('link');
  if (link.href === href && link.sheet) return Promise.resolve();

  return new Promise((resolve, reject) => {
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', reject, { once: true });
    link.rel = 'stylesheet';
    link.href = href;
    if (!link.isConnected) document.head.append(link);
  });
}

function makeSnow() {
  const snow = node('div', 'strike-winter-weather');
  snow.setAttribute('aria-hidden', 'true');
  const shapes = ['❄', '❅', '❆', '❄', '•'];
  for (let i = 0; i < 44; i++) {
    const depth = i % 3;
    const flake = node('span', depth === 2 ? 'strike-winter-near' : '');
    const duration = 17 + (2 - depth) * 5 + (i % 7);
    const drift = ((i % 9) - 4) * 0.8;
    const turn = i % 2 ? 80 + depth * 20 : -80 - depth * 20;
    flake.textContent = shapes[i % shapes.length];
    flake.style.setProperty('--snow-x', `${(i * 43.3 + 5) % 100}%`);
    flake.style.setProperty('--snow-size', `${0.62 + depth * 0.22 + (i % 4) * 0.08}rem`);
    flake.style.setProperty('--snow-opacity', String([0.3, 0.43, 0.59][depth]));
    flake.style.setProperty('--snow-time', `${duration}s`);
    flake.style.setProperty('--snow-delay', `${-(i * 5.37 % duration)}s`);
    flake.style.setProperty('--snow-drift', `${drift}rem`);
    flake.style.setProperty('--snow-crosswind', `${drift * -0.65}rem`);
    flake.style.setProperty('--snow-turn', `${turn}deg`);
    snow.append(flake);
  }
  return snow;
}

function makeGarland() {
  const ribbon = node('div', 'strike-winter-garland');
  ribbon.setAttribute('aria-hidden', 'true');
  const lights = node('div', 'strike-winter-lights');
  const colors = ['#e45349', '#ffbd55', '#55b77d', '#70b4ff', '#ffd77e'];
  for (let i = 0; i < 27; i++) {
    const wire = node('span', 'strike-winter-wire');
    const bulb = node('i', 'strike-winter-bulb');
    bulb.style.setProperty('--bulb-color', colors[i % colors.length]);
    bulb.style.setProperty('--bulb-time', `${3.4 + (i % 6) * 0.7}s`);
    bulb.style.setProperty('--bulb-delay', `${-(i * 1.53 % 6)}s`);
    wire.append(bulb);
    lights.append(wire);
  }

  const star = node('span', 'strike-winter-star');
  star.textContent = '★︎';
  ribbon.append(
    lights, star,
    node('i', 'strike-winter-ornament strike-winter-ornament-left'),
    node('i', 'strike-winter-ornament strike-winter-ornament-right'),
    node('i', 'strike-winter-pine strike-winter-pine-left'),
    node('i', 'strike-winter-pine strike-winter-pine-right'),
  );
  return ribbon;
}

function placeGarland(ribbon) {
  function place() {
    const spacer = document.querySelector('.club-event-spacer');
    if (spacer) {
      if (spacer.nextElementSibling !== ribbon) spacer.after(ribbon);
    } else if (document.body.firstElementChild !== ribbon) {
      document.body.prepend(ribbon);
    }
  }

  place();
  // The event module can replace its banner and spacer as the next event changes.
  new MutationObserver(place).observe(document.body, { childList: true });
}
