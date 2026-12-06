(() => {
  // 1. Lenis Smooth Scroll
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.15, wheelMultiplier: 1.1, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // 2. Header hide/show on scroll
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    document.documentElement.classList.toggle('bar-up', y > 120 && y > lastY);
    lastY = y;
  }, { passive: true });

  // 3. Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  themeToggle?.addEventListener('click', () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  // 4. Language Toggle (AR / EN)
  const langToggle = document.getElementById('langToggle');
  langToggle?.addEventListener('click', () => {
    const html = document.documentElement;
    const isAr = html.lang === 'ar';
    const nextLang = isAr ? 'en' : 'ar';
    html.lang = nextLang;
    html.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
    langToggle.textContent = nextLang === 'ar' ? 'EN' : 'عربي';
    document.querySelectorAll('[data-ar][data-en]').forEach((el) => {
      el.textContent = el.dataset[nextLang];
    });
  });

  // 5. Fullscreen Menu Overlay
  const menuToggle = document.getElementById('menuToggle');
  const fullMenu = document.getElementById('fullMenu');
  const toggleMenu = (force) => {
    const open = typeof force === 'boolean' ? force : !fullMenu.classList.contains('open');
    fullMenu.classList.toggle('open', open);
    fullMenu.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
  };
  menuToggle?.addEventListener('click', () => toggleMenu());
  fullMenu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

  // 6. Hero Halftone Dot Canvas
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    const resize = () => {
      heroCanvas.width = heroCanvas.offsetWidth;
      heroCanvas.height = heroCanvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    const drawHero = () => {
      t += 0.025;
      const { width: w, height: h } = heroCanvas;
      ctx.clearRect(0, 0, w, h);
      const step = 48;
      const cx = w * 0.72;
      const cy = h * 0.5;
      const isLight = document.documentElement.dataset.theme === 'light';
      const dotRgb = isLight ? '0,0,0' : '255,255,255';
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          const dist = Math.hypot(x - cx, y - cy);
          const wave = Math.sin(dist * 0.02 - t) * 0.5 + 0.5;
          const r = 1 + wave * 2.5;
          ctx.fillStyle = `rgba(${dotRgb},${0.12 + wave * 0.38})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(drawHero);
    };
    drawHero();
  }

  // 7. Hero Act 2 Paper Reveal + Services + Horizontal Work on Scroll
  const heroSec = document.getElementById('hero');
  const heroPaper = document.getElementById('heroPaper');
  const srvSec = document.getElementById('services');
  const srvItems = Array.from(document.querySelectorAll('.sv'));
  const wkSec = document.getElementById('wk');
  const wkTrack = document.getElementById('wkTrack');
  const wkCounter = document.getElementById('wkCounter');
  const wkProgress = document.getElementById('wkProgress');

  let activeSrv = 0;
  const updateScrollStages = () => {
    // Hero Act 2 clip-path
    if (heroSec && heroPaper) {
      const rect = heroSec.getBoundingClientRect();
      const total = heroSec.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const insetTop = Math.max(0, 100 - p * 140);
      heroPaper.style.clipPath = `inset(${insetTop}% 0 0 0)`;
    }

    // Services active item on desktop
    if (srvSec && window.innerWidth >= 1024) {
      const rect = srvSec.getBoundingClientRect();
      const total = srvSec.offsetHeight - window.innerHeight;
      const p = Math.min(0.99, Math.max(0, -rect.top / total));
      const idx = Math.floor(p * srvItems.length);
      if (idx !== activeSrv) {
        activeSrv = idx;
        srvItems.forEach((el, i) => el.classList.toggle('on', i === idx));
      }
    }

    // Horizontal Work Track
    if (wkSec && wkTrack) {
      const rect = wkSec.getBoundingClientRect();
      const total = wkSec.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const maxShift = Math.max(0, wkTrack.scrollWidth - window.innerWidth + 120);
      const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
      wkTrack.style.transform = `translateX(${dir * p * maxShift}px)`;
      if (wkProgress) wkProgress.style.width = `${p * 100}%`;
      if (wkCounter) {
        const cardIdx = Math.min(5, Math.floor(p * 4.99) + 1);
        wkCounter.textContent = `0${cardIdx} / 05`;
      }
    }
  };
  window.addEventListener('scroll', updateScrollStages, { passive: true });
  updateScrollStages();

  // Clickable services on mobile/desktop
  srvItems.forEach((el, i) => {
    el.addEventListener('click', () => {
      activeSrv = i;
      srvItems.forEach((item, idx) => item.classList.toggle('on', idx === i));
    });
  });

  // 8. Services Wireframe Canvas
  const srvCanvas = document.getElementById('srvCanvas');
  if (srvCanvas) {
    const ctx = srvCanvas.getContext('2d');
    const resizeSrv = () => {
      srvCanvas.width = srvCanvas.offsetWidth;
      srvCanvas.height = srvCanvas.offsetHeight;
    };
    resizeSrv();
    window.addEventListener('resize', resizeSrv);

    let angle = 0;
    const drawSrv = () => {
      angle += 0.015;
      const { width: w, height: h } = srvCanvas;
      ctx.clearRect(0, 0, w, h);
      const isLight = document.documentElement.dataset.theme === 'light';
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      const cx = w / 2;
      const cy = h / 2;
      const sides = 3 + activeSrv;
      const radius = Math.min(w, h) * 0.28;

      for (let layer = 1; layer <= 3; layer++) {
        ctx.beginPath();
        const r = radius * (layer / 3);
        for (let i = 0; i <= sides; i++) {
          const a = angle * (layer % 2 ? 1 : -1) + (i * Math.PI * 2) / sides;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      requestAnimationFrame(drawSrv);
    };
    drawSrv();
  }

  // 9. Testimonials Pause Motion
  const pauseBtn = document.getElementById('pauseMarquee');
  const sayCols = document.getElementById('sayCols');
  pauseBtn?.addEventListener('click', () => {
    const paused = sayCols.classList.toggle('paused');
    const isAr = document.documentElement.lang === 'ar';
    pauseBtn.textContent = paused ? (isAr ? 'تشغيل الحركة' : 'Play motion') : (isAr ? 'إيقاف الحركة' : 'Pause motion');
  });

  // 10. 4-Step Inquiry Wizard
  const form = document.getElementById('wizardForm');
  const steps = Array.from(document.querySelectorAll('.wizard__step'));
  const stepText = document.getElementById('wizardStepText');
  const stepBar = document.getElementById('wizardProgress');
  const successBox = document.getElementById('wizardSuccess');
  let currentStep = 1;

  const goStep = (n) => {
    currentStep = Math.min(4, Math.max(1, n));
    steps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === currentStep));
    if (stepText) stepText.textContent = `${currentStep} / 4`;
    if (stepBar) stepBar.style.width = `${(currentStep / 4) * 100}%`;
  };

  form?.querySelectorAll('.next-step').forEach((btn) => btn.addEventListener('click', () => goStep(currentStep + 1)));
  form?.querySelectorAll('.prev-step').forEach((btn) => btn.addEventListener('click', () => goStep(currentStep - 1)));
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    steps.forEach((s) => (s.style.display = 'none'));
    document.querySelector('.wizard__bar').style.display = 'none';
    successBox.hidden = false;
  });

  // 11. Footer Branch Tabs
  const branches = {
    riyadh: 'الرياض، حي العليا — +966 50 000 0000',
    dubai: 'دبي، الخليج التجاري — +971 50 000 0000',
    cairo: 'القاهرة، التجمع الخامس — +20 10 0000 0000'
  };
  const branchInfo = document.getElementById('branchInfo');
  document.querySelectorAll('.branch-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.branch-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      if (branchInfo) branchInfo.textContent = branches[tab.dataset.branch];
    });
  });
})();
