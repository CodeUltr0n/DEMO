export interface ExperienceChapter {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  collectionFilter: CollectionId;
  image: string;
  imageAlt: string;
}

export type CollectionId =
  | 'all'
  | 'all-inclusive'
  | 'beach'
  | 'adults-only'
  | 'family'
  | 'city'
  | 'long-haul';

export type BoardBasis =
  | 'Ultra All Inclusive'
  | 'All Inclusive'
  | 'Half Board'
  | 'Bed & Breakfast'
  | 'Room Only';

export interface AirportInfo {
  code: string;
  name: string;
  region: string;
  surchargePp: number;
}

export interface BoardPricing {
  basis: BoardBasis;
  pricePp: number;
}

export interface HolidayPackage {
  id: string;
  name: string;
  location: string;
  country: string;
  region: string;
  stars: 4 | 5;
  rating: string;
  reviewsCount: string;
  collections: Exclude<CollectionId, 'all'>[];
  featuredTag: string;
  defaultAirport: string;
  airports: string[];
  defaultNights: number;
  nightsOptions: number[];
  sampleDate: string;
  depositPp: number;
  boardOptions: BoardPricing[];
  highlights: string[];
  editorialSummary: string;
  perks: string[];
  image: string;
  imageAlt: string;
  flightDuration: string;
}

