/* Static language links and native disclosure work without this enhancement. */
(function () {
  'use strict';
  const key = 'app-legal-language';
  const links = Array.from(document.querySelectorAll('[data-language-link]'));
  const menus = Array.from(document.querySelectorAll('[data-language-menu]'));
  const current = document.documentElement.lang;
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (_) { /* Storage may be disabled. */ }
  const suffix = location.pathname.match(/\.([^.\/]+)\.html$/)?.[1];
  const hasExplicitSuffix = suffix && links.some(link => link.dataset.language === suffix);
  const explicitEnglish = /(?:\?|&)lang=en(?:&|$)/.test(location.search || '');
  // AlignerDiary's original English URL is explicit too. A failed preference write
  // must never bounce an English click back to an older saved language.
  const isDocumentMenu = menus.length > 0 && !document.body.classList.contains('home-page');
  const explicitLocale = isDocumentMenu || hasExplicitSuffix || explicitEnglish;
  if (!explicitLocale && saved && saved !== current) {
    const target = links.find(link => link.dataset.language === saved);
    if (target) { location.replace(target.href); return; }
  }
  function closeMenus() { for (const menu of menus) menu.open = false; }
  function fitMenu(menu) {
    const summary = menu.querySelector('summary');
    if (!summary) return;
    const top = summary.getBoundingClientRect().bottom + 8;
    menu.style.setProperty('--language-menu-top', `${top}px`);
  }
  for (const link of links) {
    link.addEventListener('click', () => {
      try { localStorage.setItem(key, link.dataset.language); } catch (_) { /* Link still works. */ }
      closeMenus();
    });
  }
  if (menus.length) {
    for (const menu of menus) {
      menu.addEventListener('toggle', () => { if (menu.open) fitMenu(menu); });
    }
    document.addEventListener('click', event => {
      for (const menu of menus) if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const menu = menus.find(item => item.open);
      if (!menu) return;
      menu.open = false;
      menu.querySelector('summary').focus({ preventScroll: true });
      event.preventDefault();
    });
    window.addEventListener('resize', () => { for (const menu of menus) if (menu.open) fitMenu(menu); });
    // Do not restore an open popup from the browser's back/forward cache.
    window.addEventListener('pagehide', closeMenus);
    window.addEventListener('pageshow', closeMenus);
  }

  // Progressively refine App Store links to match the visitor's regional storefront without remote calls.
  const storeLinks = Array.from(document.querySelectorAll('[data-store-id]'));
  if (!storeLinks.length) return;
  const storefronts = new Set('ae af ag al am ao ar at au az ba bb bd be bf bg bh bj bm bn bo br bs bt bw by bz ca cd cg ch ci cl cm cn co cr cv cy cz de dk dm do dz ec ee eg es fi fj fm fr ga gb gd ge gh gm gn gr gt gw gy hk hn hr hu id ie il in iq is it jm jo jp ke kg kh kn kr kw ky kz la lb lc lk lr lt lu lv ly ma md me mg mk ml mm mn mo mr ms mt mu mv mw mx my mz na ne ng ni nl no np nr nz om pa pe pg ph pk pl pt pw py qa ro rs ru rw sa sb sc se sg si sk sl sn sr st sv sz tc td th tj tm tn to tr tt tw tz ua ug us uy uz vc ve vg vn vu ye za zm zw'.split(' '));
  const tzCountries = {
    'Asia/Shanghai': 'cn', 'Asia/Chongqing': 'cn', 'Asia/Harbin': 'cn', 'Asia/Urumqi': 'cn',
    'Asia/Hong_Kong': 'hk', 'Asia/Taipei': 'tw', 'Asia/Macau': 'mo',
    'Asia/Tokyo': 'jp', 'Asia/Seoul': 'kr', 'Asia/Singapore': 'sg',
    'Asia/Kuala_Lumpur': 'my', 'Asia/Bangkok': 'th', 'Asia/Ho_Chi_Minh': 'vn',
    'Asia/Jakarta': 'id', 'Asia/Manila': 'ph', 'Asia/Kolkata': 'in',
    'Asia/Riyadh': 'sa', 'Asia/Dubai': 'ae',
    'Europe/London': 'gb', 'Europe/Berlin': 'de', 'Europe/Paris': 'fr',
    'Europe/Madrid': 'es', 'Europe/Rome': 'it', 'Europe/Amsterdam': 'nl',
    'Europe/Zurich': 'ch', 'Europe/Stockholm': 'se', 'Europe/Warsaw': 'pl', 'Europe/Lisbon': 'pt',
    'America/Sao_Paulo': 'br', 'America/Mexico_City': 'mx',
    'America/Toronto': 'ca', 'America/Vancouver': 'ca', 'America/Montreal': 'ca', 'America/Edmonton': 'ca',
    'America/New_York': 'us', 'America/Chicago': 'us', 'America/Denver': 'us',
    'America/Los_Angeles': 'us', 'America/Phoenix': 'us', 'America/Anchorage': 'us', 'Pacific/Honolulu': 'us',
    'Australia/Sydney': 'au', 'Australia/Melbourne': 'au', 'Australia/Brisbane': 'au', 'Australia/Perth': 'au',
    'Pacific/Auckland': 'nz',
  };
  function detectStorefrontCountry() {
    if (typeof navigator !== 'undefined') {
      const preferred = Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages
        : (navigator.language ? [navigator.language] : []);
      for (const raw of preferred) {
        if (typeof raw !== 'string') continue;
        const parts = raw.trim().split(/[-_]/);
        for (let i = 1; i < parts.length; i++) {
          const part = parts[i];
          if (/^[a-zA-Z]{2}$/.test(part)) {
            const code = part.toLowerCase() === 'uk' ? 'gb' : part.toLowerCase();
            if (storefronts.has(code)) return code;
          }
        }
      }
    }
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && Object.hasOwn(tzCountries, tz)) return tzCountries[tz];
    } catch (_) { /* Keep static locale-matched storefront URL. */ }
    return null;
  }
  const detectedCountry = detectStorefrontCountry();
  if (!detectedCountry) return;
  for (const link of storeLinks) {
    const id = link.dataset?.storeId || link.getAttribute?.('data-store-id');
    if (id && /^\d+$/.test(id)) {
      link.href = `https://apps.apple.com/${detectedCountry}/app/id${id}`;
    }
  }
})();
