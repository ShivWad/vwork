import { contact, videos } from './config.js?v=3';
import Lenis from './vendor/lenis.js?v=3';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const press = (buttons, on) => buttons.forEach(b => b.setAttribute('aria-pressed', b === on));

/* Smooth wheel scrolling and menu jumps. Touch keeps the phone's own scrolling; reduced motion turns it off. */
const glide = reduced ? null : new Lenis({ autoRaf: true, lerp: 0.09, anchors: true, prevent: node => node.nodeName === 'TEXTAREA' });

/* Hero: runs once through every form, then stays put. Any choice stops the tour. */
const hero = $('.hero'), kit = $$('.kit button');
import('./hero.js?v=3').then(({ startHero }) => {
  const scene = startHero({ hero, canvas: $('.hero__canvas'), stage: $('.hero__stage'), reduced });
  let timer;
  const pick = b => { press(kit, b); scene.show(b.dataset.form); };
  kit.forEach(b => b.addEventListener('click', () => { clearTimeout(timer); pick(b); }));
  // Coming back to the very top always brings the name back.
  let left = false;
  addEventListener('scroll', () => {
    if (scrollY > 150) left = true;
    else if (left && scrollY < 2) { left = false; clearTimeout(timer); pick(kit[0]); }
  }, { passive: true });
  if (!reduced) {
    const tour = i => { timer = setTimeout(() => { pick(kit[i % kit.length]); if (i < kit.length) tour(i + 1); }, i === 1 ? 3400 : 2900); };
    tour(1);
  }
}).catch(err => { console.warn('3D hero unavailable:', err); $('.kit').hidden = true; });

/* Videos play only while on screen, and never against the visitor's wishes. */
const wants = new WeakMap();
const watcher = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  v.dataset.seen = isIntersecting ? '1' : '';
  if (isIntersecting && wants.get(v)) v.play().catch(() => {}); else v.pause();
}), { threshold: 0.25 });
function managed(video, button, noun) {
  wants.set(video, !reduced);
  const paint = () => { const on = !video.paused; button.innerHTML = icon(on ? 'pause' : 'play'); button.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${noun}`); };
  button.addEventListener('click', () => { const go = video.paused; wants.set(video, go); go ? video.play().catch(() => {}) : video.pause(); });
  video.addEventListener('play', paint); video.addEventListener('pause', paint);
  paint(); watcher.observe(video);
}

/* Work: preview clip, live version in place, or a new tab. */
$$('.job').forEach(job => {
  const { url, name } = job.dataset, screen = $('.job__screen', job), video = $('video', job), actions = $('.job__actions', job);
  const pause = Object.assign(document.createElement('button'), { type: 'button', className: 'job__pause' });
  screen.append(pause); managed(video, pause, `${name} preview`);
  const live = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn--yellow btn--small', textContent: 'Try it here' });
  const link = Object.assign(document.createElement('a'), { className: 'btn btn--ink btn--small', href: url, target: '_blank', rel: 'noopener', innerHTML: `Open site ${icon('out')}` });
  link.setAttribute('aria-label', `Open ${name} in a new tab`);
  actions.append(live, link);
  let frame;
  live.addEventListener('click', () => {
    if (frame) { frame.remove(); frame = null; }
    else { frame = Object.assign(document.createElement('iframe'), { src: url, title: `${name}, live`, allow: 'fullscreen' }); screen.append(frame); }
    const on = !!frame;
    video.hidden = pause.hidden = on; on ? video.pause() : wants.get(video) && video.play().catch(() => {});
    screen.classList.toggle('is-live', on); live.textContent = on ? 'Close it' : 'Try it here';
    if (!on) return;
    if (glide) glide.scrollTo(screen, { offset: (screen.offsetHeight - innerHeight) / 2 }); else screen.scrollIntoView({ block: 'center' });
  });
});

/* 3D model: loads when the visitor gets near it. */
const view = $('.threed__view');
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  import('./model.js?v=3').then(({ startModel }) => startModel({ canvas: $('canvas', view), reduced })).then(m => {
    view.classList.add('is-ready');
    const range = $('.cut__range');
    const sync = () => { view.style.setProperty('--x', `${range.value}%`); m.split(range.value / 100); };
    range.addEventListener('input', sync); sync();
    $$('.paint input').forEach(i => { i.addEventListener('change', () => m.paint(i.value)); if (i.checked) m.paint(i.value); });
  }).catch(err => {
    console.warn('3D model unavailable:', err);
    $$('.cut, .cut__range, canvas', view).forEach(n => { n.hidden = true; });
    $('.paint').hidden = true; const note = $('.threed__fallback'), probe = document.createElement('canvas');
    if (probe.getContext('webgl2')) note.textContent = 'The 3D model did not load. Refresh the page to try again.';
    note.hidden = false;
  });
}, { rootMargin: '600px' }).observe(view);

/* Finished films: load on play, one at a time. */
const films = $$('.film');
films.forEach(film => {
  const v = $('video', film), play = $('.film__play', film);
  play.addEventListener('click', () => { play.hidden = true; v.controls = true; v.focus(); v.play().catch(() => { play.hidden = false; v.controls = false; }); });
  v.addEventListener('play', () => films.forEach(f => { if (f !== film) $('video', f).pause(); }));
});

/* Finished videos from config.js */
if (videos.length) {
  const shelf = $('.shelf'); shelf.hidden = false;
  videos.forEach(v => {
    const fig = document.createElement('figure'), cap = document.createElement('figcaption');
    fig.style.setProperty('--ratio', (v.format || '16:9').replace(':', ' / '));
    const m = v.youtube
      ? Object.assign(document.createElement('iframe'), { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}`, title: v.title, loading: 'lazy', allowFullscreen: true })
      : Object.assign(document.createElement('video'), { src: v.src, controls: true, playsInline: true, preload: v.poster ? 'none' : 'metadata' });
    if (v.poster) m.poster = v.poster;
    cap.textContent = v.title; fig.append(m, cap); shelf.append(fig);
  });
}

