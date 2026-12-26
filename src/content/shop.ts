export const numberPrize = { id: 'number-jersey', kind: 'jersey', name: 'Number Scout Jersey', price: 0, color: 0x2361a3, accent: 0xffdb59, mark: '04' } as const;

export const tunnelPrize = { id: 'tunnel-jersey', kind: 'jersey', name: 'Tunnel Bolt Jersey', price: 0, color: 0x4827a6, accent: 0xaaff72, mark: '17' } as const;
export const wrapPrize = { id: 'wrap-jersey', kind: 'jersey', name: 'Orbit Ace Jersey', price: 0, color: 0x103d59, accent: 0xffa870, mark: '23' } as const;
const wallPassPrize = { id: 'rebound-jersey', kind: 'jersey', name: 'Wall Rally Jersey', price: 0, color: 0x1b6551, accent: 0xffe875, mark: '12' } as const;
const chestPrize = { id: 'assist-jersey', kind: 'jersey', name: 'Assist Captain Jersey', price: 0, color: 0x852b3f, accent: 0xfff0b6, mark: '08' } as const;
const overheadPrize = { id: 'skyline-jersey', kind: 'jersey', name: 'Skyline Jersey', price: 0, color: 0x32509f, accent: 0x9cf4ff, mark: '32' } as const;
const oneHandPrize = { id: 'precision-jersey', kind: 'jersey', name: 'Precision Jersey', price: 0, color: 0x593085, accent: 0xfac7ff, mark: '11' } as const;
const conePrize = { id: 'cone-jersey', kind: 'jersey', name: 'Corner Cutter Jersey', price: 0, color: 0x1e5667, accent: 0xffa04d, mark: '09' } as const;
const curlPrize = { id: 'curl-jersey', kind: 'jersey', name: 'Quick Catch Jersey', price: 0, color: 0x713e76, accent: 0xffc582, mark: '24' } as const;
const linePrize = { id: 'line-jersey', kind: 'jersey', name: 'Turnaround Jersey', price: 0, color: 0x26654b, accent: 0xe7ff99, mark: '15' } as const;
const gatesPrize = { id: 'gates-jersey', kind: 'jersey', name: 'Gate Runner Jersey', price: 0, color: 0x243f88, accent: 0x81edd9, mark: '31' } as const;

export const challengePrizes = [
  { level: 'look', title: 'Eyes Up', item: numberPrize },
  { level: 'between', title: 'Tunnel Challenge', item: tunnelPrize },
  { level: 'behind', title: 'Behind-the-Back Switch', item: wrapPrize },
  { level: 'wallBounce', title: 'Wall Bounce Pass', item: wallPassPrize },
  { level: 'chestPass', title: 'Chest Pass', item: chestPrize },
  { level: 'overheadPass', title: 'Overhead Pass', item: overheadPrize },
  { level: 'oneHandPass', title: 'One-Hand Bounce Pass', item: oneHandPrize },
  { level: 'coneShot', title: 'Cone Turn & Shoot', item: conePrize },
  { level: 'coneCurlShot', title: 'Curl, Catch & Shoot', item: curlPrize },
  { level: 'coneLine', title: 'Cone Line Out and Back', item: linePrize },
  { level: 'coneGates', title: 'Two-Cone Gates', item: gatesPrize },
] as const;

export const gear = [
  ...challengePrizes.map(challenge => challenge.item),
  { id: 'bounce-hat', kind: 'hat', name: 'Bounce Hat', price: 10, color: 0xf69742, accent: 0xffd58c, mark: '●' },
  { id: 'lightning', kind: 'jersey', name: 'Lightning Jersey', price: 20, color: 0x5945ce, accent: 0xffdc62, mark: 'ϟ' },
  { id: 'mint-kicks', kind: 'shoes', name: 'Mint Kicks', price: 20, color: 0x78e5c9, accent: 0x174f63, mark: 'Ⅱ' },
  { id: 'galaxy-shorts', kind: 'shorts', name: 'Galaxy Shorts', price: 20, color: 0x5b3b7c, accent: 0xbf9aff, mark: '✦' },
  { id: 'duck-hat', kind: 'hat', name: 'Quack Cap', price: 20, color: 0xffdb51, accent: 0xff803d, mark: '◆' },
  { id: 'harbor-kit', kind: 'outfit', name: 'Harbor Outfit', price: 30, color: 0x064963, accent: 0x72e8c8, mark: 'H' },
  { id: 'bolt', kind: 'character', name: 'Coach Bolt', price: 40, color: 0x5bbbd0, accent: 0xffe481, mark: 'B' },
  { id: 'sunset-kicks', kind: 'shoes', name: 'Sunset Kicks', price: 20, color: 0xff8051, accent: 0xffde74, mark: 'Ⅱ' },
  { id: 'garden-jersey', kind: 'jersey', name: 'Garden Jersey', price: 20, color: 0x24734f, accent: 0xffd780, mark: '03' },
  { id: 'arcade-shorts', kind: 'shorts', name: 'Arcade Shorts', price: 20, color: 0x972997, accent: 0xf9a8e0, mark: '✦' },
  { id: 'cloud-crown', kind: 'hat', name: 'Cloud Crown', price: 20, color: 0xe0f8ff, accent: 0xffd780, mark: '☁' },
  { id: 'aurora', kind: 'outfit', name: 'Aurora All-Star Kit', price: 30, color: 0x333d99, accent: 0x8affcf, mark: '★' },
  { id: 'lava', kind: 'shoes', name: 'Lava High-Tops', price: 10, color: 0xff5e32, accent: 0x592857, mark: '♨' },
] as const;

export type Gear = typeof gear[number];
export type GearSlot = Gear['kind'];
export type GearSelection = Partial<Record<GearSlot, Gear>>;
export const gemsPerFinish = 5;
