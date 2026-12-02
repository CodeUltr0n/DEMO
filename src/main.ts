import { animate, inView, motionValue, scroll, springValue, stagger } from 'motion';

import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/motion.css';

import {
  COLLECTIONS,
  CollectionId,
  EXPERIENCE_CHAPTERS,
  FAQS,
  GALLERY_SLIDES,
  HOLIDAY_PACKAGES,
  HolidayPackage,
  UK_AIRPORTS,
} from './data/holidays';
import { initNavbar } from './components/navbar';
import {
  computePackagePricePp,
  initDialogLightDismiss,
  initEnquiryModal,
  initPackageModal,
  SearchFilterState,
} from './components/modal';
import { iconCheck } from './utils/icons';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const state: {
  collection: CollectionId;
  query: string;
  sort: SortOption;
  chapterIndex: number;
  galleryPage: number;
  search: SearchFilterState;
} = {
  collection: 'all',
  query: '',
  sort: 'featured',
  chapterIndex: 0,
  galleryPage: 0,
  search: {
    airport: 'LGW',
    nights: 7,
    guests: 2,
    departureMonth: 'May 2026',
  },
};

let openPackageModal: (pkg: HolidayPackage, s: SearchFilterState) => void = () => {};
let openEnquiryModal: (prefill?: string) => void = () => {};

function isTouchOrCompact(): boolean {
  return matchMedia('(max-width: 64rem), (hover: none), (pointer: coarse)').matches;
}

function openPackageById(id?: string): void {
  if (!id) return;
  const pkg = HOLIDAY_PACKAGES.find((p) => p.id === id);
  if (pkg) openPackageModal(pkg, state.search);
}

function scrollToSection(id: string): void {
  const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
  document.getElementById(id)?.scrollIntoView({ behavior });
}

function renderStars(stars: number): string {
  return '★'.repeat(stars);
}

/* ==========================================================================
   FRAMER MOTION SCROLL PORTALS (Unhurried Spring-Damped Hero & Circular Portals)
   ========================================================================== */
function initScrollPortals(): void {
  const heroStage = document.getElementById('hero-stage');
  const circularStage = document.getElementById('circular-portal-stage');
  const circularMask = document.getElementById('circular-portal-mask');

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroStage?.style.setProperty('--hero-p', '0');
    circularMask?.style.setProperty('--portal-p', '1');
    return;
  }

  if (heroStage) {
    const heroRaw = motionValue(0);
    const heroSmooth = springValue(heroRaw, {
      stiffness: 68,
      damping: 24,
      mass: 0.9,
    });

    heroSmooth.on('change', (v) => {
      heroStage.style.setProperty('--hero-p', v.toFixed(4));
      heroStage.classList.toggle('is-shrunk', v > 0.35);
    });

    scroll(
      (progress: number) => {
        heroRaw.set(Math.min(1, Math.max(0, progress)));
      },
      {
        target: heroStage,
        offset: ['start start', 'end end'],
      }
    );
  }

  if (circularStage && circularMask) {
    const portalRaw = motionValue(0.18);
    const portalSmooth = springValue(portalRaw, {
      stiffness: 64,
      damping: 24,
      mass: 0.95,
    });

    portalSmooth.on('change', (v) => {
      circularMask.style.setProperty('--portal-p', v.toFixed(4));
    });

    scroll(
      (progress: number) => {
        portalRaw.set(Math.min(1, Math.max(0, progress)));
      },
      {
        target: circularStage,
        offset: ['start end', 'center center'],
      }
    );
  }
}

/* ==========================================================================
   FRAMER MOTION MAGNETIC "NEXT" CURSOR (Desktop Mouse Only — Hidden on Mobile/Tablet)
   ========================================================================== */
