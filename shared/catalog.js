// Single source for services, prices, team and opening hours.
// The API validates against this file and the site renders from it,
// so a price change here shows up everywhere on the next deploy.

export const SIZES = [
  { id: 'small', label: 'Small', range: 'up to 20 lb', example: 'Frenchies, Yorkies, Shih Tzus' },
  { id: 'medium', label: 'Medium', range: '20 to 50 lb', example: 'Cockers, Corgis, Beagles' },
  { id: 'large', label: 'Large', range: '50 to 90 lb', example: 'Goldens, Labs, Standard Poodles' },
  { id: 'xl', label: 'XL', range: '90 lb and up', example: 'Bernese, Newfies, Great Danes' },
];

export const SERVICES = [
  {
    id: 'full-groom',
    name: 'The Full Glow-Up',
    blurb: 'Head-to-tail makeover. They walk in scruffy and strut out like it is picture day.',
    duration: '2 to 3 hrs',
    includes: [
      'Oatmeal bath + conditioner',
      'Hand blow-dry and brush-out',
      'Breed or custom haircut',
      'Nail trim + file',
      'Ear clean',
      'Paw pad and sanitary trim',
      'Bandana or bow',
    ],
    prices: { small: 68, medium: 84, large: 102, xl: 128 },
    color: 'pink',
    popular: true,
  },
  {
    id: 'bath-fluff',
    name: 'Bath & Fluff',
    blurb: 'No haircut, all the softness. Perfect between full grooms.',
    duration: '1 to 1.5 hrs',
    includes: ['Oatmeal bath + conditioner', 'Blow-dry and brush-out', 'Nail trim', 'Ear clean', 'Light face tidy'],
    prices: { small: 45, medium: 56, large: 70, xl: 88 },
    color: 'sky',
  },
  {
    id: 'deshed',
    name: 'De-shed Deep Clean',
    blurb: 'For double coats that leave a second dog on your sofa every week.',
    duration: '1.5 to 2 hrs',
    includes: ['De-shedding shampoo + mask', 'High-velocity blowout', 'Undercoat rake-out', 'Nail trim', 'Ear clean'],
    prices: { small: 55, medium: 68, large: 84, xl: 105 },
    color: 'lime',
  },
  {
    id: 'puppy-intro',
    name: "Puppy's First Spa",
    blurb: 'A slow, treat-heavy intro for pups under 6 months. Short visit, big confidence.',
    duration: '45 min',
    includes: ['Gentle tearless bath', 'Dryer and table practice', 'Nail tip trim', 'Face, feet and fanny tidy'],
    prices: { small: 38, medium: 38, large: 42, xl: 42 },
    color: 'butter',
  },
  {
    id: 'tidy-trim',
    name: 'Face, Feet & Fanny',
    blurb: 'The quick in-between tidy so they can see again.',
    duration: '30 min',
    includes: ['Face and eye trim', 'Paw pad + feet shaping', 'Sanitary trim', 'Nail trim'],
    prices: { small: 30, medium: 34, large: 40, xl: 46 },
    color: 'orange',
  },
];

export const ADD_ONS = [
  { id: 'nail-grind', name: 'Nail grind + file', price: 14 },
  { id: 'teeth', name: 'Teeth brushing', price: 12 },
  { id: 'blueberry-facial', name: 'Blueberry facial', price: 10 },
  { id: 'paw-balm', name: 'Paw balm treatment', price: 8 },
  { id: 'flea-bath', name: 'Flea & tick shampoo', price: 16 },
  { id: 'dematting', name: 'De-matting (per 15 min)', price: 15 },
  { id: 'nail-polish', name: 'Pet-safe nail polish', price: 10 },
];

// Replace with your real team before going live.
export const GROOMERS = [
  {
    id: 'maya',
    name: 'Maya',
    role: 'Lead groomer',
    specialty: 'Doodles, poodles and anything curly',
    years: 9,
    color: 'pink',
  },
  {
    id: 'theo',
    name: 'Theo',
    role: 'Groomer',
    specialty: 'Big double coats and nervous first-timers',
    years: 6,
    color: 'sky',
  },
  {
    id: 'priya',
    name: 'Priya',
    role: 'Groomer',
    specialty: 'Hand scissoring and teddy-bear faces',
    years: 4,
    color: 'lime',
  },
];

export const ANY_GROOMER = 'no-preference';

// 24h clock. Sunday closed.
export const HOURS = [
  { day: 'Mon', open: '08:00', close: '18:00' },
  { day: 'Tue', open: '08:00', close: '18:00' },
  { day: 'Wed', open: '08:00', close: '18:00' },
  { day: 'Thu', open: '08:00', close: '19:00' },
  { day: 'Fri', open: '08:00', close: '19:00' },
  { day: 'Sat', open: '09:00', close: '16:00' },
  { day: 'Sun', open: null, close: null },
];

// Hand-off windows offered on the pickup / drop-off form.
export const HANDOFF_SLOTS = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];

export const BOOKING_WINDOW_DAYS = 90;

export const serviceById = (id) => SERVICES.find((s) => s.id === id);
export const groomerById = (id) => GROOMERS.find((g) => g.id === id);
export const sizeById = (id) => SIZES.find((s) => s.id === id);
