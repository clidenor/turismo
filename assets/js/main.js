(function () {
  'use strict';

  const TOURS_DATA = [
    {
      id: 'piscinas-naturais',
      title: 'Trilha das Piscinas Naturais',
      duration: '3h • Aventura',
      price: 290,
      rating: '4.9',
      reviews: 68,
      categories: ['aventura', 'praia'],
      destination: 'Fernando de Noronha, PE',
      image: 'assets/images/tour-piscinas.jpg',
      alt: 'Trilha das Piscinas Naturais pelas falésias e águas cristalinas',
      description:
        'Caminhada guiada pelas falésias e mergulho livre em piscinas de águas cristalinas com guia local.',
      featured: true
    },
    {
      id: 'barco-snorkel',
      title: 'Passeio de Barco & Snorkel',
      duration: '6h • Marítimo',
      price: 450,
      rating: '5.0',
      reviews: 93,
      categories: ['praia'],
      destination: 'Fernando de Noronha, PE',
      image: 'assets/images/tour-barco.jpg',
      alt: 'Passeio de Barco e Snorkel em baía tropical preservada',
      description:
        'Navegação por baías preservadas, paradas para mergulho com vida marinha e almoço a bordo.',
      featured: true
    },
    {
      id: 'por-do-sol-falesias',
      title: 'Expedição Pôr do Sol & Falésias',
      duration: '4h • Sunset',
      price: 320,
      rating: '4.8',
      reviews: 39,
      categories: ['sunset', 'aventura'],
      destination: 'Lençóis Maranhenses, MA',
      image: 'assets/images/tour-sunset.jpg',
      alt: 'Expedição Pôr do Sol e Falésias em veículo 4x4',
      description:
        'Roteiro em veículo 4x4 até os mirantes mais altos para assistir ao pôr do sol com brinde especial.',
      featured: true
    },
    {
      id: 'costa-amalfitana-cultural',
      title: 'Roteiro Cultural Costa Amalfitana',
      duration: '5h • Cultural',
      price: 490,
      rating: '4.9',
      reviews: 54,
      categories: ['cultural'],
      destination: 'Costa Amalfitana, Itália',
      image: 'assets/images/tour-cultural.jpg',
      alt: 'Caminhada guiada por terraços históricos na Costa Amalfitana',
      description:
        'Visita guiada a vilarejos históricos, limoeiros seculares e mirantes panorâmicos sobre o Mediterrâneo.',
      featured: false
    },
    {
      id: 'lencois-lagoas-4x4',
      title: 'Lagoas Secretas dos Lençóis 4x4',
      duration: '7h • Aventura',
      price: 380,
      rating: '4.9',
      reviews: 71,
      categories: ['aventura', 'praia', 'sunset'],
      destination: 'Lençóis Maranhenses, MA',
      image: 'assets/images/dest-lencois.jpg',
      alt: 'Travessia pelas dunas e lagoas cristalinas dos Lençóis Maranhenses',
      description:
        'Travessia exclusiva por dunas preservadas com banho em lagoas isoladas e contemplação do entardecer.',
      featured: false
    },
    {
      id: 'baia-porcos-privativo',
      title: 'Veleiro Exclusivo Baía dos Porcos',
      duration: '4h • Marítimo',
      price: 520,
      rating: '5.0',
      reviews: 48,
      categories: ['praia', 'sunset'],
      destination: 'Fernando de Noronha, PE',
      image: 'assets/images/dest-noronha.jpg',
      alt: 'Navegação em frente ao Morro Dois Irmãos em Fernando de Noronha',
      description:
        'Experiência intimista para pequenos grupos em frente ao Morro Dois Irmãos com snorkel guiado.',
      featured: false
    }
  ];

  const state = {
    travelers: 2,
    activeFilter: 'todos',
    showAll: false,
    searchQuery: '',
    recaptchaVerified: false,
    recaptchaLoading: false,
    bookingTourPrice: 380,
    lastFocusedElement: null
  };

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function formatBRL(value) {
    return 'R$ ' + Number(value).toLocaleString('pt-BR');
  }

  function maskBrazilianPhone(raw) {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
    if (digits.length <= 10) {
      return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 6) + '-' + digits.slice(6);
    }
    return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
  }

  function initIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function initHeaderScroll() {
    const header = document.getElementById('site-header');
    const logo = document.querySelector('.logo-icon');
    if (!header) return;

    function syncHeader() {
      const scrolled = window.scrollY > 60;
      header.classList.toggle('is-scrolled', scrolled);
      if (logo) {
        logo.style.color = scrolled ? '#D9822B' : '#EBA04E';
      }
    }

    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', syncHeader, { passive: true });
  }

  function initGSAPAndScrollReveals() {
    const hasGSAP = Boolean(window.gsap && window.ScrollTrigger);
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    if (hasGSAP) {
      gsap.registerPlugin(ScrollTrigger);
      if (window.TextPlugin) gsap.registerPlugin(window.TextPlugin);
      if (window.ScrollToPlugin) gsap.registerPlugin(window.ScrollToPlugin);
    }

    const reduced = prefersReducedMotion();

    // Hero entrance choreography (snappy, settles within ~0.55s so first-fold controls appear immediately)
    if (hasGSAP && !reduced) {
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'transform,opacity' } });
      heroTl
        .fromTo('.hero-lead', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0)
        .fromTo('.hero-support', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42 }, 0.06)
        .fromTo('.hero-cta', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42 }, 0.1)
        .fromTo('.hero-badge', { opacity: 0 }, { opacity: 1, duration: 0.38 }, 0.14)
        .fromTo('.hero-search-bar', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.14);

      // Parallax Hero background
      gsap.to('.hero-bg', {
        yPercent: 22,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    }

    // Bulletproof Scroll Reveals:
    // Any element below the initial fold prepares at opacity 0 and animates smoothly when entering
    // or when scrolled past, guaranteeing nothing ever stays trapped invisible.
    if (reduced) return;

    function prepareForReveal(el, yOffset, scaleVal) {
      if (!el || el.dataset.revealed === 'true') return;
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.94) {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0,' + yOffset + 'px,0) scale(' + scaleVal + ')';
        el.dataset.pendingReveal = 'true';
      } else {
        el.dataset.revealed = 'true';
      }
    }

    function revealElement(el, delaySec) {
      if (!el || el.dataset.revealed === 'true') return;
      el.dataset.revealed = 'true';
      delete el.dataset.pendingReveal;

      if (hasGSAP) {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          scale: 1,
          clearProps: 'transform,opacity',
          duration: 0.72,
          delay: delaySec || 0,
          ease: 'power3.out'
        });
      } else {
        el.style.transition = 'opacity 550ms cubic-bezier(0.23,1,0.32,1), transform 550ms cubic-bezier(0.23,1,0.32,1)';
        el.style.opacity = '1';
        el.style.transform = 'none';
      }
    }

    const singleTargets = document.querySelectorAll('.reveal-eyebrow, .reveal-title, .reveal-subtitle, .reveal-card');
    singleTargets.forEach(function (el) {
      const yOffset = el.classList.contains('reveal-title') ? 36 : el.classList.contains('reveal-eyebrow') ? 16 : 24;
      const scaleVal = el.classList.contains('reveal-card') ? 0.97 : 1;
      prepareForReveal(el, yOffset, scaleVal);
    });

    const containers = document.querySelectorAll('.stagger-container');
    containers.forEach(function (container) {
      container.querySelectorAll('.stagger-card').forEach(function (card) {
        prepareForReveal(card, 42, 0.96);
      });
    });

    const leadGroups = document.querySelectorAll('.lead-input-group');
    leadGroups.forEach(function (grp) {
      prepareForReveal(grp, 22, 1);
    });

    function revealVisibleOrPassed() {
      const thresholdY = window.innerHeight * 0.94;

      document.querySelectorAll('[data-pending-reveal="true"]').forEach(function (el) {
        if (el.closest('.stagger-container') && el.classList.contains('stagger-card')) return;
        if (el.classList.contains('lead-input-group')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          const delay = el.classList.contains('reveal-subtitle') ? 0.1 : el.classList.contains('reveal-title') ? 0.04 : 0;
          revealElement(el, delay);
        }
      });

      containers.forEach(function (container) {
        const rect = container.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          const cards = container.querySelectorAll('.stagger-card[data-pending-reveal="true"]');
          cards.forEach(function (card, idx) {
            revealElement(card, idx * 0.085);
          });
        }
      });

      const leadForm = document.getElementById('lead-capture-form');
      if (leadForm && leadForm.getBoundingClientRect().top <= thresholdY) {
        leadForm.querySelectorAll('.lead-input-group[data-pending-reveal="true"]').forEach(function (grp, idx) {
          revealElement(grp, idx * 0.065);
        });
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const target = entry.target;
            if (target.classList.contains('stagger-container')) {
              target.querySelectorAll('.stagger-card[data-pending-reveal="true"]').forEach(function (card, idx) {
                revealElement(card, idx * 0.085);
              });
            } else if (target.id === 'lead-capture-form') {
              target.querySelectorAll('.lead-input-group[data-pending-reveal="true"]').forEach(function (grp, idx) {
                revealElement(grp, idx * 0.065);
              });
            } else {
              const delay = target.classList.contains('reveal-subtitle') ? 0.1 : target.classList.contains('reveal-title') ? 0.04 : 0;
              revealElement(target, delay);
            }
            observer.unobserve(target);
          });
        },
        { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
      );

      singleTargets.forEach(function (el) {
        if (el.dataset.pendingReveal === 'true') observer.observe(el);
      });
      containers.forEach(function (c) {
        observer.observe(c);
      });
      const leadFormEl = document.getElementById('lead-capture-form');
      if (leadFormEl) observer.observe(leadFormEl);
    }

    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    window.addEventListener('load', function () {
      revealVisibleOrPassed();
      if (hasGSAP) ScrollTrigger.refresh();
    });
    window.setTimeout(revealVisibleOrPassed, 250);

    // Animated Counters Stats
    const counters = document.querySelectorAll('.counter-num');
    function triggerCounter(numEl) {
      if (!numEl || numEl.dataset.counted === 'true') return;
      numEl.dataset.counted = 'true';
      const target = parseFloat(numEl.getAttribute('data-target') || '0');
      const decimals = parseInt(numEl.getAttribute('data-decimals') || '0', 10);
      const counterObj = { val: 0 };

      if (hasGSAP) {
        gsap.to(counterObj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: function () {
            numEl.textContent = decimals > 0 ? counterObj.val.toFixed(decimals) : Math.round(counterObj.val).toString();
          }
        });
      } else {
        numEl.textContent = decimals > 0 ? target.toFixed(decimals) : String(target);
      }
    }

    function checkCounters() {
      counters.forEach(function (el) {
        if (el.dataset.counted === 'true') return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.94) {
          triggerCounter(el);
        }
      });
    }

    window.addEventListener('scroll', checkCounters, { passive: true });
    checkCounters();

    // Subtle interactive tilt on desktop fine pointers for destination & tour cards
    if (hasGSAP && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.addEventListener('mousemove', function (e) {
        const card = e.target.closest('.interactive-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: relX * 4,
          rotateX: -relY * 4,
          duration: 0.35,
          ease: 'power2.out',
          transformPerspective: 900
        });
      });

      document.querySelectorAll('.interactive-card').forEach(function (card) {
        card.addEventListener('mouseleave', function () {
          gsap.to(card, {
            rotateY: 0,
            rotateX: 0,
            duration: 0.45,
            ease: 'power3.out',
            clearProps: 'transform'
          });
        });
      });
    }
  }

  function smoothScrollTo(selector) {
    const targetEl = document.querySelector(selector);
    if (!targetEl) return;
    if (window.gsap && window.ScrollToPlugin && !prefersReducedMotion()) {
      window.gsap.to(window, {
        duration: 0.75,
        scrollTo: { y: targetEl, offsetY: 84 },
        ease: 'power3.out'
      });
    } else {
      targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }

  function buildTourCardHTML(tour) {
    return (
      '<article class="stagger-card interactive-card glass-light rounded-2xl overflow-hidden flex flex-col">' +
      '  <div class="relative aspect-[16/10] overflow-hidden bg-[#0A4B54]/10">' +
      '    <img src="' + tour.image + '" alt="' + tour.alt + '" decoding="async" class="card-media w-full h-full object-cover" />' +
      '    <span class="absolute top-3.5 left-3.5 bg-[#0A4B54]/85 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full">' +
      tour.duration +
      '    </span>' +
      '  </div>' +
      '  <div class="p-6 flex-1 flex flex-col justify-between">' +
      '    <div>' +
      '      <div class="flex items-center gap-1.5 text-xs font-semibold text-[#D9822B] mb-2">' +
      '        <span>★ ' + tour.rating + '</span>' +
      '        <span class="text-[#122428]/55 font-normal">(' + tour.reviews + ' avaliações)</span>' +
      '      </div>' +
      '      <h3 class="font-serif text-xl font-bold text-[#0A4B54] leading-snug">' + tour.title + '</h3>' +
      '      <p class="mt-2.5 text-sm text-[#122428]/75 leading-relaxed">' + tour.description + '</p>' +
      '    </div>' +
      '    <div class="mt-6 pt-5 border-t border-[#0A4B54]/10 flex items-center justify-between gap-4">' +
      '      <div>' +
      '        <span class="block text-lg font-bold text-[#0A4B54]">' + formatBRL(tour.price) + '</span>' +
      '        <span class="block text-xs text-[#122428]/60">/ por pessoa</span>' +
      '      </div>' +
      '      <button type="button" data-open-booking="' + tour.title + '" data-tour-price="' + tour.price + '" class="btn-press cta-amber bg-[#D9822B] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md whitespace-nowrap">' +
      '        Reservar Agora' +
      '      </button>' +
      '    </div>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderTours() {
    const grid = document.getElementById('tours-grid');
    if (!grid) return;

    const query = state.searchQuery.trim().toLowerCase();
    let list = TOURS_DATA.filter(function (tour) {
      const matchesCategory =
        state.activeFilter === 'todos' || tour.categories.indexOf(state.activeFilter) !== -1;
      const matchesQuery =
        !query ||
        tour.title.toLowerCase().indexOf(query) !== -1 ||
        tour.destination.toLowerCase().indexOf(query) !== -1 ||
        tour.description.toLowerCase().indexOf(query) !== -1;
      return matchesCategory && matchesQuery;
    });

    if (state.activeFilter === 'todos' && !state.showAll && !query) {
      list = list.filter(function (tour) {
        return tour.featured;
      });
    }

    const feedbackEl = document.getElementById('active-search-feedback');
    const feedbackLabel = document.getElementById('active-search-label');
    if (feedbackEl && feedbackLabel) {
      if (query) {
        feedbackEl.classList.remove('hidden');
        feedbackLabel.textContent =
          'Resultados para "' + state.searchQuery.trim() + '" (' + list.length + ' encontrados)';
      } else {
        feedbackEl.classList.add('hidden');
      }
    }

    grid.classList.add('is-filtering');
    window.setTimeout(function () {
      if (!list.length) {
        const safeQuery = escapeHTML(state.searchQuery.trim());
        grid.innerHTML =
          '<div class="col-span-full glass-light rounded-2xl p-10 text-center space-y-3">' +
          '  <p class="font-serif text-xl font-bold text-[#0A4B54]">Nenhum passeio encontrado para "' + safeQuery + '"</p>' +
          '  <p class="text-sm text-[#122428]/70">Explore todos os nossos roteiros disponíveis ou solicite um itinerário sob medida.</p>' +
          '</div>';
      } else {
        grid.innerHTML = list.map(buildTourCardHTML).join('');
      }
      grid.classList.remove('is-filtering');
      if (window.gsap && !prefersReducedMotion()) {
        window.gsap.fromTo(
          grid.children,
          { y: 18, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    }, prefersReducedMotion() ? 0 : 120);
  }

  function updateFilterTabsUI(activeFilter) {
    document.querySelectorAll('.pill-filter').forEach(function (tab) {
      const isSelected = tab.getAttribute('data-filter') === activeFilter;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      if (isSelected) {
        tab.className =
          'pill-filter btn-press px-4 py-2 rounded-full text-sm font-semibold bg-[#0A4B54] text-white shadow-sm whitespace-nowrap';
      } else {
        tab.className =
          'pill-filter btn-press px-4 py-2 rounded-full text-sm font-medium bg-white/80 text-[#0A4B54] border border-[#0A4B54]/15 hover:border-[#0A4B54]/35 whitespace-nowrap';
      }
    });
  }

  function initSearchAndTours() {
    const decBtn = document.getElementById('travelers-dec');
    const incBtn = document.getElementById('travelers-inc');
    const display = document.getElementById('travelers-display');
    const dateInput = document.getElementById('search-date');
    const bookingDateInput = document.getElementById('booking-date');
    const todayISO = new Date().toISOString().split('T')[0];

    if (dateInput) dateInput.min = todayISO;
    if (bookingDateInput) {
      bookingDateInput.min = todayISO;
      bookingDateInput.value = todayISO;
    }

    function syncTravelersDisplay() {
      if (!display) return;
      display.textContent = state.travelers + (state.travelers === 1 ? ' Adulto' : ' Adultos');
    }

    if (decBtn) {
      decBtn.addEventListener('click', function () {
        if (state.travelers > 1) {
          state.travelers -= 1;
          syncTravelersDisplay();
        }
      });
    }

    if (incBtn) {
      incBtn.addEventListener('click', function () {
        if (state.travelers < 12) {
          state.travelers += 1;
          syncTravelersDisplay();
        }
      });
    }

    document.querySelectorAll('.pill-filter').forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.activeFilter = tab.getAttribute('data-filter') || 'todos';
        updateFilterTabsUI(state.activeFilter);
        renderTours();
      });
    });

    const toggleAllBtn = document.getElementById('toggle-all-tours');
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', function () {
        state.showAll = !state.showAll;
        state.activeFilter = 'todos';
        state.searchQuery = '';
        updateFilterTabsUI('todos');
        renderTours();
        const span = toggleAllBtn.querySelector('span');
        if (span) {
          span.textContent = state.showAll ? 'Mostrar Apenas Destaques' : 'Ver Todos os Passeios';
        }
      });
    }

    const clearFilterBtn = document.getElementById('clear-search-filter');
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', function () {
        state.searchQuery = '';
        state.activeFilter = 'todos';
        const destInput = document.getElementById('search-destination');
        const typeInput = document.getElementById('search-type');
        const typeSelected = document.getElementById('search-type-selected');
        if (destInput) destInput.value = '';
        if (typeInput) typeInput.value = 'todos';
        if (typeSelected) typeSelected.textContent = 'Todos os passeios';
        updateFilterTabsUI('todos');
        renderTours();
      });
    }

    document.querySelectorAll('[data-select-destination]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        const cat = trigger.getAttribute('data-select-destination') || 'todos';
        if (trigger.tagName === 'A') e.preventDefault();
        state.activeFilter = cat;
        state.searchQuery = '';
        updateFilterTabsUI(cat);
        renderTours();
        smoothScrollTo('#passeios');
      });
    });

    document.querySelectorAll('[data-filter-reset]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        state.showAll = true;
        state.activeFilter = 'todos';
        state.searchQuery = '';
        updateFilterTabsUI('todos');
        renderTours();
        if (toggleAllBtn && toggleAllBtn.querySelector('span')) {
          toggleAllBtn.querySelector('span').textContent = 'Mostrar Apenas Destaques';
        }
        smoothScrollTo('#passeios');
      });
    });

    const searchForm = document.getElementById('hero-search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const destInput = document.getElementById('search-destination');
        const typeSelect = document.getElementById('search-type');
        state.searchQuery = destInput ? destInput.value : '';
        state.activeFilter = typeSelect ? typeSelect.value : 'todos';
        state.showAll = true;
        updateFilterTabsUI(state.activeFilter);
        renderTours();
        smoothScrollTo('#passeios');
      });
    }

    const headerSearchBtn = document.getElementById('header-search-btn');
    if (headerSearchBtn) {
      headerSearchBtn.addEventListener('click', function () {
        smoothScrollTo('#hero-search-form');
        const destInput = document.getElementById('search-destination');
        if (destInput) {
          window.setTimeout(function () {
            destInput.focus();
          }, 450);
        }
      });
    }
  }

  function initCustomDropdowns() {
    const dropdowns = document.querySelectorAll('[data-custom-dropdown]');
    if (!dropdowns.length) return;

    function closeAll(except) {
      dropdowns.forEach(function (dd) {
        if (dd === except) return;
        const menu = dd.querySelector('.custom-dropdown-menu');
        const trigger = dd.querySelector('button[aria-haspopup="listbox"]');
        const chevron = dd.querySelector('.dropdown-chevron');
        if (menu) menu.classList.add('hidden');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        if (chevron) chevron.style.transform = '';
      });
    }

    dropdowns.forEach(function (dd) {
      const targetId = dd.getAttribute('data-custom-dropdown');
      const hiddenInput = document.getElementById(targetId);
      const trigger = dd.querySelector('button[aria-haspopup="listbox"]');
      const selectedSpan = dd.querySelector('#' + targetId + '-selected');
      const menu = dd.querySelector('.custom-dropdown-menu');
      const chevron = dd.querySelector('.dropdown-chevron');
      const options = dd.querySelectorAll('[role="option"]');

      if (!trigger || !menu || !hiddenInput || !selectedSpan) return;

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        const isOpen = !menu.classList.contains('hidden');
        closeAll(dd);
        if (isOpen) {
          menu.classList.add('hidden');
          trigger.setAttribute('aria-expanded', 'false');
          if (chevron) chevron.style.transform = '';
        } else {
          menu.classList.remove('hidden');
          trigger.setAttribute('aria-expanded', 'true');
          if (chevron) chevron.style.transform = 'rotate(180deg)';
        }
      });

      options.forEach(function (opt) {
        opt.addEventListener('click', function () {
          const val = opt.getAttribute('data-value') || '';
          const label = opt.textContent.trim();
          hiddenInput.value = val;
          selectedSpan.textContent = label;
          selectedSpan.classList.remove('text-[#122428]/55');
          options.forEach(function (o) {
            const active = o === opt;
            o.setAttribute('aria-selected', active ? 'true' : 'false');
            o.classList.toggle('font-semibold', active);
            o.classList.toggle('text-[#0A4B54]', active);
          });
          menu.classList.add('hidden');
          trigger.setAttribute('aria-expanded', 'false');
          if (chevron) chevron.style.transform = '';
        });
      });
    });

    document.addEventListener('click', function () {
      closeAll(null);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll(null);
    });
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    state.lastFocusedElement = document.activeElement;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    const closeBtn = modal.querySelector('[data-close-modal]');
    if (closeBtn) {
      window.setTimeout(function () {
        closeBtn.focus();
      }, 60);
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function initModalsAndDrawer() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const closeBtn = document.getElementById('mobile-menu-close');
    const drawer = document.getElementById('mobile-drawer');

    function openMobileDrawer() {
      if (!drawer || !toggleBtn) return;
      drawer.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (window.gsap && !prefersReducedMotion()) {
        window.gsap.fromTo(
          drawer.querySelectorAll('.mobile-nav-link'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, stagger: 0.045, ease: 'power3.out' }
        );
      }
    }

    function closeMobileDrawer() {
      if (!drawer || !toggleBtn) return;
      drawer.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      window.dispatchEvent(new Event('scroll'));
    }

    if (toggleBtn) toggleBtn.addEventListener('click', openMobileDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
    document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
      link.addEventListener('click', closeMobileDrawer);
    });

    document.addEventListener('click', function (e) {
      const privacyTrigger = e.target.closest('[data-open-privacy]');
      if (privacyTrigger) {
        e.preventDefault();
        openModal('privacy-modal');
        return;
      }

      const closeTrigger = e.target.closest('[data-close-modal]');
      if (closeTrigger) {
        closeModal(closeTrigger.getAttribute('data-close-modal'));
        return;
      }

      const bookingTrigger = e.target.closest('[data-open-booking]');
      if (bookingTrigger) {
        const tourName = bookingTrigger.getAttribute('data-open-booking') || 'Passeio Personalizado';
        const price = parseInt(bookingTrigger.getAttribute('data-tour-price') || '380', 10);
        state.bookingTourPrice = price;

        const nameEl = document.getElementById('booking-tour-name');
        const travelersInput = document.getElementById('booking-travelers');
        const dateSearch = document.getElementById('search-date');
        const dateBooking = document.getElementById('booking-date');
        const successBox = document.getElementById('booking-modal-success');

        if (nameEl) nameEl.textContent = tourName;
        if (travelersInput) travelersInput.value = String(state.travelers);
        if (dateSearch && dateSearch.value && dateBooking) dateBooking.value = dateSearch.value;
        if (successBox) successBox.classList.add('hidden');

        updateBookingTotals();
        closeMobileDrawer();
        openModal('booking-modal');
      }
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.is-open').forEach(function (m) {
          closeModal(m.id);
        });
        closeMobileDrawer();
      }
    });

    const travelersBookingInput = document.getElementById('booking-travelers');
    if (travelersBookingInput) {
      travelersBookingInput.addEventListener('input', updateBookingTotals);
    }

    const bookingPhone = document.getElementById('booking-phone');
    if (bookingPhone) {
      bookingPhone.addEventListener('input', function () {
        bookingPhone.value = maskBrazilianPhone(bookingPhone.value);
      });
    }

    const bookingForm = document.getElementById('booking-modal-form');
    if (bookingForm) {
      bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const successBox = document.getElementById('booking-modal-success');
        const tourName = document.getElementById('booking-tour-name')?.textContent || 'Passeio';
        const clientName = document.getElementById('booking-name')?.value || 'Viajante';
        if (successBox) {
          successBox.classList.remove('hidden');
          const msg =
            'Pré-reserva recebida, ' +
            clientName +
            '! Nossa equipe enviará a confirmação e o cupom de 15% OFF para "' +
            tourName +
            '" pelo WhatsApp em instantes.';
          if (window.gsap && window.TextPlugin && !prefersReducedMotion()) {
            successBox.textContent = '';
            window.gsap.to(successBox, { duration: 0.9, text: msg, ease: 'none' });
          } else {
            successBox.textContent = msg;
          }
        }
      });
    }
  }

  function updateBookingTotals() {
    const qtyInput = document.getElementById('booking-travelers');
    const totalEl = document.getElementById('booking-total-price');
    const labelEl = document.getElementById('booking-travelers-label');
    const qty = Math.max(1, Math.min(12, parseInt(qtyInput?.value || '2', 10) || 2));
    if (totalEl) totalEl.textContent = formatBRL(state.bookingTourPrice * qty);
    if (labelEl) labelEl.textContent = qty + (qty === 1 ? ' Adulto' : ' Adultos');
  }

  function initAnchorNavigation() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      if (anchor.hasAttribute('data-select-destination') || anchor.hasAttribute('data-filter-reset')) {
        return;
      }
      anchor.addEventListener('click', function (e) {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        smoothScrollTo(href);
      });
    });
  }

  function initLeadFormAndRecaptcha() {
    const whatsappInput = document.getElementById('lead-whatsapp');
    if (whatsappInput) {
      whatsappInput.addEventListener('input', function () {
        whatsappInput.value = maskBrazilianPhone(whatsappInput.value);
      });
    }

    const recaptchaTrigger = document.getElementById('recaptcha-trigger');
    const recaptchaBox = document.getElementById('recaptcha-box');
    const recaptchaLabel = document.getElementById('recaptcha-label');

    if (recaptchaTrigger && recaptchaBox && recaptchaLabel) {
      recaptchaTrigger.addEventListener('click', function () {
        if (state.recaptchaVerified || state.recaptchaLoading) return;
        state.recaptchaLoading = true;
        recaptchaBox.innerHTML =
          '<span class="w-3.5 h-3.5 rounded-full border-2 border-[#0A4B54]/30 border-t-[#D9822B] animate-spin-smooth"></span>';

        window.setTimeout(function () {
          state.recaptchaLoading = false;
          state.recaptchaVerified = true;
          recaptchaTrigger.setAttribute('aria-checked', 'true');
          recaptchaBox.classList.remove('border-[#0A4B54]/40', 'bg-white');
          recaptchaBox.classList.add('border-emerald-600', 'bg-emerald-600', 'text-white');
          recaptchaBox.innerHTML =
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

          if (window.gsap && window.TextPlugin && !prefersReducedMotion()) {
            window.gsap.to(recaptchaLabel, {
              duration: 0.45,
              text: 'Verificado com segurança ✓',
              ease: 'none'
            });
          } else {
            recaptchaLabel.textContent = 'Verificado com segurança ✓';
          }
        }, 480);
      });
    }

    const leadForm = document.getElementById('lead-capture-form');
    const errorEl = document.getElementById('lead-form-error');
    const successEl = document.getElementById('lead-form-success');
    const successText = document.getElementById('lead-success-text');

    if (leadForm) {
      leadForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errorEl) errorEl.classList.add('hidden');

        if (!state.recaptchaVerified) {
          if (errorEl) {
            errorEl.textContent = 'Por favor, confirme a verificação "Não sou um robô" antes de enviar.';
            errorEl.classList.remove('hidden');
          }
          return;
        }

        const destValCheck = document.getElementById('lead-destination')?.value?.trim();
        if (!destValCheck) {
          if (errorEl) {
            errorEl.textContent = 'Por favor, selecione o destino de interesse.';
            errorEl.classList.remove('hidden');
          }
          return;
        }

        const lgpdConsent = document.getElementById('lead-lgpd-consent');
        if (!lgpdConsent || !lgpdConsent.checked) {
          if (errorEl) {
            errorEl.textContent = 'É necessário aceitar a Política de Privacidade para receber os roteiros.';
            errorEl.classList.remove('hidden');
          }
          return;
        }

        const nameVal = document.getElementById('lead-name')?.value?.trim() || 'Viajante';
        const destVal = document.getElementById('lead-destination')?.value || 'destinos ExploreX';

        if (successEl && successText) {
          successEl.classList.remove('hidden');
          const msg =
            'Tudo certo, ' +
            nameVal +
            '! Enviamos os roteiros exclusivos de ' +
            destVal +
            ' e seu voucher de 15% OFF para seu e-mail e WhatsApp.';
          if (window.gsap && window.TextPlugin && !prefersReducedMotion()) {
            successText.textContent = '';
            window.gsap.to(successText, { duration: 1.0, text: msg, ease: 'none' });
          } else {
            successText.textContent = msg;
          }
        }
      });
    }
  }

  function initLGPDAndWhatsApp() {
    const STORAGE_KEY = 'explorex_lgpd_consent';
    const banner = document.getElementById('lgpd-banner');
    const acceptBtn = document.getElementById('lgpd-accept-btn');
    const prefsBtn = document.getElementById('lgpd-preferences-btn');
    const prefsPanel = document.getElementById('lgpd-preferences-panel');
    const savePrefsBtn = document.getElementById('lgpd-save-prefs-btn');
    const reopenCookiesBtn = document.getElementById('reopen-cookie-settings');

    let bannerShown = false;

    function showBanner() {
      if (!banner || bannerShown) return;
      bannerShown = true;
      banner.classList.remove('hidden');
      if (window.gsap && !prefersReducedMotion()) {
        window.gsap.fromTo(
          banner,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }
        );
      }
    }

    function hideBannerAndSave(preferences) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      } catch (_err) {
        // Storage unavailable in restricted browser context
      }
      if (!banner) return;
      bannerShown = false;
      if (window.gsap && !prefersReducedMotion()) {
        window.gsap.to(banner, {
          opacity: 0,
          y: 18,
          duration: 0.3,
          ease: 'power2.out',
          onComplete: function () {
            banner.classList.add('hidden');
          }
        });
      } else {
        banner.classList.add('hidden');
      }
    }

    let hasConsent = false;
    try {
      hasConsent = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch (_err) {
      hasConsent = false;
    }

    if (!hasConsent) {
      function onFirstScroll() {
        if (window.scrollY > 90) {
          showBanner();
          window.removeEventListener('scroll', onFirstScroll);
        }
      }
      window.addEventListener('scroll', onFirstScroll, { passive: true });
      window.setTimeout(showBanner, 2800);
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        hideBannerAndSave({ essential: true, analytics: true, personalization: true, ts: Date.now() });
      });
    }

    if (prefsBtn && prefsPanel) {
      prefsBtn.addEventListener('click', function () {
        prefsPanel.classList.toggle('hidden');
      });
    }

    if (savePrefsBtn) {
      savePrefsBtn.addEventListener('click', function () {
        const analytics = Boolean(document.getElementById('cookie-analytics')?.checked);
        const personalization = Boolean(document.getElementById('cookie-personalization')?.checked);
        hideBannerAndSave({
          essential: true,
          analytics: analytics,
          personalization: personalization,
          ts: Date.now()
        });
      });
    }

    if (reopenCookiesBtn) {
      reopenCookiesBtn.addEventListener('click', function () {
        if (prefsPanel) prefsPanel.classList.remove('hidden');
        bannerShown = false;
        showBanner();
      });
    }

    // Floating WhatsApp welcome bubble appears smoothly after scroll past hero, and auto-hides over #contato form
    const waBubble = document.getElementById('whatsapp-bubble');
    const waClose = document.getElementById('whatsapp-bubble-close');
    const contactSection = document.getElementById('contato');
    if (waBubble) {
      let waBubbleDismissed = false;

      function isContactFormInView() {
        if (!contactSection) return false;
        const rect = contactSection.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.85 && rect.bottom > 120;
      }

      function hideWaBubble() {
        if (waBubble.classList.contains('hidden')) return;
        waBubble.classList.add('hidden');
      }

      function showWaBubble() {
        if (waBubbleDismissed || !waBubble.classList.contains('hidden') || isContactFormInView()) return;
        waBubble.classList.remove('hidden');
        if (window.gsap && !prefersReducedMotion()) {
          window.gsap.fromTo(
            waBubble,
            { scale: 0.92, y: 12, opacity: 0 },
            { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }
          );
        }
      }

      const bubbleTimer = window.setTimeout(function () {
        if (window.scrollY >= 140 && !isContactFormInView()) {
          showWaBubble();
        }
      }, 4000);
      const idleTimer = window.setTimeout(function () {
        if (window.innerWidth >= 768 && !isContactFormInView()) showWaBubble();
      }, 9000);

      function onScrollForWa() {
        if (waBubbleDismissed) return;
        if (isContactFormInView()) {
          hideWaBubble();
          return;
        }
        if (window.scrollY >= 180) {
          showWaBubble();
        }
      }
      window.addEventListener('scroll', onScrollForWa, { passive: true });

      if (contactSection) {
        contactSection.addEventListener('focusin', function () {
          waBubbleDismissed = true;
          hideWaBubble();
        });
      }

      if (waClose) {
        waClose.addEventListener('click', function () {
          waBubbleDismissed = true;
          window.clearTimeout(bubbleTimer);
          window.clearTimeout(idleTimer);
          if (window.gsap && !prefersReducedMotion()) {
            window.gsap.to(waBubble, {
              opacity: 0,
              scale: 0.94,
              duration: 0.2,
              onComplete: function () {
                waBubble.classList.add('hidden');
              }
            });
          } else {
            waBubble.classList.add('hidden');
          }
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initIcons();
    initHeaderScroll();
    initGSAPAndScrollReveals();
    initCustomDropdowns();
    initSearchAndTours();
    initModalsAndDrawer();
    initAnchorNavigation();
    initLeadFormAndRecaptcha();
    initLGPDAndWhatsApp();
  });
})();