function attachMagneticNextCursor(
  zoneEl: HTMLElement | null,
  cursorEl: HTMLElement | null,
  onAdvance: () => void,
  options: { interactiveSelector?: string } = {}
): void {
  if (!zoneEl || !cursorEl) return;

  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return;

  const innerEl = cursorEl.querySelector<HTMLElement>('.cursor-bubble-inner') ?? cursorEl;

  const xRaw = motionValue(zoneEl.clientWidth * 0.78);
  const yRaw = motionValue(zoneEl.clientHeight * 0.5);
  const xSpring = springValue(xRaw, { stiffness: 120, damping: 24, mass: 0.75 });
  const ySpring = springValue(yRaw, { stiffness: 120, damping: 24, mass: 0.75 });

  const updateTransform = (): void => {
    cursorEl.style.transform = `translate3d(${xSpring.get().toFixed(1)}px, ${ySpring.get().toFixed(1)}px, 0) translate(-50%, -50%)`;
  };

  xSpring.on('change', updateTransform);
  ySpring.on('change', updateTransform);

  let visible = false;

  const setCursorVisible = (show: boolean): void => {
    if (visible === show) return;
    visible = show;
    if (show) {
      zoneEl.classList.add('is-mouse-active');
      animate(
        innerEl,
        { opacity: 1, scale: 1 },
        { duration: 0.42, ease: LUXURY_EASE }
      );
    } else {
      zoneEl.classList.remove('is-mouse-active');
      animate(
        innerEl,
        { opacity: 0, scale: 0.72 },
        { duration: 0.34, ease: LUXURY_EASE }
      );
    }
  };

  const snapAtCursor = (px: number, py: number): void => {
    xRaw.jump(px);
    yRaw.jump(py);
    xSpring.jump(px);
    ySpring.jump(py);
    cursorEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
  };

  zoneEl.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || isTouchOrCompact()) {
      setCursorVisible(false);
      return;
    }
    const rect = zoneEl.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    snapAtCursor(px, py);

    const overInteractive =
      options.interactiveSelector &&
      (e.target as Element | null)?.closest(options.interactiveSelector) !== null;
    setCursorVisible(!overInteractive);
  });

  zoneEl.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || isTouchOrCompact()) {
      setCursorVisible(false);
      return;
    }
    const rect = zoneEl.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const overInteractive =
      options.interactiveSelector &&
      (e.target as Element | null)?.closest(options.interactiveSelector) !== null;

    if (!visible && !overInteractive) {
      snapAtCursor(px, py);
    } else {
      xRaw.set(px);
      yRaw.set(py);
    }
    setCursorVisible(!overInteractive);
  });

  zoneEl.addEventListener('pointerleave', () => {
    setCursorVisible(false);
  });

  window.addEventListener(
    'resize',
    () => {
      if (isTouchOrCompact()) setCursorVisible(false);
    },
    { passive: true }
  );

  zoneEl.addEventListener('click', (e) => {
    if (isTouchOrCompact()) return;
    if ((e.target as Element | null)?.closest('#chapter-next-btn')) return;
    if (
      options.interactiveSelector &&
      (e.target as Element | null)?.closest(options.interactiveSelector)
    ) {
      return;
    }
    animate(
      innerEl,
      { scale: [1, 0.88, 1] },
      { duration: 0.38, ease: LUXURY_EASE }
    );
    onAdvance();
  });
}

/* ==========================================================================
   VINEYARD-STYLE EXPERIENCE STAGE (Desktop Mouse Crossfade + Mobile/Tablet Touch Snap Scroll)
   ========================================================================== */
