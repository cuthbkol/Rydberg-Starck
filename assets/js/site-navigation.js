(() => {
  const navs = [...document.querySelectorAll('nav')];

  navs.forEach((nav, index) => {
    if (nav.dataset.compactReady === 'true') return;

    const logo = [...nav.querySelectorAll('a')].find((link) =>
      link.querySelector('img[src*="rydberg-starck-nav"]')
    );
    if (!logo) return;

    const themeToggle = nav.querySelector('#theme-toggle');
    const existingLinks = [...nav.querySelectorAll('a')].filter((link) => link !== logo);
    const homeUrl = new URL(logo.getAttribute('href'), window.location.href);
    const pagesUrl = new URL('pages/', homeUrl);
    const normalizePath = (path) => path.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
    const currentPath = normalizePath(window.location.pathname);
    const isHomePage = currentPath === normalizePath(homeUrl.pathname);
    if (!isHomePage) {
      const navShell = nav.closest('header') || nav;
      navShell.classList.add('rsl-scroll-nav');
      const main = nav.closest('main') || navShell.nextElementSibling;
      const hero = main?.firstElementChild;
      const updateScrollStyle = () => {
        const threshold = hero
          ? Math.max(0, hero.getBoundingClientRect().bottom + window.scrollY - navShell.offsetHeight)
          : 8;
        navShell.classList.toggle('is-scrolled', window.scrollY > threshold);
      };
      updateScrollStyle();
      window.addEventListener('scroll', updateScrollStyle, { passive: true });
      window.addEventListener('resize', updateScrollStyle, { passive: true });
    }
    const canonicalLinks = [
      ['Home', homeUrl.href],
      ['About', new URL('about.html', pagesUrl).href],
      ['Services', isHomePage ? new URL('#services', homeUrl).href : new URL('services.html', pagesUrl).href],
      ['Gallery', new URL('gallery.html', pagesUrl).href],
      ['DIGMAP', new URL('digital-malawi.html', pagesUrl).href],
      ['Contact', new URL('contact.html', pagesUrl).href],
    ];
    const normalizeLabel = (label) => label.trim().replace(/\s+/g, ' ').toLowerCase();
    const usedLinks = new Set();
    const linkTemplate = existingLinks[0];
    const menuLinks = canonicalLinks.map(([label, href]) => {
      const expected = normalizeLabel(label);
      const link = existingLinks.find((item) => {
        if (usedLinks.has(item)) return false;
        const itemLabel = normalizeLabel(item.textContent);
        return itemLabel === expected || (label === 'DIGMAP' && ['digital malawi project', 'blog'].includes(itemLabel));
      }) || Object.assign(document.createElement('a'), { className: linkTemplate?.className || '' });
      usedLinks.add(link);
      link.textContent = label;
      link.href = href;
      link.removeAttribute('aria-current');
      return link;
    });
    existingLinks.forEach((link) => {
      if (!usedLinks.has(link)) link.remove();
    });
    menuLinks.forEach((link) => {
      const target = new URL(link.href, window.location.href);
      const isSectionLink = target.pathname === window.location.pathname && target.hash;
      const isCurrent = isSectionLink
        ? target.hash === window.location.hash
        : normalizePath(target.pathname) === currentPath;
      if (isCurrent) link.setAttribute('aria-current', 'page');
      else if (link.getAttribute('aria-current') === 'page') link.removeAttribute('aria-current');
    });

    const drawer = document.createElement('div');
    const drawerId = `rsl-site-menu-${index + 1}`;
    drawer.className = 'rsl-nav-drawer';
    drawer.id = drawerId;
    drawer.hidden = true;
    drawer.setAttribute('aria-label', 'Site pages');

    menuLinks.forEach((link) => drawer.append(link));

    const oldChildren = [...nav.children];
    oldChildren.forEach((child) => {
      if (child !== logo && !child.contains(logo)) child.remove();
    });

    const row = logo.parentElement === nav ? nav : logo.parentElement;
    row.classList.add('rsl-nav-row');
    if (row !== nav) {
      [...row.children].forEach((child) => {
        if (child !== logo) child.remove();
      });
    }

    const controls = document.createElement('div');
    controls.className = 'rsl-nav-controls';
    if (themeToggle) controls.append(themeToggle);

    const button = document.createElement('button');
    button.className = 'rsl-menu-toggle';
    button.type = 'button';
    button.setAttribute('aria-label', 'Open site menu');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', drawerId);
    button.innerHTML = '<span></span><span></span><span></span>';
    controls.append(button);

    row.append(controls);
    row.append(drawer);
    nav.dataset.compactReady = 'true';

    const desktopLayout = window.matchMedia('(min-width: 1100px)');
    const syncLayout = () => {
      const desktop = desktopLayout.matches;
      button.hidden = desktop;
      drawer.classList.toggle('is-desktop', desktop);
      if (desktop) {
        drawer.hidden = false;
        drawer.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
      } else {
        drawer.hidden = button.getAttribute('aria-expanded') !== 'true';
      }
    };
    desktopLayout.addEventListener?.('change', syncLayout);
    syncLayout();

    const closeMenu = (restoreFocus = false) => {
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open site menu');
      drawer.classList.remove('is-open');
      if (!desktopLayout.matches) {
        window.setTimeout(() => {
          if (button.getAttribute('aria-expanded') === 'false') drawer.hidden = true;
        }, 230);
      }
      if (restoreFocus) button.focus();
    };

    button.addEventListener('click', () => {
      if (desktopLayout.matches) return;
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
        return;
      }
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-label', 'Close site menu');
    });

    drawer.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('pointerdown', (event) => {
      if (button.getAttribute('aria-expanded') === 'true' && !row.contains(event.target)) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') closeMenu(true);
    });
  });
})();

