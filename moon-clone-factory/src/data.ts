// Every number that shapes the game lives here. Tune with `npm test` (tools/stopwatch.mjs).
export type Item = 'cow' | 'clone' | 'car' | 'ship' | 'tower' | 'mega';
export const ITEMS: Item[] = ['cow', 'clone', 'car', 'ship', 'tower', 'mega'];
/** How far one of these pushes a city's bar. */
export const POWER: Record<string, number> = { clone: 1, ship: 8, mega: 60 };
export const STACK_H: Record<Item, number> = { cow: 0.62, clone: 0.78, car: 0.5, ship: 0.5, tower: 1.05, mega: 1.0 };

export interface RoomDef {
  id: string; name: string; at: [number, number]; src: Item; out: Item; need: number; price: number;
  beamEvery: number; vatTime: number; beams: number; pods: number[];
}
/** Rooms are 24 x 18 plates set in the round moon floor. Chapter = index + 1. */
export const ROOMS: RoomDef[] = [
  { id: 'lab', name: 'Clone Lab', at: [-13.5, -10.5], src: 'cow', out: 'clone', need: 1, price: 15, beamEvery: 1.7, vatTime: 1.0, beams: 1, pods: [3, 8, 16] },
  { id: 'yard', name: 'Shipyard', at: [13.5, -10.5], src: 'car', out: 'ship', need: 2, price: 130, beamEvery: 1.3, vatTime: 1.7, beams: 2, pods: [4, 10, 18] },
  { id: 'mega', name: 'Mega Works', at: [-13.5, 10.5], src: 'tower', out: 'mega', need: 3, price: 1300, beamEvery: 1.4, vatTime: 2.6, beams: 3, pods: [3, 8, 16] },
];
export const SOON_AT: [number, number] = [13.5, 10.5];
export const HALF = { x: 12, z: 9 }, MOON_R = 33;
/** Station spots inside a room (local). */
export const SPOT = { src: [-8.6, -5.6], srcOut: [-8.6, -1.9], in: [-3.4, -2.5], vat: [0, -5.6], out: [3.4, -2.5], pod: [8.6, -5.4], podIn: [8.6, -1.9], cash: [8.6, 2.2] } as const;

export const START = { coins: 400, cost: 100, each: 2 };
export const PLAYER = { speed: 7.6, carry: [3, 10, 20, 40, 60], reach: 2.3, every: 0.055, magnet: 3 };
export const HELPER = { speed: 4.6, carry: [3, 6, 10, 16] };

export interface PadDef {
  id: string; room: number; at: [number, number]; name: string; icon: string; cost: number; grow?: number; max?: number; gem?: boolean;
  after?: string[]; launches?: number; mark?: string;
}
const P = (id: string, room: number, at: [number, number], name: string, icon: string, cost: number, o: Partial<PadDef> = {}): PadDef => ({ id, room, at, name, icon, cost, max: 1, ...o });
/** Buying circles, in the order they open. `after` lists the circles that must be bought first. */
export const PADS: PadDef[] = [
  // chapter 1
  P('tray1', 0, [-3.6, 4.6], 'Hover tray', 'tray', 40, { launches: 1 }),
  P('helper1', 0, [-8.6, 4.6], 'Helper', 'helper', 110, { after: ['tray1'] }),
  P('vat0a', 0, [1.2, 4.6], '2nd vat', 'vat', 170, { after: ['helper1'] }),
  P('pod0a', 0, [5, 6.4], 'Big rocket', 'pod', 260, { after: ['vat0a'] }),
  P('helper2', 0, [-8.6, 4.6], 'Helper', 'helper', 380, { after: ['pod0a'] }),
  P('tubeA0', 0, [-3.6, 4.6], 'Cow tube', 'tube', 650, { after: ['helper2'] }),
  P('drone', 0, [5, 6.4], 'Cash drone', 'drone', 900, { after: ['tubeA0'] }),
  P('vat0b', 0, [1.2, 4.6], '3rd vat', 'vat', 1100, { after: ['tubeA0'] }),
  P('tubeB0', 0, [-3.6, 4.6], 'Clone tube', 'tube', 1500, { after: ['drone'] }),
  P('room1', 0, [13.5, 5], 'Shipyard', 'key', 3000, { after: ['tubeB0'] }),
  P('tray2', 0, [-8.6, 4.6], 'Long tray', 'tray', 1800, { after: ['tubeB0'] }),
  // chapter 2
  P('vat1a', 1, [1.2, 4.6], '2nd press', 'vat', 5200, { after: ['room1'] }),
  P('boots', 1, [-8.6, 4.6], 'Fast helpers', 'helper', 6500, { after: ['room1'] }),
  P('pod1a', 1, [5, 6.4], 'Big rocket', 'pod', 9000, { after: ['vat1a'] }),
  P('tubeA1', 1, [-3.6, 4.6], 'Car tube', 'tube', 14000, { after: ['pod1a'] }),
  P('vat1b', 1, [1.2, 4.6], '3rd press', 'vat', 19000, { after: ['tubeA1'] }),
  P('tubeB1', 1, [-3.6, 4.6], 'Saucer tube', 'tube', 26000, { after: ['tubeA1', 'boots'] }),
  P('tray3', 1, [-8.6, 4.6], 'Mega tray', 'tray', 30000, { after: ['tubeB1'] }),
  P('room2', 0, [-6, 10.5], 'Mega Works', 'key', 40000, { after: ['tubeB1'] }),
  // chapter 3
  P('vat2a', 2, [1.2, 4.6], '2nd forge', 'vat', 90000, { after: ['room2'] }),
  P('helper3', 2, [-8.6, 4.6], 'Helper', 'helper', 110000, { after: ['room2'] }),
  P('pod2a', 2, [5, 6.4], 'Big rocket', 'pod', 150000, { after: ['vat2a'] }),
  P('tubeA2', 2, [-3.6, 4.6], 'Tower tube', 'tube', 230000, { after: ['pod2a'] }),
  P('vat2b', 2, [1.2, 4.6], '3rd forge', 'vat', 330000, { after: ['tubeA2'] }),
  P('tubeB2', 2, [-3.6, 4.6], 'Walker tube', 'tube', 480000, { after: ['tubeA2'] }),
  // endless upgrades: one set per room, once the room runs by itself
  ...[0, 1, 2].flatMap(r => { const k = [1, 22, 400][r], a = [`tubeB${r}`]; return [
    P(`cash${r}`, r, [1.2, 7.2], 'Price up', 'cash', 1600 * k, { after: [...a, `vat${r}b`], grow: 1.75, max: 20 }),
    P(`rate${r}`, r, [-3.6, 7.2], 'Speed up', 'speed', 1400 * k, { after: a, grow: 1.8, max: 12 }),
    P(`gold${r}`, r, [-11, 7.2], 'Cash x2', 'gem', [10, 20, 30][r], { after: a, gem: true }),
  ]; }),
];