function initChapterStage(): void {
  const stageEl = document.getElementById('experiences');
  const bgContainer = document.getElementById('chapter-backgrounds');
  const touchScroller = document.getElementById('chapter-touch-scroller');
  const centerEl = document.querySelector<HTMLElement>('.chapter-center');
  const titleEl = document.getElementById('chapter-active-title');
  const subtitleEl = document.getElementById('chapter-active-subtitle');
  const descEl = document.getElementById('chapter-active-desc');
  const prevLabel = document.getElementById('chapter-prev-label');
  const nextLabel = document.getElementById('chapter-next-label');
  const enquireBtn = document.getElementById('chapter-enquire-btn');
  const exploreBtn = document.getElementById('chapter-explore-btn');
  const nextBtn = document.getElementById('chapter-next-btn');
  const progressBar = document.getElementById('chapter-progress-bar');
  const counterEl = document.getElementById('chapter-counter');

  if (!bgContainer) return;

  bgContainer.innerHTML = EXPERIENCE_CHAPTERS.map(
    (chap, idx) => `
      <div class="chapter-bg-slide${idx === 0 ? ' is-active' : ''}">
        <img src="${chap.image}" alt="${chap.imageAlt}" width="1200" height="750" loading="lazy">
      </div>
    `
  ).join('');

  if (touchScroller) {
    touchScroller.innerHTML = EXPERIENCE_CHAPTERS.map(
      (chap) => `
        <article class="chapter-touch-slide">
          <img src="${chap.image}" alt="${chap.imageAlt}" width="1200" height="750" decoding="async">
          <div class="chapter-touch-slide__scrim" aria-hidden="true"></div>
          <div class="chapter-touch-slide__content">
            <h2 class="chapter-title">${chap.title}</h2>
            <p class="chapter-subtitle">${chap.subtitle}</p>
            <p class="chapter-desc">${chap.description}</p>
            <div class="chapter-actions">
              <button type="button" class="btn btn--accent" data-chap-enquire="${chap.title}">${chap.primaryCta}</button>
              <button type="button" class="btn btn--outline-light" data-chap-filter="${chap.collectionFilter}">${chap.secondaryCta}</button>
            </div>
          </div>
        </article>
      `
    ).join('');

    touchScroller.querySelectorAll<HTMLButtonElement>('[data-chap-enquire]').forEach((btn) => {
      btn.addEventListener('click', () => openEnquiryModal(btn.dataset.chapEnquire));
    });
    touchScroller.querySelectorAll<HTMLButtonElement>('[data-chap-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateToCollection((btn.dataset.chapFilter as CollectionId) || 'all');
      });
    });

    touchScroller.addEventListener(
      'scroll',
      () => {
        const w = touchScroller.clientWidth || 1;
        const total = EXPERIENCE_CHAPTERS.length;
        const rawIndex = Math.round(touchScroller.scrollLeft / w);
        const clamped = Math.min(total - 1, Math.max(0, rawIndex));
        const ratio = Math.min(1, Math.max(0, touchScroller.scrollLeft / Math.max(1, w * (total - 1))));
        if (progressBar) {
          progressBar.style.transform = `translateX(${ratio * 300}%)`;
        }
        if (counterEl) {
          counterEl.textContent = `${clamped + 1} / ${total}`;
        }
      },
      { passive: true }
    );
  }

  const slides = Array.from(bgContainer.querySelectorAll<HTMLElement>('.chapter-bg-slide'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const syncChapter = (withMotion: boolean): void => {
    const total = EXPERIENCE_CHAPTERS.length;
    const current = EXPERIENCE_CHAPTERS[state.chapterIndex];
    const prev = EXPERIENCE_CHAPTERS[(state.chapterIndex - 1 + total) % total];
    const next = EXPERIENCE_CHAPTERS[(state.chapterIndex + 1) % total];

    slides.forEach((s, i) => s.classList.toggle('is-active', i === state.chapterIndex));
    if (titleEl) titleEl.textContent = current.title;
    if (subtitleEl) subtitleEl.textContent = current.subtitle;
    if (descEl) descEl.textContent = current.description;
    if (prevLabel) prevLabel.textContent = prev.label;
    if (nextLabel) nextLabel.textContent = next.label;
    if (enquireBtn) enquireBtn.textContent = current.primaryCta;
    if (exploreBtn) exploreBtn.textContent = current.secondaryCta;
    if (counterEl) counterEl.textContent = `${state.chapterIndex + 1} / ${total}`;

    if (progressBar) {
      if (withMotion && !reduced) {
        animate(
          progressBar,
          { x: `${state.chapterIndex * 100}%` },
          { duration: 0.72, ease: LUXURY_EASE }
        );
      } else {
        progressBar.style.transform = `translateX(${state.chapterIndex * 100}%)`;
      }
    }

    if (withMotion && centerEl && !reduced) {
      animate(
        centerEl,
        { opacity: [0.25, 1], y: [14, 0] },
        { duration: 0.85, ease: LUXURY_EASE }
      );
    }
  };

  const advanceChapter = (): void => {
    state.chapterIndex = (state.chapterIndex + 1) % EXPERIENCE_CHAPTERS.length;
    syncChapter(true);
  };

  nextBtn?.addEventListener('click', advanceChapter);

  attachMagneticNextCursor(stageEl, nextBtn, advanceChapter, {
    interactiveSelector: '.chapter-center button, .chapter-center a',
  });

  enquireBtn?.addEventListener('click', () => {
    const chap = EXPERIENCE_CHAPTERS[state.chapterIndex];
    openEnquiryModal(chap.title);
  });

  exploreBtn?.addEventListener('click', () => {
    const chap = EXPERIENCE_CHAPTERS[state.chapterIndex];
    navigateToCollection(chap.collectionFilter);
  });

  syncChapter(false);
}

/* ==========================================================================
   CURATED PACKAGES & COLLECTION TABS (Full Card Click Sensitive)
   ========================================================================== */
function getFilteredPackages(): HolidayPackage[] {
  const q = state.query.trim().toLowerCase();

  const matches = HOLIDAY_PACKAGES.filter((pkg) => {
    const matchCollection =
      state.collection === 'all' || pkg.collections.includes(state.collection);
    const matchQuery =
      q === '' ||
      pkg.name.toLowerCase().includes(q) ||
      pkg.location.toLowerCase().includes(q) ||
      pkg.country.toLowerCase().includes(q) ||
      pkg.region.toLowerCase().includes(q);
    return matchCollection && matchQuery;
  });

  const sorted = [...matches];
  if (state.sort === 'price-asc') {
    sorted.sort(
      (a, b) =>
        computePackagePricePp(a, a.boardOptions[0].basis, state.search.airport, state.search.nights) -
        computePackagePricePp(b, b.boardOptions[0].basis, state.search.airport, state.search.nights)
    );
  } else if (state.sort === 'price-desc') {
    sorted.sort(
      (a, b) =>
        computePackagePricePp(b, b.boardOptions[0].basis, state.search.airport, state.search.nights) -
        computePackagePricePp(a, a.boardOptions[0].basis, state.search.airport, state.search.nights)
    );
  } else if (state.sort === 'rating-desc') {
    sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
  }

  return sorted;
}

function renderPackages(animateCards = false): void {
  const grid = document.getElementById('packages-grid');
  const statusEl = document.getElementById('results-live-status');
  const resetBtn = document.getElementById('reset-filters-btn') as HTMLButtonElement | null;
  if (!grid) return;

  const list = getFilteredPackages();
  const airportObj = UK_AIRPORTS.find((a) => a.code === state.search.airport) ?? UK_AIRPORTS[0];

  if (statusEl) {
    const queryNote = state.query ? ` matching “${state.query}”` : '';
    statusEl.textContent = `Showing ${list.length} ATOL-protected ${
      list.length === 1 ? 'package' : 'packages'
    }${queryNote} departing ${airportObj.name} (${airportObj.code}) · ${state.search.nights} nights · ${
      state.search.guests
    } ${state.search.guests === 1 ? 'adult' : 'adults'}`;
  }

  if (resetBtn) {
    resetBtn.hidden = state.collection === 'all' && state.query.trim() === '';
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No curated resorts matched that exact filter</h3>
        <p class="section-lead">Try clearing filters or ask our London concierge to build an exact bespoke itinerary.</p>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="btn btn--accent" id="empty-reset-btn">View All Escapes</button>
          <button type="button" class="btn btn--outline" id="empty-enquire-btn">Request Custom Search</button>
        </div>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetAllFilters);
    document
      .getElementById('empty-enquire-btn')
      ?.addEventListener('click', () => openEnquiryModal(state.query));
    return;
  }

  grid.innerHTML = list
    .map((pkg) => {
      const effectiveAirport = pkg.airports.includes(state.search.airport)
        ? state.search.airport
        : pkg.defaultAirport;
      const effectiveNights = pkg.nightsOptions.includes(state.search.nights)
        ? state.search.nights
        : pkg.defaultNights;
      const leadBoard = pkg.boardOptions[0].basis;
      const pricePp = computePackagePricePp(pkg, leadBoard, effectiveAirport, effectiveNights);
      const monthlyPp = Math.round((pricePp - pkg.depositPp) / 8);

      return `
        <article class="package-card" data-card-pkg="${pkg.id}">
          <div class="package-card__media">
            <img
              src="${pkg.image}"
              alt="${pkg.imageAlt}"
              width="1200"
              height="750"
              loading="lazy"
            >
            <span class="package-card__badge">${pkg.featuredTag}</span>
            <span class="package-card__deposit">Deposit £${pkg.depositPp}pp</span>
          </div>

          <header class="package-card__header">
            <div class="package-card__meta">
              <span>${pkg.location}</span>
              <span aria-label="${pkg.stars} out of 5 stars">${renderStars(pkg.stars)}</span>
            </div>
            <h3 class="package-card__title">${pkg.name}</h3>
            <p class="package-card__rating">★ ${pkg.rating} · ${pkg.reviewsCount} · ${leadBoard}</p>
          </header>

          <div class="package-card__body">
            <p class="package-card__summary">${pkg.editorialSummary}</p>
            <ul class="package-card__highlights">
              ${pkg.highlights
                .slice(0, 2)
                .map((h) => `<li>${iconCheck()}<span>${h}</span></li>`)
                .join('')}
            </ul>
          </div>

          <footer class="package-card__footer">
            <div>
              <p class="package-card__flight">Dep. ${effectiveAirport} · ${effectiveNights} nights · ${pkg.sampleDate}</p>
              <div class="package-card__price">
                <span class="package-card__price-num">£${pricePp.toLocaleString('en-GB')}</span>
                <span class="package-card__price-unit">pp</span>
              </div>
              <p class="package-card__monthly">or £${monthlyPp}/mo after £${pkg.depositPp}pp deposit</p>
            </div>
            <button
              type="button"
              class="btn btn--accent"
              data-open-pkg="${pkg.id}"
            >
              Customise
            </button>
          </footer>
        </article>
      `;
    })
    .join('');

  for (const card of grid.querySelectorAll<HTMLElement>('.package-card')) {
    card.addEventListener('click', (e) => {
      if (window.getSelection()?.toString()) return;
      const target = e.target as Element | null;
      if (target?.closest('[data-open-pkg]')) return;
      openPackageById(card.dataset.cardPkg);
    });
  }

  for (const btn of grid.querySelectorAll<HTMLButtonElement>('[data-open-pkg]')) {
    btn.addEventListener('click', () => {
      openPackageById(btn.dataset.openPkg);
    });
  }

  if (animateCards && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cards = grid.querySelectorAll('.package-card');
    if (cards.length > 0) {
      animate(
        cards,
        { opacity: [0, 1], y: [20, 0], scale: [0.985, 1] },
        { duration: 0.78, delay: stagger(0.07), ease: LUXURY_EASE }
      );
    }
  }
}

