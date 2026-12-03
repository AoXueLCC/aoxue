(() => {
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const navLinks = [...nav.querySelectorAll('a')];

  const setHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  setHeader();
  window.addEventListener('scroll', setHeader, { passive: true });

  const closeMenu = () => {
    document.body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开菜单');
  };

  menuToggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  });

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  // Scroll reveal
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Home hero model switcher
  const heroCar = document.getElementById('heroCar');
  if (heroCar) {
    const heroImage = document.getElementById('heroImage');
    const heroName = document.getElementById('heroName');
    const heroSpec = document.getElementById('heroSpec');
    const heroBrand = document.getElementById('heroBrand');
    const heroThumbs = [...document.querySelectorAll('.hero-thumb')];
    const heroDots = [...document.querySelectorAll('.hero-dot')];
    const heroSlides = [
      { img: 'assets/img/products/t02.jpg', alt: '福田奥铃智蓝冷藏车', brand: '福田 · 纯电', name: '福田奥铃智蓝', spec: '4.1 米货厢 · 100.46–140.41 kWh' },
      { img: 'assets/img/products/t06.jpg', alt: '江铃E路达冷藏车', brand: '江铃 · 纯电', name: '江铃E路达', spec: '4 米货厢 · 100 / 140 kWh' },
      { img: 'assets/img/products/t15.jpg', alt: '吉利远程V8E冷藏车', brand: '吉利远程 · 纯电', name: '吉利远程V8E', spec: '3 米货厢 · 51.39 kWh' }
    ];
    let heroIndex = 0;
    let heroTimer = null;
    let heroPaused = false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyHeroSlide = (index) => {
      heroIndex = (index + heroSlides.length) % heroSlides.length;
      const slide = heroSlides[heroIndex];
      heroImage.src = slide.img;
      heroImage.alt = slide.alt;
      heroBrand.textContent = slide.brand;
      heroName.textContent = slide.name;
      heroSpec.textContent = slide.spec;
      heroThumbs.forEach((button, i) => {
        const active = i === heroIndex;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      heroDots.forEach((button, i) => {
        const active = i === heroIndex;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    };

    const stopHeroTimer = () => {
      if (heroTimer) window.clearInterval(heroTimer);
      heroTimer = null;
    };

    const startHeroTimer = () => {
      stopHeroTimer();
      if (reduceMotion) return;
      heroTimer = window.setInterval(() => {
        if (!heroPaused) applyHeroSlide(heroIndex + 1);
      }, 5000);
    };

    heroThumbs.forEach((button) => {
      button.addEventListener('click', () => {
        applyHeroSlide(Number(button.dataset.slide));
        startHeroTimer();
      });
    });
    heroDots.forEach((button) => {
      button.addEventListener('click', () => {
        applyHeroSlide(Number(button.dataset.slide));
        startHeroTimer();
      });
    });
    heroCar.addEventListener('mouseenter', () => { heroPaused = true; });
    heroCar.addEventListener('mouseleave', () => { heroPaused = false; });
    heroCar.addEventListener('focusin', () => { heroPaused = true; });
    heroCar.addEventListener('focusout', () => { heroPaused = false; });

    applyHeroSlide(0);
    startHeroTimer();
  }

  // Product catalog filters
  const filterButtons = [...document.querySelectorAll('.filter-chip')];
  const catalogGrid = document.getElementById('catalogGrid');
  if (filterButtons.length && catalogGrid) {
    const catalogCards = [...catalogGrid.querySelectorAll('.product-card')];
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
        catalogCards.forEach((card) => {
          const visible = filter === 'all'
            || card.dataset.energy === filter
            || card.dataset.type === filter;
          card.hidden = !visible;
          if (visible) card.classList.add('is-visible');
        });
      });
    });
  }

  // Active nav while scrolling
  const sectionIds = ['products', 'local', 'why', 'service', 'contact'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const activeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      });
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
    sections.forEach((section) => activeObserver.observe(section));
  }
})();
