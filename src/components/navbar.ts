import { CollectionId } from '../data/holidays';

interface MenuCategory {
  title: string;
  image: string;
  items: { label: string; action: 'collection' | 'anchor'; value: string; query?: string }[];
}

const MENU_DIRECTORY: Record<string, MenuCategory> = {
  sun: {
    title: 'Sun & Sea',
    image: '/images/pkg-tenerife.webp',
    items: [
      { label: 'Costa Adeje, Tenerife', action: 'collection', value: 'beach', query: 'Tenerife' },
      { label: 'Playa de Muro, Majorca', action: 'collection', value: 'beach', query: 'Majorca' },
      { label: 'Albufeira Cliffs, Algarve', action: 'collection', value: 'beach', query: 'Algarve' },
      { label: 'View All Beach Escapes', action: 'collection', value: 'beach' },
    ],
  },
  inclusive: {
    title: 'All-Inclusive',
    image: '/images/pkg-antalya.webp',
    items: [
      { label: 'Titanic Mardan Palace, Antalya', action: 'collection', value: 'all-inclusive', query: 'Antalya' },
      { label: 'Iberostar Anthelia, Tenerife', action: 'collection', value: 'all-inclusive', query: 'Tenerife' },
      { label: 'Iberostar Playa de Muro', action: 'collection', value: 'all-inclusive', query: 'Majorca' },
      { label: 'Explore All-Inclusive', action: 'collection', value: 'all-inclusive' },
    ],
  },
  sanctuary: {
    title: 'Sanctuary',
    image: '/images/pkg-crete.webp',
    items: [
      { label: 'Stella Island Lagoon, Crete', action: 'collection', value: 'adults-only', query: 'Crete' },
      { label: 'Selman Palace, Marrakech', action: 'collection', value: 'adults-only', query: 'Marrakech' },
      { label: 'All Adults-Only Retreats', action: 'collection', value: 'adults-only' },
    ],
  },
  cities: {
    title: 'City & Long-Haul',
    image: '/images/pkg-maldives.webp',
    items: [
      { label: 'Palazzo Montemartini, Rome', action: 'collection', value: 'city', query: 'Rome' },
      { label: 'Constance Moofushi, Maldives', action: 'collection', value: 'long-haul', query: 'Maldives' },
      { label: 'Browse All Long-Haul', action: 'collection', value: 'long-haul' },
    ],
  },
  perks: {
    title: 'Perks & Deposits',
    image: '/images/perks-lounge.webp',
    items: [
      { label: 'Complimentary UK Lounge Access', action: 'anchor', value: '#perks' },
      { label: 'Low £19pp Deposits & Monthly Plans', action: 'anchor', value: '#perks' },
      { label: 'Monthly Payment Calculator', action: 'anchor', value: '#perks' },
    ],
  },
  faq: {
    title: 'Protection & FAQ',
    image: '/images/story-garden-estate.webp',
    items: [
      { label: 'ATOL Financial Protection', action: 'anchor', value: '#faq' },
      { label: 'Best Price Promise (£5pp Beat)', action: 'anchor', value: '#faq' },
      { label: 'Our Philosophy', action: 'anchor', value: '#story' },
    ],
  },
};

export function initNavbar(
  onNavigateCollection: (collection: CollectionId, query?: string) => void,
  onOpenEnquiry: () => void
): void {
  const header = document.getElementById('site-header');
  const openMenuBtn = document.getElementById('open-split-menu');
  const splitDialog = document.getElementById('split-menu-dialog') as HTMLDialogElement | null;
  const primaryBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('#split-menu-primary .split-nav-btn')
  );
  const secondaryBox = document.getElementById('split-menu-secondary');
  const menuPhoto = document.getElementById('split-menu-photo') as HTMLImageElement | null;
  const splitEnquireBtn = document.getElementById('split-menu-enquire-btn');

  // Scroll header morph (transparent over hero -> crisp white bar)
  const updateHeader = (): void => {
    if (!header) return;
    const heroStage = document.getElementById('hero-stage');
    const threshold = heroStage ? Math.max(240, heroStage.offsetHeight * 0.48) : 280;
    header.classList.toggle('is-scrolled', window.scrollY > threshold);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Scrollspy active indicator in inline top bar
  const navLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.header-links a[href^="#"]')
  );
  const sections = navLinks
    .map((l) => {
      const id = l.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter((s): s is HTMLElement => s !== null);

  if (sections.length > 0) {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = `#${entry.target.id}`;
            for (const link of navLinks) {
              if (link.getAttribute('href') === target) {
                link.setAttribute('aria-current', 'location');
              } else {
                link.removeAttribute('aria-current');
              }
            }
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Split-screen editorial menu interactions
  const renderMenuCategory = (key: string): void => {
    const cat = MENU_DIRECTORY[key] ?? MENU_DIRECTORY.sun;
    primaryBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.menuKey === key));
    if (menuPhoto) {
      menuPhoto.src = cat.image;
    }
    if (!secondaryBox) return;

    secondaryBox.innerHTML = cat.items
      .map(
        (item) => `
          <button
            type="button"
            class="split-sublink"
            data-action="${item.action}"
            data-value="${item.value}"
            data-query="${item.query ?? ''}"
          >
            ${item.label}
          </button>
        `
      )
      .join('');

    secondaryBox.querySelectorAll<HTMLButtonElement>('.split-sublink').forEach((btn) => {
      btn.addEventListener('click', () => {
        splitDialog?.close();
        const action = btn.dataset.action;
        const val = btn.dataset.value || '';
        const q = btn.dataset.query || '';
        if (action === 'collection') {
          onNavigateCollection(val as CollectionId, q);
        } else if (action === 'anchor' && val.startsWith('#')) {
          const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth';
          document.getElementById(val.slice(1))?.scrollIntoView({ behavior });
        }
      });
    });
  };

  primaryBtns.forEach((btn) => {
    const key = btn.dataset.menuKey || 'sun';
    btn.addEventListener('pointerenter', () => renderMenuCategory(key));
    btn.addEventListener('focus', () => renderMenuCategory(key));
    btn.addEventListener('click', () => renderMenuCategory(key));
  });

  openMenuBtn?.addEventListener('click', () => {
    renderMenuCategory('sun');
    splitDialog?.showModal();
  });

  splitDialog?.addEventListener('close', () => {
    splitDialog.returnValue = '';
  });

  splitEnquireBtn?.addEventListener('click', () => {
    splitDialog?.close();
    onOpenEnquiry();
  });
}