function renderPackagesWithTransition(): void {
  const prefersNoMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => void;
  };
  if (!prefersNoMotion && typeof docWithVT.startViewTransition === 'function') {
    docWithVT.startViewTransition(() => renderPackages(true));
  } else {
    renderPackages(!prefersNoMotion);
  }
}

function syncCollectionTabSelection(col: CollectionId): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#collection-tablist [role="tab"]');
  for (const tab of tabs) {
    const match = tab.dataset.collection === col;
    tab.setAttribute('aria-selected', String(match));
    tab.tabIndex = match ? 0 : -1;
  }
}

function navigateToCollection(collection: CollectionId, query = ''): void {
  state.collection = collection;
  state.query = query;
  const destInput = document.getElementById('search-destination') as HTMLInputElement | null;
  if (destInput) destInput.value = query;
  syncCollectionTabSelection(collection);
  renderPackagesWithTransition();
  scrollToSection('packages');
}

function renderCollectionTabs(): void {
  const tablist = document.getElementById('collection-tablist');
  if (!tablist) return;

  tablist.innerHTML = COLLECTIONS.map((col) => {
    const selected = state.collection === col.id;
    return `
      <button
        type="button"
        role="tab"
        class="collection-tab"
        id="tab-${col.id}"
        aria-selected="${selected ? 'true' : 'false'}"
        tabindex="${selected ? '0' : '-1'}"
        data-collection="${col.id}"
      >
        ${col.label}
      </button>
    `;
  }).join('');

  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

  const selectTab = (tab: HTMLButtonElement): void => {
    state.collection = tab.dataset.collection as CollectionId;
    for (const t of tabs) {
      const isSelected = t === tab;
      t.setAttribute('aria-selected', String(isSelected));
      t.tabIndex = isSelected ? 0 : -1;
    }
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    renderPackagesWithTransition();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIdx = index;
      if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;

      e.preventDefault();
      tabs[nextIdx].focus();
      selectTab(tabs[nextIdx]);
    });
  });
}

