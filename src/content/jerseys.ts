export const jerseys = [
  { id: 'starter', name: 'Starter', finishes: 0, body: 0x13a6a9, trim: 0xe3fcdf, shorts: 0x25334e, number: '5' },
  { id: 'neon', name: 'Neon', finishes: 1, body: 0x713be1, trim: 0xdafa74, shorts: 0x32264a, number: '7' },
  { id: 'sunburst', name: 'Sunburst', finishes: 3, body: 0xe15b38, trim: 0xffe188, shorts: 0x492b41, number: '3' },
  { id: 'crystal', name: 'Crystal', finishes: 10, body: 0x286ade, trim: 0x9ffbff, shorts: 0x1e395a, number: '10' },
] as const;

export type Jersey = typeof jerseys[number];

export function hex(color: number) {
  return `#${color.toString(16).padStart(6, '0')}`;
}
