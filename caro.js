// Trang vẫn đọc được tiếng Việt khi không có tệp này.
{
  const root = document.documentElement;
  root.classList.add('js');
  const store = v => { try { if (v) localStorage.caroLang = v; return localStorage.caroLang; } catch { return null; } };
  const asked = new URLSearchParams(location.search).get('lang');
  const first = [asked, store()].find(l => l === 'vi' || l === 'en') || 'vi';
  root.lang = first;

  // title, alt, aria-label…: the Vietnamese is in the page, the English in data-en-*
  const vi = new Map();
  const speak = lang => {
    root.lang = lang;
    const t = document.querySelector('title');
    if (!vi.has(t)) vi.set(t, t.textContent);
    document.title = lang === 'en' ? t.dataset.en : vi.get(t);
    for (const name of ['alt', 'aria-label', 'content'])
      for (const el of document.querySelectorAll(`[data-en-${name}]`)) {
        const key = name + '|';
        if (!el[key]) el[key] = el.getAttribute(name);
        el.setAttribute(name, lang === 'en' ? el.getAttribute('data-en-' + name) : el[key]);
      }
    // The film has captions in the picture, so each language has its own file. Same timing: carry on from the same second.
    for (const film of document.querySelectorAll('video[data-en-src]')) {
      film.vi ??= film.getAttribute('src');
      const src = lang === 'en' ? film.dataset.enSrc : film.vi;
      if (film.getAttribute('src') === src) continue;
      const at = film.currentTime, playing = !film.paused;
      if (at) film.preload = 'metadata';
      film.src = src;
      if (at) film.addEventListener('loadedmetadata', () => { film.currentTime = at; if (playing) film.play().catch(() => {}); }, { once: true });
    }
  };

  addEventListener('DOMContentLoaded', () => {
    speak(first);
    document.getElementById('sw').onclick = () => { const l = root.lang === 'vi' ? 'en' : 'vi'; speak(l); store(l); };

    const menu = document.getElementById('menu');
    menu.addEventListener('click', e => { if (e.target.closest('nav a')) menu.open = false; });
    addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });

    // A link to a question also opens it.
    const open = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d?.matches('details')) { d.open = true; d.scrollIntoView(); } };
    addEventListener('hashchange', open); open();

    const printer = document.getElementById('prn');
    if (printer) {
      const print = () => { printer.classList.remove('play'); void printer.offsetWidth; printer.classList.add('play'); };
      printer.onclick = print;
      const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { print(); seen.disconnect(); } }, { threshold: .5 });
      seen.observe(printer);
    }

    for (const b of document.querySelectorAll('.cmd button')) b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.parentElement.querySelector('code').textContent); } catch { return; }
      b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1800);
    };
  });
}