/* ==========================================================================
   VISUAL JOURNAL GALLERY (Desktop Next Bubble + Mobile/Tablet Native Touch Scroll + Tap Info)
   ========================================================================== */
function initGalleryCarousel(): void {
  const viewport = document.getElementById('gallery-viewport');
  const cursorNext = document.getElementById('gallery-cursor-next');
  const track = document.getElementById('gallery-track');
  const prevBtn = document.getElementById('gallery-prev-btn');
  const nextBtn = document.getElementById('gallery-next-btn');
  const bar = document.getElementById('gallery-progress-bar');
  const counter = document.getElementById('gallery-counter');

  if (!track || !viewport) return;

  track.innerHTML = GALLERY_SLIDES.map(
    (s) => `
      <button
        type="button"
        class="gallery-slide"
        data-gallery-pkg="${s.packageId}"
        aria-label="View resort info: ${s.caption}"
      >
        <img src="${s.image}" alt="${s.alt}" width="1200" height="750" loading="lazy">
        <span class="gallery-slide__caption">${s.caption}</span>
      </button>
    `
  ).join('');

  track.querySelectorAll<HTMLButtonElement>('[data-gallery-pkg]').forEach((slideBtn) => {
    slideBtn.addEventListener('click', (e) => {
      const overCaption = (e.target as Element | null)?.closest('.gallery-slide__caption');
      if (isTouchOrCompact() || overCaption) {
        openPackageById(slideBtn.dataset.galleryPkg);
      }
    });
  });

  const getPerPage = (): number => (window.innerWidth >= 1025 ? 5 : 2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const syncGallery = (withMotion: boolean): void => {
    if (isTouchOrCompact()) {
      track.style.transform = '';
      if (bar) {
        bar.style.inlineSize = '30%';
        bar.style.transform = 'translateX(0%)';
      }
      if (counter) counter.textContent = 'Swipe to explore';
      return;
    }

    const perPage = getPerPage();
    const totalPages = Math.ceil(GALLERY_SLIDES.length / perPage);
    if (state.galleryPage >= totalPages) state.galleryPage = 0;

    const targetSlide = track.children[state.galleryPage * perPage] as HTMLElement | undefined;
    const offset = targetSlide ? targetSlide.offsetLeft : 0;

    if (withMotion && !reduced) {
      animate(track, { x: -offset }, { duration: 1.05, ease: LUXURY_EASE });
    } else {
      track.style.transform = `translateX(-${offset}px)`;
    }

    if (bar) {
      bar.style.inlineSize = `${100 / totalPages}%`;
      if (withMotion && !reduced) {
        animate(
          bar,
          { x: `${state.galleryPage * 100}%` },
          { duration: 0.8, ease: LUXURY_EASE }
        );
      } else {
        bar.style.transform = `translateX(${state.galleryPage * 100}%)`;
      }
    }
    if (counter) counter.textContent = `${state.galleryPage + 1} / ${totalPages}`;
  };

  viewport.addEventListener(
    'scroll',
    () => {
      if (!isTouchOrCompact()) return;
      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
      if (bar) {
        bar.style.inlineSize = '30%';
        bar.style.transform = `translateX(${ratio * 233}%)`;
      }
      const approxSlide = Math.min(
        GALLERY_SLIDES.length,
        Math.max(1, Math.round(ratio * (GALLERY_SLIDES.length - 1)) + 1)
      );
      if (counter) counter.textContent = `${approxSlide} / ${GALLERY_SLIDES.length}`;
    },
    { passive: true }
  );

  const advanceGallery = (): void => {
    const totalPages = Math.ceil(GALLERY_SLIDES.length / getPerPage());
    state.galleryPage = (state.galleryPage + 1) % totalPages;
    syncGallery(true);
  };

  prevBtn?.addEventListener('click', () => {
    const totalPages = Math.ceil(GALLERY_SLIDES.length / getPerPage());
    state.galleryPage = (state.galleryPage - 1 + totalPages) % totalPages;
    syncGallery(true);
  });

  nextBtn?.addEventListener('click', advanceGallery);

  attachMagneticNextCursor(viewport, cursorNext, advanceGallery, {
    interactiveSelector: '.gallery-slide__caption',
  });

  window.addEventListener('resize', () => syncGallery(false), { passive: true });
  syncGallery(false);
}

function renderFaqs(): void {
  const container = document.getElementById('faq-list');
  if (!container) return;

  container.innerHTML = FAQS.map(
    (faq, idx) => `
      <details class="faq-item" name="holiday-faq"${idx === 0 ? ' open' : ''}>
        <summary>${faq.question}</summary>
        <div class="faq-item__answer">
          <p>${faq.answer}</p>
        </div>
      </details>
    `
  ).join('');
}

function initSearchForm(): void {
  const form = document.getElementById('holiday-search-form') as HTMLFormElement | null;
  const airportSelect = document.getElementById('search-airport') as HTMLSelectElement | null;
  const destInput = document.getElementById('search-destination') as HTMLInputElement | null;
  const monthInput = document.getElementById('search-month') as HTMLSelectElement | null;
  const nightsSelect = document.getElementById('search-nights') as HTMLSelectElement | null;
  const guestsSelect = document.getElementById('search-guests') as HTMLSelectElement | null;

  if (airportSelect) {
    airportSelect.innerHTML = UK_AIRPORTS.map(
      (a) => `<option value="${a.code}">${a.name} (${a.code})</option>`
    ).join('');
    airportSelect.value = state.search.airport;
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.search.airport = airportSelect?.value || 'LGW';
    state.search.nights = Number(nightsSelect?.value || 7);
    state.search.guests = Number(guestsSelect?.value || 2);
    state.search.departureMonth = monthInput?.value || 'May 2026';
    state.query = destInput?.value.trim() || '';
    state.collection = 'all';
    syncCollectionTabSelection('all');
    renderPackagesWithTransition();
    scrollToSection('packages');
  });

  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    state.sort = (e.target as HTMLSelectElement).value as SortOption;
    renderPackagesWithTransition();
  });

  document.getElementById('reset-filters-btn')?.addEventListener('click', resetAllFilters);
}