/** Cities in the order they fall. `need` is counted in clones (a saucer counts 8, a walker 60). */
export const CITIES: { name: string; at: [number, number]; need: number }[] = [
  { name: 'Kansas City', at: [39, -94.6], need: 11 }, { name: 'Las Vegas', at: [36.2, -115.1], need: 45 },
  { name: 'Miami', at: [25.8, -80.2], need: 150 }, { name: 'New York', at: [40.7, -74], need: 420 },
  { name: 'Rio', at: [-22.9, -43.2], need: 1100 }, { name: 'London', at: [51.5, -0.1], need: 2400 },
  { name: 'Paris', at: [48.9, 2.3], need: 5000 }, { name: 'Cairo', at: [30, 31.2], need: 11000 },
  { name: 'Mumbai', at: [19, 72.8], need: 22000 }, { name: 'Bangkok', at: [13.8, 100.5], need: 42000 },
  { name: 'Tokyo', at: [35.7, 139.7], need: 80000 }, { name: 'Sydney', at: [-33.9, 151.2], need: 150000 },
];

export interface CardDef { id: string; name: string; text: string; icon: string; max: number }
export const CARDS: CardDef[] = [
  { id: 'speed', name: 'Quick feet', text: 'Run faster', icon: 'speed', max: 6 },
  { id: 'carry', name: 'Strong neck', text: 'Carry 3 more', icon: 'tray', max: 8 },
  { id: 'cash', name: 'Big prices', text: '+20% cash', icon: 'cash', max: 12 },
  { id: 'beam', name: 'Hungry beam', text: 'Beams 20% faster', icon: 'beam', max: 8 },
  { id: 'vat', name: 'Hot vats', text: 'Machines 20% faster', icon: 'vat', max: 8 },
  { id: 'crew', name: 'Happy crew', text: 'Helpers 30% faster', icon: 'helper', max: 6 },
];

/** Little events in the world. They take turns; the first comes at `first` seconds. */
export const FUN = { first: 74, every: [36, 46], quiet: 19, atLeast: 18, order: ['golden', 'rush', 'rain', 'crate', 'golden', 'crate', 'rain', 'rush'] as const, goldenLife: 22, rainFor: 9, boostFor: 40, rushFor: 45 };
export type Fun = (typeof FUN.order)[number];

export const GIFTS: { coins?: number; gems?: number; boost?: number; label: string }[] = [
  { coins: 60, label: 'Coins' }, { gems: 2, label: '2 crystals' }, { coins: 150, label: 'Big coins' }, { gems: 4, label: '4 crystals' },
  { boost: 180, label: 'Double cash' }, { coins: 300, label: 'Huge coins' }, { gems: 12, label: 'Crystal chest' },
];
export const AWAY = { rate: 0.25, maxHours: 3, minSeconds: 120 };
