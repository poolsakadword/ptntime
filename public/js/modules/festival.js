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
      colors: ['rgba(255,255,255,0.92)', 'rgba(224,242,254,0.88)', 'rgba(254,243,199,0.75)']
    },
    NEW_YEAR: {
      label: 'Happy New Year',
      badge: '🎆',
      bannerText: 'สวัสดีปีใหม่! ขอให้เป็นปีที่สดใสและโชคดีตลอดปี',
      bannerClass: 'from-indigo-700/95 via-violet-700/95 to-amber-600/95 border-amber-200/80',
      type: 'CONFETTI',
      particleCount: 32,
      symbols: ['✦', '✨', '•', '★'],
      colors: ['#fde68a', '#fbbf24', '#f472b6', '#38bdf8', '#ffffff']
    },
    VALENTINE: {
      label: 'Happy Valentine',
      badge: '💖',
      bannerText: "Happy Valentine's Day! ขอให้วันนี้เต็มไปด้วยรอยยิ้ม",
      bannerClass: 'from-pink-600/95 via-rose-500/95 to-fuchsia-600/95 border-pink-200/80',
      type: 'RISE',
      particleCount: 22,
      symbols: ['♥', '❤', '♡', '✿'],
      colors: ['rgba(244,114,182,0.85)', 'rgba(251,113,133,0.82)', 'rgba(253,164,175,0.9)']
    },
    SONGKRAN: {
      label: 'Happy Songkran',
      badge: '💦',
      bannerText: 'สุขสันต์วันสงกรานต์ เดินทางปลอดภัยทุกท่านครับ',
      bannerClass: 'from-sky-600/95 via-cyan-600/95 to-teal-600/95 border-sky-200/80',
      type: 'FALL',
      particleCount: 28,
      symbols: ['💧', '✿', '•', '○'],
      colors: ['rgba(186,230,253,0.9)', 'rgba(255,255,255,0.85)', 'rgba(103,232,249,0.8)']
    },
    HALLOWEEN: {
      label: 'Happy Halloween',
      badge: '🎃',
      bannerText: 'Happy Halloween! ขอให้ทำงานสนุกทั้งวันครับ',
      bannerClass: 'from-orange-700/95 via-amber-700/95 to-slate-900/95 border-orange-300/70',
      type: 'FALL',
      particleCount: 22,
      symbols: ['🍂', '✦', '•', '🦇'],
      colors: ['rgba(251,146,60,0.85)', 'rgba(253,186,116,0.8)', 'rgba(71,85,105,0.75)']
    },
    LOY_KRATHONG: {
      label: 'Loy Krathong',
      badge: '🌕',
      bannerText: 'สุขสันต์วันลอยกระทง คืนนี้ขอให้สวยงามและสว่างไสว',
      bannerClass: 'from-amber-700/95 via-orange-600/95 to-indigo-900/95 border-amber-200/80',
      type: 'RISE',
      particleCount: 20,
      symbols: ['🏮', '✦', '•'],
      colors: ['rgba(253,224,71,0.88)', 'rgba(251,191,36,0.82)', 'rgba(254,243,199,0.8)']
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
    const size = symbol === '•' ? (2.2 + Math.random() * 2.8) : (10 + Math.random() * 9);
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : (isRise ? h + 20 : -20),
      vy: isRise ? -(0.35 + Math.random() * 0.55) : (0.55 + Math.random() * 0.95),
      vx: (Math.random() - 0.5) * 0.45,
      swayAmp: 0.2 + Math.random() * 0.65,
      swayPhase: Math.random() * Math.PI * 2,
      size,
      symbol,
      color,
      alpha: 0.45 + Math.random() * 0.48,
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

    // Show subtle seasonal pill banner (even when reduced motion is enabled)
    renderFestivalBanner(nextKey, cfg);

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