function resetAllFilters(): void {
  state.collection = 'all';
  state.query = '';
  const destInput = document.getElementById('search-destination') as HTMLInputElement | null;
  if (destInput) destInput.value = '';
  syncCollectionTabSelection('all');
  renderPackagesWithTransition();
}

function initMonthlyCalculator(): void {
  const priceInput = document.getElementById('calc-price') as HTMLInputElement | null;
  const guestsInput = document.getElementById('calc-guests') as HTMLSelectElement | null;
  const monthsInput = document.getElementById('calc-months') as HTMLSelectElement | null;
  const depositOut = document.getElementById('calc-deposit-out');
  const monthlyOut = document.getElementById('calc-monthly-out');

  const update = (): void => {
    const pp = Math.max(150, Number(priceInput?.value || 799));
    const guests = Number(guestsInput?.value || 2);
    const months = Number(monthsInput?.value || 8);

    const depositToday = 19 * guests;
    const total = pp * guests;
    const balance = Math.max(0, total - depositToday);
    const perMonth = Math.round(balance / months);

    if (depositOut) {
      depositOut.textContent = `£${depositToday.toLocaleString('en-GB')} today (£19pp) · Total £${total.toLocaleString('en-GB')}`;
    }
    if (monthlyOut) {
      monthlyOut.textContent = `£${perMonth.toLocaleString('en-GB')} / mo`;
    }
  };

  [priceInput, guestsInput, monthsInput].forEach((el) => el?.addEventListener('input', update));
  update();
}

