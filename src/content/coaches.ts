export const coaches = [
  { id: 'rookie', name: 'Rookie', finishes: 0, skin: 0xc4845b, hair: 0x29232e, band: 0x13a6a9 },
  { id: 'sky', name: 'Sky', finishes: 2, skin: 0x7f4939, hair: 0x35212e, band: 0xeabd55 },
  { id: 'ace', name: 'Ace', finishes: 6, skin: 0xe7aa83, hair: 0xb54e35, band: 0x67ddff },
] as const;

export type Coach = typeof coaches[number];
export const bolt = { id: 'bolt', name: 'Bolt', finishes: 0, skin: 0x8bb8bf, hair: 0x263044, band: 0xfbec85 } as const;
export const customCoaches = [
  { id: 'blue-pup', name: 'Drift the Blue Pup', finishes: 0, skin: 0x4583ac, hair: 0x164356, band: 0xffc773 },
  { id: 'night-hero', name: 'Neon Night Hero', finishes: 0, skin: 0x443464, hair: 0x252238, band: 0x8df8cb },
  { id: 'comet-cadet', name: 'Comet Cadet', finishes: 0, skin: 0xc4d9dc, hair: 0x476879, band: 0xff994e },
  { id: 'quarry-builder', name: 'Quarry Builder', finishes: 0, skin: 0xa87c62, hair: 0x39324a, band: 0xffc358 },
  { id: 'volt-hare', name: 'Volt Hare', finishes: 0, skin: 0xbd784d, hair: 0x432c65, band: 0xbee8ff },
  { id: 'tide-scout', name: 'Tide Scout', finishes: 0, skin: 0x367e78, hair: 0x16394d, band: 0xf7a18a },
  { id: 'clover-fox', name: 'Clover Fox', finishes: 0, skin: 0xad654e, hair: 0x743a5a, band: 0xade48e },
  { id: 'skipper-hound', name: 'Skipper the Hound', finishes: 0, skin: 0x4f89b9, hair: 0x23446b, band: 0xffbb89, group: 'Court Critters' },
  { id: 'fizz-squirrel', name: 'Fizz the Spark Squirrel', finishes: 0, skin: 0xda994e, hair: 0x8a493a, band: 0xa8f6cc, group: 'Court Critters' },
  { id: 'ripple-frog', name: 'Ripple the Reef Frog', finishes: 0, skin: 0x6a63af, hair: 0x3f356d, band: 0xb7ed9b, group: 'Court Critters' },
  { id: 'moss-golem', name: 'Moss the Stone Golem', finishes: 0, skin: 0x7d8990, hair: 0x404e45, band: 0xc9eb83, group: 'Quarry Crew' },
  { id: 'lantern-miner', name: 'Lantern the Cave Explorer', finishes: 0, skin: 0xad775c, hair: 0x4b3a50, band: 0x90e1e7, group: 'Quarry Crew' },
  { id: 'curry-tribute', name: 'Stephen Curry tribute', finishes: 0, skin: 0xba8061, hair: 0x3b282e, band: 0xffc465, number: '30', group: 'Basketball tributes' },
  { id: 'jordan-tribute', name: 'Michael Jordan tribute', finishes: 0, skin: 0x795044, hair: 0x32232d, band: 0xe7906c, number: '23', group: 'Basketball tributes' },
  { id: 'ball-tribute', name: 'LaMelo Ball tribute', finishes: 0, skin: 0xb77d5f, hair: 0x302439, band: 0x9ce6ca, number: '1', group: 'Basketball tributes' },
  { id: 'dame-tribute', name: 'Damian Lillard tribute', finishes: 0, skin: 0x91604c, hair: 0x312433, band: 0xff9a81, number: '0', group: 'Portland tributes' },
  { id: 'drexler-tribute', name: 'Clyde Drexler tribute', finishes: 0, skin: 0x9b6951, hair: 0x38282f, band: 0xf9b28f, number: '22', group: 'Portland tributes' },
  { id: 'walton-tribute', name: 'Bill Walton tribute', finishes: 0, skin: 0xe8af8c, hair: 0x9a4c3c, band: 0xffb169, number: '32', group: 'Portland tributes' },
] as const;
export type CustomCoach = typeof customCoaches[number];
export type PlayableCoach = Coach | typeof bolt | CustomCoach;

export function tributeNumber(coach: PlayableCoach) {
  return 'number' in coach ? coach.number : undefined;
}