export interface GallerySlide {
  image: string;
  alt: string;
  caption: string;
  packageId: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const UK_AIRPORTS: AirportInfo[] = [
  { code: 'LGW', name: 'London Gatwick', region: 'London & South East', surchargePp: 0 },
  { code: 'LHR', name: 'London Heathrow', region: 'London & South East', surchargePp: 35 },
  { code: 'STN', name: 'London Stansted', region: 'London & East', surchargePp: -15 },
  { code: 'MAN', name: 'Manchester', region: 'North West', surchargePp: 15 },
  { code: 'BHX', name: 'Birmingham', region: 'Midlands', surchargePp: 20 },
  { code: 'EDI', name: 'Edinburgh', region: 'Scotland', surchargePp: 40 },
  { code: 'GLA', name: 'Glasgow', region: 'Scotland', surchargePp: 45 },
  { code: 'BRS', name: 'Bristol', region: 'South West', surchargePp: 25 },
];

export const EXPERIENCE_CHAPTERS: ExperienceChapter[] = [
  {
    id: 'chap-sun',
    label: 'Sun & Sea',
    title: 'Sun & Sea',
    subtitle: 'Golden shorelines from £19pp deposit',
    description:
      'Step onto sunlit Canarian promenades and pine-shaded Balearic coves with direct UK flights, 23kg hold luggage, and resort transfers seamlessly arranged.',
    primaryCta: 'Tailor Beach Stay',
    secondaryCta: 'Discover Beach Deals',
    collectionFilter: 'beach',
    image: '/images/pkg-tenerife.webp',
    imageAlt: 'Infinity pool and swaying palms overlooking Costa Adeje oceanfront in Tenerife',
  },
  {
    id: 'chap-inclusive',
    label: 'All-Inclusive',
    title: 'All-Inclusive',
    subtitle: 'Effortless dining & ultra-inclusive value',
    description:
      'Palatial Turkish Riviera resorts and island dining retreats where sommelier pours, à la carte suppers, and family splash pools come covered upfront.',
    primaryCta: 'Build Package Quote',
    secondaryCta: 'Explore All-Inclusive',
    collectionFilter: 'all-inclusive',
    image: '/images/pkg-antalya.webp',
    imageAlt: 'Palatial Antalya arched beachfront colonnades and expansive lagoon pool',
  },
  {
    id: 'chap-sanctuary',
    label: 'Sanctuary',
    title: 'Sanctuary',
    subtitle: 'Adults-only lagoons & serene wellness',
    description:
      'Unwind in overwater Aegean suites, Atlas palace gardens, or complimentary UK airport executive lounges before boarding your calm sanctuary flight.',
    primaryCta: 'Enquire Privately',
    secondaryCta: 'View Sanctuary Retreats',
    collectionFilter: 'adults-only',
    image: '/images/pkg-crete.webp',
    imageAlt: 'Timber overwater sun decks above luminous turquoise lagoon in Crete Greece',
  },
  {
    id: 'chap-cities',
    label: 'Cities',
    title: 'Cities',
    subtitle: 'Short-haul European culture & long-haul horizons',
    description:
      'Three-night Italian rooftop escapes paired with optimal morning outbound flights, or 10-hour Indian Ocean hops with seaplane transfers handled end to end.',
    primaryCta: 'Request City Quote',
    secondaryCta: 'See City & Long-Haul',
    collectionFilter: 'city',
    image: '/images/pkg-europe-city.webp',
    imageAlt: 'Candlelit stone rooftop terrace overlooking historic terracotta roofs in Rome',
  },
];

export const COLLECTIONS: { id: CollectionId; label: string; subtitle: string }[] = [
  { id: 'all', label: 'All Escapes', subtitle: 'Every handpicked sanctuary' },
  { id: 'all-inclusive', label: 'All-Inclusive', subtitle: 'Fine dining & drinks covered' },
  { id: 'beach', label: 'Beach & Sun', subtitle: 'Mediterranean & Canary shores' },
  { id: 'adults-only', label: 'Adults Only', subtitle: 'Serene child-free retreats' },
  { id: 'family', label: 'Family Resorts', subtitle: 'Spacious suites & shallow coves' },
  { id: 'city', label: 'City Breaks', subtitle: 'Short cultural palazzos' },
  { id: 'long-haul', label: 'Long-Haul', subtitle: 'Indian Ocean & Arabian spice' },
];

export const HOLIDAY_PACKAGES: HolidayPackage[] = [
  {
    id: 'iberostar-anthelia-tenerife',
    name: 'Iberostar Selection Anthelia',
    location: 'Costa Adeje, Tenerife',
    country: 'Spain',
    region: 'Canary Islands',
    stars: 5,
    rating: '4.9',
    reviewsCount: '1,420 guest reviews',
    collections: ['all-inclusive', 'beach', 'family'],
    featuredTag: 'Complimentary UK Lounge',
    defaultAirport: 'LGW',
    airports: ['LGW', 'LHR', 'MAN', 'BHX', 'BRS', 'EDI'],
    defaultNights: 7,
    nightsOptions: [5, 7, 10, 14],
    sampleDate: '14 May',
    depositPp: 19,
    boardOptions: [
      { basis: 'All Inclusive', pricePp: 899 },
      { basis: 'Half Board', pricePp: 789 },
      { basis: 'Bed & Breakfast', pricePp: 719 },
    ],
    highlights: [
      'Direct Fanabe golden-sand promenade access',
      '23kg hold luggage & return resort transfers',
      'Heated saltwater pools nestled in botanical gardens',
    ],
    editorialSummary:
      "Set along Costa Adeje's sunlit Fanabe promenade, lush sub-tropical gardens wrap around heated saltwater pools and calm ocean terraces.",
    perks: ['Free UK Airport Lounge', 'Low £19pp Deposit', 'ATOL Protected'],
    image: '/images/pkg-tenerife.webp',
    imageAlt: 'Infinity swimming pool bordered by palms overlooking Costa Adeje oceanfront in Tenerife',
    flightDuration: '4h 25m from UK',
  },
  {
    id: 'titanic-mardan-palace-antalya',
    name: 'Titanic Mardan Palace',
    location: 'Lara Beach, Antalya',
    country: 'Turkey',
    region: 'Turkish Riviera',
    stars: 5,
    rating: '4.8',
    reviewsCount: '2,180 guest reviews',
    collections: ['all-inclusive', 'beach', 'family'],
    featuredTag: 'Free Airport Fast-Track',
    defaultAirport: 'MAN',
    airports: ['MAN', 'LGW', 'STN', 'BHX', 'GLA', 'EDI'],
    defaultNights: 7,
    nightsOptions: [5, 7, 10, 14],
    sampleDate: '22 Jun',
    depositPp: 19,
    boardOptions: [
      { basis: 'Ultra All Inclusive', pricePp: 649 },
      { basis: 'All Inclusive', pricePp: 589 },
    ],
    highlights: [
      'Private Mediterranean beach with imported white sand',
      '9 à la carte dining venues & artisan patisserie',
      'Complimentary UK Airport Fast-Track security passes',
    ],
    editorialSummary:
      'Grand limestone colonnades curve around a sweeping lagoon pool framed by the Taurus Mountains — extraordinary 5-star Turkish Riviera value.',
    perks: ['Free Airport Fast-Track', 'Low £19pp Deposit', '24/7 UK Support'],
    image: '/images/pkg-antalya.webp',
    imageAlt: 'Grand arched beachfront resort colonnades and expansive lagoon pool in Antalya Turkey',
    flightDuration: '4h 15m from UK',
  },
  {
    id: 'stella-island-crete',
    name: 'Stella Island Luxury Resort & Spa',
    location: 'Analipsi, Crete',
    country: 'Greece',
    region: 'Greek Islands',
    stars: 5,
    rating: '4.9',
    reviewsCount: '1,640 guest reviews',
    collections: ['adults-only', 'all-inclusive', 'beach'],
    featuredTag: 'Adults Only · Overwater Decks',
    defaultAirport: 'LHR',
    airports: ['LHR', 'LGW', 'MAN', 'BHX', 'EDI'],
    defaultNights: 7,
    nightsOptions: [5, 7, 10, 14],
    sampleDate: '18 Jun',
    depositPp: 29,
    boardOptions: [
      { basis: 'Half Board', pricePp: 849 },
      { basis: 'All Inclusive', pricePp: 995 },
      { basis: 'Bed & Breakfast', pricePp: 769 },
    ],
    highlights: [
      'Signature overwater lagoon bungalows & swim-up suites',
      'Sanctuary spa wellness & Cretan tasting kitchen',
      'Direct British Airways or Aegean return flights',
    ],
    editorialSummary:
      'An adults-only architectural oasis where timber decks float above luminous turquoise lagoons, infused with Cretan hospitality.',
    perks: ['Free UK Airport Lounge', 'Low £29pp Deposit', 'Private Car Transfer'],
    image: '/images/pkg-crete.webp',
    imageAlt: 'Overwater timber sun decks floating across a luminous turquoise lagoon pool in Crete Greece',
    flightDuration: '3h 55m from UK',
  },
  {
    id: 'iberostar-playa-de-muro-majorca',
    name: 'Iberostar Selection Playa de Muro Village',
    location: 'Alcudia Bay, Majorca',
    country: 'Spain',
    region: 'Balearic Islands',
    stars: 5,
    rating: '4.9',
    reviewsCount: '980 guest reviews',
    collections: ['all-inclusive', 'beach', 'family'],
    featuredTag: 'Pine-Fringed White Sand',
    defaultAirport: 'BHX',
    airports: ['BHX', 'LGW', 'MAN', 'BRS', 'EDI', 'STN'],
    defaultNights: 7,
    nightsOptions: [5, 7, 10, 14],
    sampleDate: '09 Sep',
    depositPp: 19,
    boardOptions: [
      { basis: 'All Inclusive', pricePp: 789 },
      { basis: 'Half Board', pricePp: 679 },
      { basis: 'Bed & Breakfast', pricePp: 599 },
    ],
    highlights: [
      'Direct step-out onto shallow turquoise Alcudia Bay',
      'Low-rise shaded pine-garden family residences',
      'Only 2h 25m direct flight from UK airports',
    ],
    editorialSummary:
      "Fragrant Mediterranean pines meet crystal-clear shallows along Majorca's tranquil northern arc, built for unhurried mornings.",
    perks: ['Low £19pp Deposit', 'Best Price Promise', '23kg Bags Included'],
    image: '/images/pkg-majorca.webp',
    imageAlt: 'Shaded pine terrace overlooking shallow turquoise bay in Playa de Muro Majorca',
    flightDuration: '2h 25m from UK',
  },
  {
    id: 'selman-marrakech',
    name: 'Selman Marrakech Palace & Spa',
    location: 'Marrakech, Atlas Foothills',
    country: 'Morocco',
    region: 'North Africa',
    stars: 5,
    rating: '4.9',
    reviewsCount: '610 guest reviews',
    collections: ['adults-only', 'long-haul'],
    featuredTag: 'Private Palace · 5 Nights',
    defaultAirport: 'LGW',
    airports: ['LGW', 'LHR', 'MAN', 'STN', 'BRS'],
    defaultNights: 5,
    nightsOptions: [3, 5, 7, 10],
    sampleDate: '12 Oct',
    depositPp: 29,
    boardOptions: [
      { basis: 'Bed & Breakfast', pricePp: 695 },
      { basis: 'Half Board', pricePp: 845 },
    ],
    highlights: [
      'Jacques Garcia interiors with 80m emerald pool',
      'Chenot Wellness Spa & rose-scented Andalusian gardens',
      'Private chauffeur return transfer from Marrakech airport',
    ],
    editorialSummary:
      'Framed by the High Atlas Mountains, tranquil rose gardens and sculpted Moorish arches shelter an intimate North African palace.',
    perks: ['Free UK Airport Lounge', 'Private Chauffeur', 'Low £29pp Deposit'],
    image: '/images/pkg-marrakech.webp',
    imageAlt: 'Moorish palace arches and emerald reflection pool surrounded by palms in Marrakech',
    flightDuration: '3h 35m from UK',
  },
  {
    id: 'pine-cliffs-algarve',
    name: 'Pine Cliffs, a Luxury Collection Resort',
    location: 'Albufeira, Algarve',
    country: 'Portugal',
    region: 'Atlantic Coast',
    stars: 5,
    rating: '4.8',
    reviewsCount: '1,290 guest reviews',
    collections: ['beach', 'family', 'adults-only'],
    featuredTag: 'Cliffside Pine Estate',
    defaultAirport: 'BRS',
    airports: ['BRS', 'LGW', 'LHR', 'MAN', 'EDI', 'BHX'],
    defaultNights: 7,
    nightsOptions: [5, 7, 10, 14],
    sampleDate: '04 May',
    depositPp: 29,
    boardOptions: [
      { basis: 'Bed & Breakfast', pricePp: 765 },
      { basis: 'Half Board', pricePp: 915 },
    ],
    highlights: [
      'Private glass cliff lift down to Praia da Falésia',
      '170-acre estate with Serenity Spa & 9-hole golf',
      'Effortless 2h 50m short-haul Atlantic escape',
    ],
    editorialSummary:
      'Perched atop burnt-ochre sandstone cliffs amid fragrant umbrella pines, pairing Portuguese artistry with Atlantic horizons.',
    perks: ['Low £29pp Deposit', 'Best Price Promise', 'Flexible Monthly Plan'],
    image: '/images/pkg-algarve.webp',
    imageAlt: 'Cliffside infinity terrace above golden Algarve sandstone cliffs and Atlantic sea',
    flightDuration: '2h 50m from UK',
  },
  {
    id: 'constance-moofushi-maldives',
    name: 'Constance Moofushi Maldives',
    location: 'South Ari Atoll',
    country: 'Maldives',
    region: 'Indian Ocean',
    stars: 5,
    rating: '5.0',
    reviewsCount: '840 guest reviews',
    collections: ['long-haul', 'all-inclusive', 'adults-only'],
    featuredTag: 'Seaplane & Champagne Inclusive',
    defaultAirport: 'LHR',
    airports: ['LHR', 'LGW', 'MAN', 'EDI'],
    defaultNights: 7,
    nightsOptions: [7, 10, 14],
    sampleDate: '19 Nov',
    depositPp: 49,
    boardOptions: [
      { basis: 'All Inclusive', pricePp: 1890 },
      { basis: 'Half Board', pricePp: 1590 },
    ],
    highlights: [
      'Return scenic seaplane transfer from Malé included',
      'Fine sommelier wine cellar & lagoon water villas',
      'Direct private-reef snorkelling & sunset dhoni cruises',
    ],
    editorialSummary:
      'Barefoot Indian Ocean serenity where thatched overwater villas rest above coral-rich turquoise lagoons with seaplane transfers arranged.',
    perks: ['Free UK Airport Lounge', 'Seaplane Transfers', 'ATOL Protected'],
    image: '/images/pkg-maldives.webp',
    imageAlt: 'Overwater thatched villas stretching above a glassy turquoise lagoon in the Maldives',
    flightDuration: '10h 30m from UK',
  },
  {
    id: 'palazzo-roma-city-break',
    name: 'Palazzo Montemartini & Rooftop Stay',
    location: 'Historic Centre, Rome',
    country: 'Italy',
    region: 'European Cities',
    stars: 5,
    rating: '4.8',
    reviewsCount: '730 guest reviews',
    collections: ['city', 'adults-only'],
    featuredTag: '3-Night Cultural City Break',
    defaultAirport: 'STN',
    airports: ['STN', 'LGW', 'LHR', 'MAN', 'EDI', 'BRS'],
    defaultNights: 3,
    nightsOptions: [2, 3, 4, 5],
    sampleDate: '16 Apr',
    depositPp: 19,
    boardOptions: [
      { basis: 'Bed & Breakfast', pricePp: 269 },
      { basis: 'Room Only', pricePp: 229 },
    ],
    highlights: [
      'Handpicked morning outbound & evening return flights',
      'Steps from historic Roman squares & trattorias',
      'Optional Vatican & Colosseum private access add-on',
    ],
    editorialSummary:
      'Sunlit travertine courtyards and twilight aperitifs overlooking Rome’s terracotta rooftops — compact luxury with optimal UK flight times.',
    perks: ['Low £19pp Deposit', 'Ideal Flight Times', 'ATOL Protected'],
    image: '/images/pkg-europe-city.webp',
    imageAlt: 'Golden sunset rooftop terrace overlooking historic domes and terracotta roofs in Rome',
    flightDuration: '2h 30m from UK',
  },
];

export const GALLERY_SLIDES: GallerySlide[] = [
  { image: '/images/pkg-maldives.webp', alt: 'Overwater lagoon jetty in Maldives', caption: 'South Ari Atoll · Maldives', packageId: 'constance-moofushi-maldives' },
  { image: '/images/pkg-marrakech.webp', alt: 'Emerald palace pool in Marrakech', caption: 'Atlas Foothills · Marrakech', packageId: 'selman-marrakech' },
  { image: '/images/pkg-algarve.webp', alt: 'Algarve sandstone cliffs at golden hour', caption: 'Praia da Falésia · Algarve', packageId: 'pine-cliffs-algarve' },
  { image: '/images/pkg-majorca.webp', alt: 'Pine-fringed cove in Playa de Muro Majorca', caption: 'Alcudia Bay · Majorca', packageId: 'iberostar-playa-de-muro-majorca' },
  { image: '/images/perks-lounge.webp', alt: 'Calm UK airport departure lounge at sunrise', caption: '5★ Lounge · Tenerife', packageId: 'iberostar-anthelia-tenerife' },
  { image: '/images/story-garden-estate.webp', alt: 'Sunlit coastal olive garden breakfast table', caption: 'Sanctuary Gardens · Crete', packageId: 'stella-island-crete' },
  { image: '/images/pkg-crete.webp', alt: 'Overwater sun decks in Crete', caption: 'Analipsi Lagoon · Crete', packageId: 'stella-island-crete' },
  { image: '/images/pkg-antalya.webp', alt: 'Turkish Riviera palace pool', caption: 'Lara Beach · Antalya', packageId: 'titanic-mardan-palace-antalya' },
  { image: '/images/pkg-tenerife.webp', alt: 'Costa Adeje Atlantic infinity pool', caption: 'Costa Adeje · Tenerife', packageId: 'iberostar-anthelia-tenerife' },
  { image: '/images/pkg-europe-city.webp', alt: 'Historic Roman terrace at sunset', caption: 'Historic Centre · Rome', packageId: 'palazzo-roma-city-break' },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Are all HolidayTree flight-plus-hotel packages ATOL protected?',
    answer:
      'Yes. Every flight-inclusive package holiday booked through HolidayTree (holidaytree.uk) is financially protected under the UK ATOL scheme. Once your deposit is paid, you receive your official ATOL Certificate detailing your flights, accommodation, and protected booking reference.',
  },
  {
    question: 'How do low deposits from £19pp and monthly payment plans work?',
    answer:
      'You can lock in selected European and Mediterranean packages from just £19 per person (or £29–£49 per person on luxury long-haul escapes) when booking more than 10 weeks ahead. The remaining balance is split automatically into interest-free monthly instalments up to four weeks before departure.',
  },
  {
    question: 'Do 5-star holidays include complimentary UK Airport Lounge or Fast-Track?',
    answer:
      'Selected 5-star escapes of 7 nights or more include complimentary UK departure lounge passes or security Fast-Track for every adult and child on the booking — clearly badged on each curated package card and confirmed in your tailored quote.',
  },
  {
    question: 'Can I tailor flight times, hold luggage, and private airport transfers?',
    answer:
      'Absolutely. HolidayTree blends flexible scheduled and low-cost UK flights from 8 major UK airports with bespoke room grades, 20–23kg hold baggage, and private chauffeur or shared resort transfers.',
  },
  {
    question: 'What is the HolidayTree Best Price Promise?',
    answer:
      'If you find an identical ATOL-protected package holiday (same flights, dates, room category, and board basis) available online in the UK for less within 24 hours of receiving your HolidayTree quote, our specialists will match the price and beat it by £5 per person.',
  },
];
