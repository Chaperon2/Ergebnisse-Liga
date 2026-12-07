const month = Number(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Berlin', month: 'numeric' }).format(new Date()));
if ([12, 1, 2].includes(month)) showWinter();

function showWinter() {
  document.documentElement.classList.add('strike-winter');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.className = 'strike-winter-snow';
  layer.setAttribute('aria-hidden', 'true');
  const toggle = document.createElement('button');
  toggle.className = 'strike-winter-toggle';
  toggle.type = 'button';
  const icon = document.createElement('span');
  icon.textContent = '❄';
  icon.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.textContent = 'Schnee';
  toggle.append(icon, label);
  let enabled = true;
  try { enabled = localStorage.getItem('strikeclub-winter-snow') !== 'off'; } catch { /* optional preference */ }

  function update() {
    if (enabled && !reducedMotion.matches && !layer.childElementCount) {
      const flakes = ['❄', '❅', '❆', '•'];
      for (let i = 0; i < 30; i++) {
        const flake = document.createElement('span');
        flake.textContent = flakes[i % flakes.length];
        flake.style.setProperty('--snow-x', `${(i * 43.3) % 100}%`);
        flake.style.setProperty('--snow-size', `${0.45 + (i % 5) * 0.17}rem`);
        flake.style.setProperty('--snow-time', `${11 + (i % 7) * 2.4}s`);
        flake.style.setProperty('--snow-delay', `${-(i * 4.17) % 22}s`);
        flake.style.setProperty('--snow-drift', `${(i % 5 - 2) * 1.1}rem`);
        flake.style.setProperty('--snow-turn', `${i % 2 ? 110 : -90}deg`);
        flake.style.setProperty('--snow-opacity', `${0.3 + (i % 6) * 0.08}`);
        layer.append(flake);
      }
    }
    layer.hidden = !enabled || reducedMotion.matches;
    toggle.hidden = reducedMotion.matches;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Schnee ausschalten' : 'Schnee einschalten';
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem('strikeclub-winter-snow', enabled ? 'on' : 'off'); } catch { /* optional preference */ }
    update();
  });
  reducedMotion.addEventListener('change', update);
  document.body.append(layer, toggle);
  update();
}