(() => {
  const cards = document.querySelectorAll('article, a[class*="card"], button[class*="card"], [class*="-card"]');
  const svgNS = 'http://www.w3.org/2000/svg';

  cards.forEach((card) => {
    if (card.dataset.rslCircuitReady === 'true') return;
    card.dataset.rslCircuitReady = 'true';
    card.classList.add('rsl-circuit-card');
    const isActionable = card.matches('a[href], button:not(:disabled), [role="button"], [tabindex]:not([tabindex="-1"])') || card.hasAttribute('onclick');
    card.classList.add(isActionable ? 'rsl-circuit-card--action' : 'rsl-circuit-card--info');

    const circuit = document.createElementNS(svgNS, 'svg');
    circuit.setAttribute('preserveAspectRatio', 'none');
    circuit.setAttribute('aria-hidden', 'true');
    circuit.setAttribute('focusable', 'false');
    circuit.classList.add('rsl-card-circuit');

    const isStaffCard = Boolean(card.closest('#team'));
    const trace = document.createElementNS(svgNS, isStaffCard ? 'circle' : 'rect');
    trace.setAttribute('pathLength', '1000');
    circuit.append(trace);
    card.prepend(circuit);

    const fitCircuitToCard = () => {
      const bounds = card.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      circuit.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);

      const cardStyle = getComputedStyle(card);
      const borderWidth = parseFloat(cardStyle.borderTopWidth) || 0;
      const strokeInset = borderWidth + 0.8;
      if (isStaffCard) {
        trace.setAttribute('cx', bounds.width / 2);
        trace.setAttribute('cy', bounds.height / 2);
        trace.setAttribute('r', Math.max(0, Math.min(bounds.width, bounds.height) / 2 - strokeInset));
        return;
      }

      const radius = Math.max(0, (parseFloat(cardStyle.borderTopLeftRadius) || 0) - strokeInset);
      trace.setAttribute('x', strokeInset);
      trace.setAttribute('y', strokeInset);
      trace.setAttribute('width', Math.max(0, bounds.width - strokeInset * 2));
      trace.setAttribute('height', Math.max(0, bounds.height - strokeInset * 2));
      trace.setAttribute('rx', radius);
      trace.setAttribute('ry', radius);
    };
    fitCircuitToCard();
    if ('ResizeObserver' in window) new ResizeObserver(fitCircuitToCard).observe(card);
    else window.addEventListener('resize', fitCircuitToCard, { passive: true });

    if (card.matches('#services .landing-service-card:nth-child(3), #services .landing-service-card:nth-child(4)')) {
      card.style.setProperty('--rsl-circuit-color', '#f58220');
    }
  });
})();

(() => {
  const socials = document.querySelectorAll(
    'a[aria-label*="facebook" i], a[aria-label*="linkedin" i], a[aria-label*="instagram" i], a[aria-label*="youtube" i], a[aria-label*=" on x" i], a[aria-label*="tiktok" i]'
  );
  const svgNS = 'http://www.w3.org/2000/svg';

  socials.forEach((link) => {
    if (!link.querySelector('svg') || link.dataset.rslSocialCircuitReady === 'true') return;
    link.dataset.rslSocialCircuitReady = 'true';
    link.classList.add('rsl-social-circuit');

    const circuit = document.createElementNS(svgNS, 'svg');
    circuit.setAttribute('viewBox', '0 0 100 100');
    circuit.setAttribute('preserveAspectRatio', 'none');
    circuit.setAttribute('aria-hidden', 'true');
    circuit.setAttribute('focusable', 'false');
    circuit.classList.add('rsl-social-circuit-pulse');

    const trace = document.createElementNS(svgNS, 'circle');
    trace.setAttribute('cx', '50');
    trace.setAttribute('cy', '50');
    trace.setAttribute('r', '47');
    trace.setAttribute('pathLength', '1000');
    circuit.append(trace);
    link.prepend(circuit);
  });
})();
