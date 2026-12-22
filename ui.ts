/** Site-wide behaviour. No dependencies; everything still reads and works without it. */
const $$ = <T extends Element>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

// Reveals. The observer adds .in once, then lets go.
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    seen.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
$$('[data-reveal], [data-unwrap], [data-draw]').forEach((el) => seen.observe(el));

// Header shadow and the contact dock.
const dock = document.querySelector<HTMLElement>('[data-dock]');
const hero = document.querySelector<HTMLElement>('[data-hero]');
const header = document.querySelector<HTMLElement>('header.site');
const quiet = new Set<Element>();
const update = () => {
  document.documentElement.classList.toggle('scrolled', scrollY > 8);
  if (hero) {
    // How far through the held opening we are, and whether the photo has left the header behind.
    const held = hero.offsetHeight - innerHeight;
    hero.style.setProperty('--p', held > 0 ? Math.min(1, Math.max(0, scrollY / held)).toFixed(4) : '0');
    document.documentElement.classList.toggle('past-hero', scrollY > Math.max(0, held) + (header?.offsetHeight ?? 0) * 0.5);
  }
  dock?.classList.toggle('show', scrollY > innerHeight * 0.7 && quiet.size === 0);
};
const quietZone = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? quiet.add(e.target) : quiet.delete(e.target);
  update();
});
$$('[data-quiet], footer').forEach((el) => quietZone.observe(el));
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();

// Mobile menu. <dialog> gives us the focus trap, Escape and focus return.
const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
document.querySelector('[data-menu-open]')?.addEventListener('click', () => {
  menu?.showModal();
  document.documentElement.style.overflow = 'hidden';
});
document.querySelector('[data-menu-close]')?.addEventListener('click', () => menu?.close());
menu?.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
matchMedia('(min-width: 64rem)').addEventListener('change', (e) => { if (e.matches) menu?.close(); });

// Openings line: shown only up to and including its last valid day, Toronto time.
$$<HTMLElement>('[data-until]').forEach((el) => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
  el.hidden = !(el.dataset.until && today <= el.dataset.until);
});

// Quote starter: carries "from" and "to" into the form without putting them in the URL.
$$<HTMLFormElement>('[data-quote-starter]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const [from, to] = $$<HTMLInputElement>('input', form).map((i) => i.value.trim());
    try {
      const saved = JSON.parse(sessionStorage.getItem('grd-quote-draft') ?? '{}');
      sessionStorage.setItem('grd-quote-draft', JSON.stringify({ ...saved, ...(from && { from }), ...(to && { to }) }));
    } catch { /* storage blocked: the form simply starts empty */ }
    location.href = '/quote/';
  });
});