/* ==========================================================================
   FRAMER MOTION SCROLL REVEALS (inView + Smooth Decelerated Timing)
   ========================================================================== */
function initMotionReveals(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal-on-scroll'));
  targets.forEach((el) => el.classList.add('is-motion-ready'));

  inView(
    '.reveal-on-scroll',
    (element) => {
      const idx = targets.indexOf(element as HTMLElement);
      const staggerIdx = idx >= 0 ? idx % 4 : 0;
      animate(
        element,
        { opacity: [0, 1], y: [22, 0] },
        { duration: 0.98, delay: staggerIdx * 0.08, ease: LUXURY_EASE }
      );
    },
    { amount: 0.08 }
  );
}

/* ==========================================================================
   ALL-CARD CLICK BINDINGS (Triptych, Sanctuary Rows, Guest Reviews)
   ========================================================================== */
function initCardInteractions(): void {
  document.querySelectorAll<HTMLElement>('[data-open-pkg]').forEach((el) => {
    if (el.closest('#packages-grid')) return;
    el.addEventListener('click', (e) => {
      if (window.getSelection()?.toString()) return;
      e.stopPropagation();
      openPackageById(el.dataset.openPkg);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-filter-col]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (window.getSelection()?.toString()) return;
      const target = e.target as Element | null;
      if (target?.closest('#story-enquire-1, #story-enquire-2')) return;
      e.stopPropagation();
      navigateToCollection((el.dataset.filterCol as CollectionId) || 'all');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initDialogLightDismiss();
  openPackageModal = initPackageModal();
  openEnquiryModal = initEnquiryModal();

  initNavbar(navigateToCollection, () => openEnquiryModal());
  initScrollPortals();
  initChapterStage();
  renderCollectionTabs();
  initSearchForm();
  renderPackages(false);
  initGalleryCarousel();
  renderFaqs();
  initMonthlyCalculator();
  initMotionReveals();
  initCardInteractions();

  document.getElementById('header-enquire-btn')?.addEventListener('click', () => openEnquiryModal());
  document.getElementById('manifesto-book-btn')?.addEventListener('click', () => openEnquiryModal());
  document.getElementById('story-enquire-1')?.addEventListener('click', () => openEnquiryModal('Boutique Sanctuary'));
  document.getElementById('story-enquire-2')?.addEventListener('click', () => openEnquiryModal('Family All-Inclusive'));
  document.getElementById('portal-enquire-btn')?.addEventListener('click', () => openEnquiryModal('5★ Lounge Included'));
  document.getElementById('footer-enquire-btn')?.addEventListener('click', () => openEnquiryModal());

  document.querySelectorAll<HTMLAnchorElement>('[data-footer-col]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateToCollection((link.dataset.footerCol as CollectionId) || 'all');
    });
  });
});
