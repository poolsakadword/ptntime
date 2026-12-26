/**
 * ==============================================================================
 * PTN Time Attendant - Seasonal Festival Atmosphere Module
 * Supports: AUTO (calendar-based), CHRISTMAS, NEW_YEAR, VALENTINE,
 *           SONGKRAN, HALLOWEEN, LOY_KRATHONG, OFF
 * Lightweight Canvas renderer with pointer-events:none (never blocks buttons/QR)
 * ==============================================================================
 */

(function() {
  const FESTIVAL_CONFIGS = {
    CHRISTMAS: {
      label: 'Merry Christmas',
      badge: '🎄',
      bannerText: 'Merry Christmas! ขอให้มีความสุขในเทศกาลคริสต์มาส',
      bannerClass: 'from-rose-600/95 via-red-600/95 to-emerald-700/95 border-amber-200/70',
      type: 'SNOW',
      particleCount: 36,
      symbols: ['❄', '❅', '•', '✦'],
      colors: ['rgba(255,255,255,0.95)', 'rgba(186,230,253,0.92)', 'rgba(224,242,254,0.9)'],
      headerGradient: 'linear-gradient(120deg, #991b1b 0%, #b91c1c 45%, #065f46 100%)',
      pageBg: 'linear-gradient(180deg, #fef2f2 0%, #ecfdf5 55%, #f0fdf4 100%)',
      avatarGradient: 'linear-gradient(135deg, #dc2626 0%, #059669 100%)',
      cardTint: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
      accentBorder: 'rgba(187, 247, 208, 0.95)',
      heroGradient: 'linear-gradient(145deg, #dc2626 0%, #991b1b 52%, #065f46 100%)',
      heroShadow: 'rgba(185, 28, 28, 0.35)',
      cellBg: '#f0fdf4',
      navBg: 'rgba(255, 255, 255, 0.94)'
    },
    NEW_YEAR: {
      label: 'Happy New Year',
      badge: '🎆',
      bannerText: 'สวัสดีปีใหม่! ขอให้เป็นปีที่สดใสและโชคดีตลอดปี',
      bannerClass: 'from-indigo-700/95 via-violet-700/95 to-amber-600/95 border-amber-200/80',
      type: 'CONFETTI',
      particleCount: 32,
      symbols: ['✦', '✨', '•', '★'],
      colors: ['#f59e0b', '#fbbf24', '#ec4899', '#38bdf8', '#a855f7'],
      headerGradient: 'linear-gradient(120deg, #4f46e5 0%, #8b5cf6 42%, #ec4899 75%, #f59e0b 100%)',
      pageBg: 'linear-gradient(180deg, #fef9c3 0%, #fce7f3 48%, #e0f2fe 100%)',
      avatarGradient: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 100%)',
      cardTint: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
      accentBorder: 'rgba(253, 224, 71, 0.9)',
      heroGradient: 'linear-gradient(145deg, #f59e0b 0%, #ec4899 52%, #6366f1 100%)',
      heroShadow: 'rgba(236, 72, 153, 0.36)',
      cellBg: '#fffbeb',
      navBg: 'rgba(255, 255, 255, 0.95)'
    },
    VALENTINE: {
      label: 'Happy Valentine',
      badge: '💖',
      bannerText: "Happy Valentine's Day! ขอให้วันนี้เต็มไปด้วยรอยยิ้ม",
      bannerClass: 'from-pink-600/95 via-rose-500/95 to-fuchsia-600/95 border-pink-200/80',
      type: 'RISE',
      particleCount: 22,
      symbols: ['♥', '❤', '♡', '✿'],
      colors: ['rgba(244,114,182,0.88)', 'rgba(251,113,133,0.86)', 'rgba(244,63,94,0.78)'],
      headerGradient: 'linear-gradient(120deg, #be185d 0%, #e11d48 55%, #a21caf 100%)',
      pageBg: 'linear-gradient(180deg, #fdf2f8 0%, #fff1f2 60%, #fdf4ff 100%)',
      avatarGradient: 'linear-gradient(135deg, #ec4899 0%, #e11d48 100%)',
      cardTint: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
      accentBorder: 'rgba(251, 207, 232, 0.95)',
      heroGradient: 'linear-gradient(145deg, #ec4899 0%, #e11d48 55%, #be185d 100%)',
      heroShadow: 'rgba(225, 29, 72, 0.32)',
      cellBg: '#fff1f2',
      navBg: 'rgba(255, 245, 250, 0.94)'
    },
    SONGKRAN: {
      label: 'Happy Songkran',
      badge: '💦',
      bannerText: 'สุขสันต์วันสงกรานต์ เดินทางปลอดภัยทุกท่านครับ',
      bannerClass: 'from-sky-600/95 via-cyan-600/95 to-teal-600/95 border-sky-200/80',
      type: 'FALL',
      particleCount: 28,
      symbols: ['💧', '✿', '•', '○'],
      colors: ['rgba(14,165,233,0.75)', 'rgba(6,182,212,0.8)', 'rgba(103,232,249,0.9)'],
      headerGradient: 'linear-gradient(120deg, #0284c7 0%, #0891b2 55%, #0d9488 100%)',
      pageBg: 'linear-gradient(180deg, #ecfeff 0%, #f0f9ff 60%, #f0fdfa 100%)',
      avatarGradient: 'linear-gradient(135deg, #06b6d4 0%, #0d9488 100%)',
      cardTint: 'linear-gradient(135deg, #ffffff 0%, #ecfeff 100%)',
      accentBorder: 'rgba(165, 243, 252, 0.95)',
      heroGradient: 'linear-gradient(145deg, #0284c7 0%, #06b6d4 55%, #0d9488 100%)',
      heroShadow: 'rgba(6, 182, 212, 0.34)',
      cellBg: '#ecfeff',
      navBg: 'rgba(240, 253, 254, 0.94)'
    },
    HALLOWEEN: {
      label: 'Happy Halloween',
      badge: '🎃',
      bannerText: 'Happy Halloween! ขอให้ทำงานสนุกทั้งวันครับ',
      bannerClass: 'from-orange-700/95 via-amber-700/95 to-slate-900/95 border-orange-300/70',
      type: 'FALL',
      particleCount: 22,
      symbols: ['🍂', '✦', '•', '🦇'],
      colors: ['rgba(234,88,12,0.88)', 'rgba(249,115,22,0.82)', 'rgba(71,85,105,0.78)'],
      headerGradient: 'linear-gradient(120deg, #9a3412 0%, #c2410c 45%, #1e293b 100%)',
      pageBg: 'linear-gradient(180deg, #fff7ed 0%, #f1f5f9 65%, #fef3c7 100%)',
      avatarGradient: 'linear-gradient(135deg, #ea580c 0%, #334155 100%)',
      cardTint: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 100%)',
      accentBorder: 'rgba(253, 186, 116, 0.9)',
      heroGradient: 'linear-gradient(145deg, #ea580c 0%, #c2410c 52%, #1e293b 100%)',
      heroShadow: 'rgba(234, 88, 12, 0.34)',
      cellBg: '#fff7ed',
      navBg: 'rgba(255, 250, 245, 0.94)'
    },
    LOY_KRATHONG: {
      label: 'Loy Krathong',
      badge: '🌕',
      bannerText: 'สุขสันต์วันลอยกระทง คืนนี้ขอให้สวยงามและสว่างไสว',
      bannerClass: 'from-amber-700/95 via-orange-600/95 to-indigo-900/95 border-amber-200/80',
      type: 'RISE',
      particleCount: 20,
      symbols: ['🏮', '✦', '•'],
      colors: ['rgba(245,158,11,0.9)', 'rgba(251,191,36,0.88)', 'rgba(217,119,6,0.82)'],
      headerGradient: 'linear-gradient(120deg, #1e1b4b 0%, #312e81 50%, #b45309 100%)',
      pageBg: 'linear-gradient(180deg, #eef2ff 0%, #fffbeb 65%, #fef3c7 100%)',
      avatarGradient: 'linear-gradient(135deg, #3730a3 0%, #d97706 100%)',
      cardTint: 'linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)',
      accentBorder: 'rgba(253, 230, 138, 0.9)',
      heroGradient: 'linear-gradient(145deg, #312e81 0%, #4338ca 42%, #d97706 100%)',
      heroShadow: 'rgba(180, 83, 9, 0.34)',
      cellBg: '#fffbeb',
      navBg: 'rgba(255, 253, 245, 0.94)'
    }
  };

  let _canvas = null;
  let _ctx = null;
  let _rafId = null;
  let _particles = [];
  let _activeThemeKey = null;
  let _resizeHandler = null;
  let _visHandler = null;

  function getBangkokMonthDay() {
    try {
      const bkk = new Date(Date.now() + 7 * 3600 * 1000);
      return { month: bkk.getUTCMonth() + 1, day: bkk.getUTCDate() };
    } catch (e) {
      const d = new Date();
      return { month: d.getMonth() + 1, day: d.getDate() };
    }
  }

  function detectAutoFestivalKey() {
    const { month, day } = getBangkokMonthDay();
    if (month === 12 && day >= 15 && day <= 27) return 'CHRISTMAS';
    if ((month === 12 && day >= 28) || (month === 1 && day <= 7)) return 'NEW_YEAR';
    if (month === 2 && day >= 10 && day <= 16) return 'VALENTINE';
    if (month === 4 && day >= 11 && day <= 17) return 'SONGKRAN';
    if ((month === 10 && day >= 25) || (month === 11 && day <= 1)) return 'HALLOWEEN';
    if (month === 11 && day >= 20 && day <= 26) return 'LOY_KRATHONG';
    return 'OFF';
  }

  function resolveFestivalTheme() {
    const raw = (typeof appSettings !== 'undefined' && appSettings.festival_theme_mode)
      ? String(appSettings.festival_theme_mode).trim().toUpperCase()
      : 'AUTO';
    if (raw === 'OFF' || raw === 'NONE' || raw === 'FALSE') return null;
    if (raw === 'AUTO') {
      const autoKey = detectAutoFestivalKey();
      return FESTIVAL_CONFIGS[autoKey] ? autoKey : null;
    }
    return FESTIVAL_CONFIGS[raw] ? raw : null;
  }

  function destroyFestivalEffect() {
    if (_rafId) {
      cancelAnimationFrame(_rafId);
      _rafId = null;
    }
    if (_resizeHandler) {
      window.removeEventListener('resize', _resizeHandler);
      _resizeHandler = null;
    }
    if (_visHandler) {
      document.removeEventListener('visibilitychange', _visHandler);
      _visHandler = null;
    }
    if (_canvas && _canvas.parentNode) {
      _canvas.parentNode.removeChild(_canvas);
    }
    _canvas = null;
    _ctx = null;
    _particles = [];
    _activeThemeKey = null;
    const banner = document.getElementById('ptnFestivalBanner');
    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
    const themeStyle = document.getElementById('ptnFestivalThemeStyle');
    if (themeStyle && themeStyle.parentNode) themeStyle.parentNode.removeChild(themeStyle);
    if (document.body) document.body.removeAttribute('data-festival');
  }

  function applyFestivalColorTheme(themeKey, cfg) {
    if (!document.body || !document.head) return;
    document.body.setAttribute('data-festival', themeKey);
    let styleEl = document.getElementById('ptnFestivalThemeStyle');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'ptnFestivalThemeStyle';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = [
      'body[data-festival="' + themeKey + '"] { background: ' + cfg.pageBg + ' !important; background-attachment: fixed !important; }',
      'body[data-festival="' + themeKey + '"] > div { background: ' + cfg.pageBg + ' !important; transition: background 0.4s ease; }',
      'body[data-festival="' + themeKey + '"] > div > header { background: ' + cfg.headerGradient + ' !important; transition: background 0.4s ease; }',
      'body[data-festival="' + themeKey + '"] #headerEmpAvatar { background: ' + cfg.avatarGradient + ' !important; }',
      'body[data-festival="' + themeKey + '"] > div > header > div:last-child { background: ' + cfg.cardTint + ' !important; border-color: ' + cfg.accentBorder + ' !important; }',
      'body[data-festival="' + themeKey + '"] #heroActionButton:not(.radar-done) { background: ' + cfg.heroGradient + ' !important; box-shadow: 0 18px 36px ' + cfg.heroShadow + ' !important; border: 3px solid rgba(255,255,255,0.65) !important; }',
      'body[data-festival="' + themeKey + '"] #timelineBoxesContainer > div { background: ' + cfg.cellBg + ' !important; border-color: ' + cfg.accentBorder + ' !important; }',
      'body[data-festival="' + themeKey + '"] > div > nav { background: ' + cfg.navBg + ' !important; border-top-color: ' + cfg.accentBorder + ' !important; }'
    ].join('\n');
  }

  function renderFestivalBanner(themeKey, cfg) {
    const existing = document.getElementById('ptnFestivalBanner');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const dismissKey = 'ptn_festival_dismiss_' + themeKey;
    try {
      if (sessionStorage.getItem(dismissKey) === '1') return;
    } catch (e) {}

    const banner = document.createElement('div');
    banner.id = 'ptnFestivalBanner';
    banner.className = 'fixed top-2 left-1/2 -translate-x-1/2 z-[45] max-w-[92vw] px-3.5 py-1.5 rounded-full bg-gradient-to-r ' +
      cfg.bannerClass + ' text-white border shadow-lg backdrop-blur-sm flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-wide';
    banner.style.pointerEvents = 'auto';
    banner.innerHTML =
      '<span class="text-sm leading-none">' + cfg.badge + '</span>' +
      '<span class="truncate">' + cfg.bannerText + '</span>' +
      '<button type="button" aria-label="ปิด" class="ml-1 text-white/80 hover:text-white text-sm leading-none px-1">&times;</button>';
    const closeBtn = banner.querySelector('button');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        try { sessionStorage.setItem(dismissKey, '1'); } catch (e) {}
        if (banner.parentNode) banner.parentNode.removeChild(banner);
      });
    }
    document.body.appendChild(banner);
  }

  function createParticle(w, h, cfg, randomY = true) {
    const isRise = (cfg.type === 'RISE');
    const symbol = cfg.symbols[Math.floor(Math.random() * cfg.symbols.length)];
    const color = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
    const size = symbol === '•' ? (4 + Math.random() * 4.5) : (18 + Math.random() * 16);
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : (isRise ? h + 28 : -28),
      vy: isRise ? -(0.4 + Math.random() * 0.6) : (0.6 + Math.random() * 1.05),
      vx: (Math.random() - 0.5) * 0.5,
      swayAmp: 0.25 + Math.random() * 0.75,
      swayPhase: Math.random() * Math.PI * 2,
      size,
      symbol,
      color,
      alpha: 0.6 + Math.random() * 0.35,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.015
    };
  }

  function applyFestivalTheme() {
    if (typeof window === 'undefined' || !document.body) return;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextKey = resolveFestivalTheme();

    if (!nextKey) {
      destroyFestivalEffect();
      return;
    }

    if (nextKey === _activeThemeKey && _canvas) {
      return;
    }

    destroyFestivalEffect();
    _activeThemeKey = nextKey;
    const cfg = FESTIVAL_CONFIGS[nextKey];
    applyFestivalColorTheme(nextKey, cfg);

    if (prefersReduced) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'ptnFestivalCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:40;';
    document.body.appendChild(canvas);

    _canvas = canvas;
    _ctx = canvas.getContext('2d');
    if (!_ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      _ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    _resizeHandler = resize;
    window.addEventListener('resize', _resizeHandler, { passive: true });

    const count = w < 640 ? Math.min(cfg.particleCount, 28) : cfg.particleCount;
    _particles = [];
    for (let i = 0; i < count; i++) {
      _particles.push(createParticle(w, h, cfg, true));
    }

    let running = !document.hidden;
    _visHandler = () => {
      running = !document.hidden;
      if (running && !_rafId && _canvas) {
        _rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', _visHandler);

    const tick = () => {
      if (!_canvas || !_ctx || !running) {
        _rafId = null;
        return;
      }
      _ctx.clearRect(0, 0, w, h);
      const isRise = (cfg.type === 'RISE');
      const t = Date.now() * 0.001;

      for (let i = 0; i < _particles.length; i++) {
        const p = _particles[i];
        p.x += p.vx + Math.sin(t + p.swayPhase) * p.swayAmp * 0.4;
        p.y += p.vy;
        p.rot += p.vrot;

        if ((!isRise && p.y > h + 24) || (isRise && p.y < -28) || p.x < -30 || p.x > w + 30) {
          _particles[i] = createParticle(w, h, cfg, false);
          continue;
        }

        _ctx.save();
        _ctx.globalAlpha = p.alpha;
        _ctx.fillStyle = p.color;
        if (p.symbol === '•') {
          _ctx.beginPath();
          _ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          _ctx.fill();
        } else {
          _ctx.translate(p.x, p.y);
          _ctx.rotate(p.rot);
          _ctx.font = p.size + 'px sans-serif';
          _ctx.textAlign = 'center';
          _ctx.textBaseline = 'middle';
          _ctx.fillText(p.symbol, 0, 0);
        }
        _ctx.restore();
      }
      _rafId = requestAnimationFrame(tick);
    };
    _rafId = requestAnimationFrame(tick);
  }

  window.applyFestivalTheme = applyFestivalTheme;
  window.destroyFestivalEffect = destroyFestivalEffect;
})();
