// Welcome OM — en-tête, menu mobile, parallaxe et prochain cours
{
  const top = document.querySelector('.top');
  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');

  // Menu mobile
  const setMenu = (open) => {
    top.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Parallaxe : on déplace les images plus lentement que la page.
  // Transformations GPU, donc fluide aussi sur iPhone (contrairement à background-attachment: fixed).
  const layers = [...document.querySelectorAll('[data-parallax]')];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;

  const frame = () => {
    queued = false;
    top.classList.toggle('solid', window.scrollY > 40);
    if (still.matches) return;
    const vh = window.innerHeight;
    for (const img of layers) {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > vh + 200) continue;
      // -1 quand le bloc est au-dessus de l'écran, 0 au centre, 1 en dessous
      const p = (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2);
      const amp = parseFloat(img.dataset.parallax) || 0.12;
      img.style.transform = `translate3d(0, ${(-p * box.height * amp).toFixed(1)}px, 0)`;
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  still.addEventListener?.('change', () => { layers.forEach((img) => { img.style.transform = ''; }); queue(); });
  frame();

  // Prochain cours, calculé à l'heure de Luxembourg à partir du planning de la page
  const tz = 'Europe/Luxembourg';
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((x) => [x.type, x.value])
  );
  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const nowMin = today * 1440 + Number(parts.hour) * 60 + Number(parts.minute);
  const week = 7 * 1440;

  const classes = [...document.querySelectorAll('tr[data-day]')].map((tr) => {
    const [h, m] = tr.dataset.start.split(':').map(Number);
    const day = Number(tr.dataset.day);
    if (day === today) tr.classList.add('today');
    return {
      day, h, m,
      name: tr.dataset.name,
      place: tr.closest('[data-lieu]').dataset.lieu,
      wait: ((day * 1440 + h * 60 + m - nowMin) % week + week) % week || week,
    };
  });

  const next = classes.sort((a, b) => a.wait - b.wait)[0];
  const card = document.querySelector('.next');
  if (next && card && today >= 0) {
    const minutesToday = nowMin - today * 1440;
    const days = Math.floor((minutesToday + next.wait) / 1440);
    let when = days === 0 ? 'Aujourd’hui' : days === 1 ? 'Demain' : '';
    if (!when) {
      const date = new Date(Date.now() + days * 86400000);
      when = new Intl.DateTimeFormat('fr-FR', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(date);
      when = when.charAt(0).toUpperCase() + when.slice(1);
    }
    const time = `${next.h}h${String(next.m).padStart(2, '0')}`;
    card.querySelector('.next-when').textContent = `${when}, ${time}`;
    card.querySelector('.next-what').textContent = `${next.name} · ${next.place}`;
    card.hidden = false;
  }

  // Année du pied de page
  const year = document.getElementById('annee');
  if (year) year.textContent = new Date().getFullYear();
}
