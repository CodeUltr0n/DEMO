import {
  HolidayPackage,
  UK_AIRPORTS,
  BoardBasis,
} from '../data/holidays';
import { iconCheck } from '../utils/icons';

export interface SearchFilterState {
  airport: string;
  nights: number;
  guests: number;
  departureMonth: string;
}

export function initDialogLightDismiss(): void {
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const isOutside = (e: PointerEvent, dialog: HTMLDialogElement): boolean => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

export function computePackagePricePp(
  pkg: HolidayPackage,
  board: BoardBasis,
  airportCode: string,
  nights: number
): number {
  const boardEntry = pkg.boardOptions.find((b) => b.basis === board) ?? pkg.boardOptions[0];
  const baseAirport = UK_AIRPORTS.find((a) => a.code === pkg.defaultAirport);
  const selectedAirport = UK_AIRPORTS.find((a) => a.code === airportCode);

  const airportDelta =
    (selectedAirport?.surchargePp ?? 0) - (baseAirport?.surchargePp ?? 0);
  const nightRatio = nights / pkg.defaultNights;
  // Accommodation scales with nights while flight portion stays relatively fixed (~£160)
  const flightBase = pkg.collections.includes('long-haul') ? 540 : 165;
  const hotelBase = Math.max(80, boardEntry.pricePp - flightBase);
  return Math.round(flightBase + hotelBase * nightRatio + airportDelta);
}

export function initPackageModal(): (pkg: HolidayPackage, state: SearchFilterState) => void {
  const dialog = document.getElementById('package-modal') as HTMLDialogElement | null;
  if (!dialog) return () => {};

  const titleEl = document.getElementById('pkg-modal-title');
  const subtitleEl = document.getElementById('pkg-modal-subtitle');
  const imgEl = document.getElementById('pkg-modal-img') as HTMLImageElement | null;
  const perksEl = document.getElementById('pkg-modal-perks');
  const summaryEl = document.getElementById('pkg-modal-summary');
  const highlightsEl = document.getElementById('pkg-modal-highlights');
  const airportSelect = document.getElementById('modal-airport') as HTMLSelectElement | null;
  const boardSelect = document.getElementById('modal-board') as HTMLSelectElement | null;
  const nightsSelect = document.getElementById('modal-nights') as HTMLSelectElement | null;
  const guestsSelect = document.getElementById('modal-guests') as HTMLSelectElement | null;
  const pricePpEl = document.getElementById('modal-price-pp');
  const totalEl = document.getElementById('modal-price-total');
  const depositEl = document.getElementById('modal-deposit-today');
  const monthlyEl = document.getElementById('modal-monthly-plan');
  const quoteForm = document.getElementById('modal-quote-form') as HTMLFormElement | null;
  const feedbackEl = document.getElementById('modal-quote-feedback');

  let activePackage: HolidayPackage | null = null;

  const recalculate = (): void => {
    if (!activePackage || !airportSelect || !boardSelect || !nightsSelect || !guestsSelect) return;

    const airport = airportSelect.value;
    const board = boardSelect.value as BoardBasis;
    const nights = Number(nightsSelect.value);
    const guests = Number(guestsSelect.value);

    const pricePp = computePackagePricePp(activePackage, board, airport, nights);
    const total = pricePp * guests;
    const depositToday = activePackage.depositPp * guests;
    const remaining = Math.max(0, total - depositToday);
    const monthly = Math.round(remaining / 8);

    if (pricePpEl) pricePpEl.textContent = `£${pricePp.toLocaleString('en-GB')} pp`;
    if (totalEl) totalEl.textContent = `£${total.toLocaleString('en-GB')}`;
    if (depositEl) {
      depositEl.textContent = `Lock in today for £${depositToday.toLocaleString('en-GB')} (£${activePackage.depositPp}pp deposit)`;
    }
    if (monthlyEl) {
      monthlyEl.textContent = `Then 8 interest-free monthly payments of £${monthly.toLocaleString('en-GB')}`;
    }
  };

  [airportSelect, boardSelect, nightsSelect, guestsSelect].forEach((ctrl) => {
    ctrl?.addEventListener('change', recalculate);
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  quoteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!quoteForm.reportValidity()) return;

    const nameInput = quoteForm.querySelector<HTMLInputElement>('input[name="guestName"]');
    const emailInput = quoteForm.querySelector<HTMLInputElement>('input[name="guestEmail"]');
    const guestName = nameInput?.value.trim() || 'Traveller';

    if (feedbackEl && activePackage) {
      const refCode = `HT-${Math.floor(100000 + Math.random() * 899999)}`;
      feedbackEl.hidden = false;
      feedbackEl.textContent = `Thank you, ${guestName}. Reference ${refCode} for ${activePackage.name} has been prepared for ${emailInput?.value.trim() || 'your inbox'}. A dedicated UK HolidayTree specialist will confirm live flights and ATOL protection shortly.`;
    }
    quoteForm.reset();
  });

  return (pkg: HolidayPackage, state: SearchFilterState) => {
    activePackage = pkg;

    if (titleEl) titleEl.textContent = pkg.name;
    if (subtitleEl) {
      subtitleEl.textContent = `${pkg.location}, ${pkg.country} · ${pkg.stars}★ Sanctuary · ${pkg.flightDuration}`;
    }
    if (imgEl) {
      imgEl.src = pkg.image;
      imgEl.alt = pkg.imageAlt;
    }
    if (perksEl) {
      const chips = [`★ ${pkg.rating} (${pkg.reviewsCount})`, ...pkg.perks];
      perksEl.innerHTML = chips
        .map((chip) => `<span class="modal-perk-chip">${chip}</span>`)
        .join('');
    }
    if (summaryEl) summaryEl.textContent = pkg.editorialSummary;
    if (highlightsEl) {
      highlightsEl.innerHTML = pkg.highlights
        .map((item) => `<li>${iconCheck()}<span>${item}</span></li>`)
        .join('');
    }

    if (airportSelect) {
      airportSelect.innerHTML = UK_AIRPORTS.filter((a) => pkg.airports.includes(a.code))
        .map((a) => `<option value="${a.code}">${a.name} (${a.code})</option>`)
        .join('');
      airportSelect.value = pkg.airports.includes(state.airport)
        ? state.airport
        : pkg.defaultAirport;
    }

    if (boardSelect) {
      boardSelect.innerHTML = pkg.boardOptions
        .map((b) => `<option value="${b.basis}">${b.basis}</option>`)
        .join('');
      boardSelect.value = pkg.boardOptions[0].basis;
    }

    if (nightsSelect) {
      nightsSelect.innerHTML = pkg.nightsOptions
        .map((n) => `<option value="${n}">${n} nights</option>`)
        .join('');
      nightsSelect.value = pkg.nightsOptions.includes(state.nights)
        ? String(state.nights)
        : String(pkg.defaultNights);
    }

    if (guestsSelect) {
      guestsSelect.value = String(state.guests);
    }

    if (feedbackEl) {
      feedbackEl.hidden = true;
      feedbackEl.textContent = '';
    }

    recalculate();
    if (!dialog.open) dialog.showModal();
  };
}

export function initEnquiryModal(): (prefill?: string) => void {
  const dialog = document.getElementById('enquiry-modal') as HTMLDialogElement | null;
  if (!dialog) return () => {};

  const form = document.getElementById('concierge-enquiry-form') as HTMLFormElement | null;
  const destInput = document.getElementById('enq-destination') as HTMLInputElement | null;
  const feedbackEl = document.getElementById('enq-feedback');

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const nameVal = (document.getElementById('enq-name') as HTMLInputElement | null)?.value.trim() || 'Guest';
    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.textContent = `Thank you, ${nameVal}. Your bespoke holiday brief has been logged with our London concierge team at holidaytree.uk — expect three tailored ATOL-protected options within 2 hours.`;
    }
    form.reset();
  });

  return (prefill = '') => {
    if (feedbackEl) {
      feedbackEl.hidden = true;
      feedbackEl.textContent = '';
    }
    if (destInput && prefill) {
      destInput.value = prefill;
    }
    if (!dialog.open) dialog.showModal();
  };
}
