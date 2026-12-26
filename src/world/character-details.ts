import { Group, Mesh, SphereGeometry } from 'three';
import { block, paint } from './geometry.ts';

const round = new SphereGeometry(1, 14, 10);
const ink = 0x252738;

function oval(color: number, width: number, height: number, depth: number, x: number, y: number, z: number) {
  const mesh = new Mesh(round, paint(color));
  mesh.scale.set(width / 2, height / 2, depth / 2);
  mesh.position.set(x, y, z);
  return mesh;
}

export function createCharacterDetails(head: Group, body: Group) {
  const skipper = new Group();
  const fizz = new Group();
  const ripple = new Group();
  const moss = new Group();
  const lantern = new Group();
  const whiskTail = new Group();
  const fizzTail = new Group();
  for (const side of [-1, 1]) {
    const ear = oval(0x23446b, .15, .27, .15, side * .182, .055, .02);
    ear.rotation.z = side * .32;
    skipper.add(ear, oval(ink, .045, .063, .031, side * .078, .025, -.161));
    fizz.add(oval(0x8a493a, .112, .128, .104, side * .133, .138, .02),
      oval(0xffc990, .068, .078, .044, side * .133, .153, -.025),
      oval(ink, .047, .056, .03, side * .086, .018, -.162));
    ripple.add(oval(0x79a5c9, .155, .122, .147, side * .119, .135, -.043),
      oval(0xc9f3a7, .083, .067, .045, side * .126, .147, -.113),
      oval(ink, .032, .047, .016, side * .128, .147, -.138));
    moss.add(block(0x354941, .073, .055, .022, side * .085, .027, -.162),
      block(0xd3e989, .034, .025, .021, side * .085, .029, -.176));
    lantern.add(block(ink, .048, .04, .023, side * .086, -.012, -.171));
  }
  skipper.add(oval(0xe3edf7, .21, .11, .11, 0, -.064, -.171),
    oval(ink, .078, .048, .048, 0, -.047, -.229),
    oval(0x9cc5e5, .158, .098, .032, -.065, .099, -.162));
  const houndTail = oval(0x23446b, .09, .175, .09, .116, .2, .24);
  houndTail.rotation.z = -.5;
  whiskTail.add(houndTail, oval(0xd1eaff, .071, .059, .069, .149, .261, .243));
  fizz.add(oval(0xffd7a1, .182, .1, .077, 0, -.073, -.167),
    oval(0x5a3444, .06, .039, .034, 0, -.048, -.208),
    oval(0xa8f6cc, .075, .081, .027, 0, .092, -.162));
  const plume = oval(0x8a493a, .144, .298, .14, -.149, .265, .265);
  plume.rotation.z = -.27;
  fizzTail.add(plume, oval(0xda994e, .115, .161, .106, -.181, .343, .285));
  ripple.add(oval(0xc0e0bd, .232, .094, .077, 0, -.072, -.162),
    block(0x4a467a, .114, .016, .019, 0, -.068, -.206),
    block(0x86d5bd, .119, .069, .056, 0, -.019, .165));
  moss.add(block(0x526849, .355, .057, .336, 0, .153, .003),
    block(0x80a662, .13, .076, .168, .094, .192, .076),
    block(0xb2c77a, .11, .044, .095, -.076, .184, -.077),
    block(0xc0aa83, .107, .039, .027, 0, -.082, -.167));
  lantern.add(block(0x30364b, .419, .109, .377, 0, .136, .01),
    block(0x688698, .441, .038, .42, 0, .092, -.011),
    block(0xf9cd74, .124, .081, .075, 0, .132, -.199),
    block(0xffed9c, .084, .05, .013, 0, .132, -.241),
    block(0x9ae1db, .138, .044, .021, 0, .147, .207));

  head.add(skipper, fizz, ripple, moss, lantern);
  body.add(whiskTail, fizzTail);
  const details = new Map([
    ['skipper-hound', [skipper, whiskTail]],
    ['fizz-squirrel', [fizz, fizzTail]],
    ['ripple-frog', [ripple]],
    ['moss-golem', [moss]],
    ['lantern-miner', [lantern]],
  ]);
  for (const parts of details.values()) for (const part of parts) part.visible = false;
  return (id: string) => {
    for (const [model, parts] of details) for (const part of parts) part.visible = id === model;
    return details.has(id);
  };
}