/* Brief: goes to WhatsApp or email once config.js has them; until then it is copied. */
const form = $('.brief form'), send = $('[type=submit]', form), alt = $('[data-alt]'), status = $('.brief__status');
const wa = contact.whatsapp.replace(/\D/g, ''), mail = contact.email.trim();
send.textContent = wa ? 'Send on WhatsApp' : mail ? 'Send by email' : 'Copy brief';
const message = () => {
  const f = new FormData(form), need = f.getAll('need'), name = f.get('name').trim(), about = f.get('about').trim();
  if (!need.length && !about) return null;
  return [`Hi V Works${name ? `, this is ${name}` : ''}.`, need.length && `I need: ${need.join(', ')}.`, about].filter(Boolean).join('\n');
};
const waUrl = t => `https://wa.me/${wa}?text=${encodeURIComponent(t)}`, mailUrl = t => `mailto:${mail}?subject=${encodeURIComponent('New project')}&body=${encodeURIComponent(t)}`;
const need = () => { const t = message(); status.textContent = t ? '' : 'Pick at least one piece, or tell us what you are making.'; return t; };
form.addEventListener('submit', async e => {
  e.preventDefault();
  const t = need(); if (!t) return;
  if (wa) window.open(waUrl(t), '_blank', 'noopener');
  else if (mail) { location.href = mailUrl(t); status.textContent = 'Opening your email app. If nothing happens, call or email us using the details below.'; }
  else {
    try { await navigator.clipboard.writeText(t); status.textContent = 'Brief copied. Our contact details are coming soon.'; }
    catch { status.textContent = 'Your browser blocked copying. Select your text above and copy it by hand.'; }
  }
});
if (wa && mail) {
  alt.hidden = false; alt.textContent = 'Email instead'; alt.href = `mailto:${mail}`;
  alt.addEventListener('click', e => { const t = need(); if (!t) e.preventDefault(); else alt.href = mailUrl(t); });
}
if (contact.instagram) { const a = $('[data-instagram]'); a.hidden = false; a.href = contact.instagram; }
