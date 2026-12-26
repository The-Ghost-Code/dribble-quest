import { Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D } from 'three';
import { block, paint, unitBox } from './geometry.ts';

const ROWS = 20;
const LENGTH = 3.5;
const SPAN = ROWS * LENGTH;

export type Theme = 'forest' | 'canyon' | 'summit' | 'harbor' | 'rooftop' | 'garden' | 'neon';

export function createTrail(theme: Theme) {
  const canyon = theme === 'canyon';
  const summit = theme === 'summit';
  const harbor = theme === 'harbor';
  const rooftop = theme === 'rooftop';
  const garden = theme === 'garden';
  const neon = theme === 'neon';
  const group = new Group();
  const batches = new Map<number, Object3D[][]>();
  let seed = 39491;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function tile(row: number, color: number, w: number, h: number, d: number, x: number, y: number, z: number, lean = 0) {
    if (!batches.has(color)) batches.set(color, Array.from({ length: ROWS }, () => []));
    const object = new Object3D();
    object.scale.set(w, h, d);
    object.position.set(x, y, z);
    object.rotation.z = lean;
    batches.get(color)![row].push(object);
  }
  for (let row = 0; row < ROWS; row++) {
    const ground = (garden ? [0x6a9756, 0x6e9d56, 0x79a45a] : neon ? [0x252847, 0x302852, 0x272a49]
      : harbor ? [0x3e94ab, 0x489eb2, 0x55a7b7] : rooftop ? [0x4c395e, 0x4a416d, 0x51446e]
      : summit ? [0x374468, 0x424e75, 0x444e70] : canyon ? [0x63445c, 0x704c60, 0x77546a] : [0x396e60, 0x477852, 0x426f53])[row % 3];
    tile(row, ground, 90, .65, LENGTH + .015, 0, -.395, 0);
    tile(row, (garden ? [0xcba976, 0xceaf7c, 0xc0a27d] : neon ? [0x575374, 0x625780, 0x504f71]
      : rooftop ? [0x827b9e, 0x746e94, 0x857c98] : summit ? [0x8584a8, 0x727ba0, 0x7884a6]
      : canyon ? [0xa08b9c, 0x99859a, 0xa594a5] : [0xb49469, 0xb1946d, 0xb99a75])[row % 3], 5.12, .22, LENGTH + .015, 0, -.114, 0);
    for (let seam = 0; seam < 3; seam++) {
      tile(row, summit ? 0x5f6584 : canyon ? 0x79677c : 0xa3855e, 5.11, .012, .028, 0, -.006, -LENGTH / 2 + seam * LENGTH / 3);
    }
    for (const side of [-1, 1]) {
      if (garden) {
        tile(row, 0xf5d094, .07, .02, LENGTH, side * 2.36, 0, 0);
        tile(row, 0xb38469, .86, .36, 2.5, side * 3.01, .13, 0);
        tile(row, 0x51905b, .76, .48, 2.37, side * 3.01, .45, 0);
        for (let i = 0; i < 4; i++) {
          const x = side * (2.86 + random() * .3);
          const z = (i - 1.5) * .53;
          const h = .79 + random() * .31;
          tile(row, 0x83b55d, .06, .32, .06, x, h - .18, z);
          tile(row, i % 2 ? 0xffc56d : 0xf59bbc, .22, .12, .22, x, h, z);
        }
        const x = side * (4.4 + random() * 1.9);
        tile(row, 0x906e53, .29, 2.27, .32, x, 1.06, -.2);
        tile(row, 0x8cad66, 1.8, .79, 1.7, x, 2.12, -.2);
        tile(row, 0xb6cb70, 1.34, .68, 1.30, x, 2.66, -.2);
        continue;
      }
      if (harbor || rooftop || neon) {
        const dark = neon ? 0x38335f : rooftop ? 0x5b527d : 0x9d6a55;
        const bright = neon ? (side === -1 ? 0x62eee4 : 0xfe74cc) : rooftop ? 0xf990a0 : 0xf1d093;
        tile(row, bright, .055, .014, LENGTH, side * 2.32, -.001, 0);
        tile(row, dark, .45, .23, LENGTH, side * 2.68, .018, 0);
        if (harbor) {
          tile(row, dark, .16, .54, .18, side * 2.79, .20, -.88);
          tile(row, 0xffe2b2, .224, .065, .22, side * 2.79, .49, -.88);
          const x = side * (4.3 + random() * .85);
          tile(row, row % 2 ? 0xe88569 : 0xeee1b3, 1.48, .46, 1.97, x, .10, .22);
          tile(row, 0x57a3a7, 1.11, .38, 1.18, x, .48, .09);
          if (row % 3 === 0) tile(row, 0xf3ead2, .08, 1.04, .08, x, 1.13, .20);
        } else {
          const x = side * (4.25 + random() * 1.73);
          const h = .8 + random() * 3.4;
          tile(row, dark, 2.40, h, 2.87, x, h / 2 - .23, -.22);
          tile(row, neon ? bright : 0x6b5f87, 2.32, .16, 2.81, x, h - .20, -.22);
          for (let w = 0; w < 3; w++) tile(row, bright, .17, .27, .025, x - .55 + w * .55, h * .61, 1.216);
          tile(row, 0xe9a2b2, .52, .075, .43, side * 2.72, .24, .94);
        }
        continue;
      }
      if (summit) {
        const x = side * (3.8 + random() * 1.15);
        const z = (random() - .5) * 1.3;
        const h = .78 + random() * 3.6;
        tile(row, 0xf3b065, .07, .018, LENGTH, side * 2.37, 0, 0);
        tile(row, 0x626487, .58, .25, LENGTH, side * 2.80, .04, 0);
        tile(row, 0x484d73, 2.5, h, 3.3, x, h / 2 - .34, z);
        tile(row, 0x6a7294, 2.31, .23, 3.18, x, h - .28, z);
        tile(row, 0x656a8c, 3.2, h * .83, 3.45, x + side * 2.75, h * .39, z);
        if ((row + side) % 2) {
          tile(row, 0x503f58, .16, .62, .16, side * 2.89, .40, -.72);
          tile(row, 0xffbd68, .31, .32, .30, side * 2.89, .80, -.72);
          tile(row, 0xfbdf9c, .19, .25, .316, side * 2.89, .81, -.72);
          tile(row, 0x695271, .37, .08, .36, side * 2.89, 1.00, -.72);
        }
        continue;
      }
      if (canyon) {
        tile(row, 0x75d1cf, .06, .016, LENGTH, side * 2.34, -.003, 0);
        tile(row, 0x674856, .66, .20, LENGTH, side * 2.87, .023, 0);
        const x = side * (4.15 + random() * 1.4);
        const z = (random() - .5) * 1.4;
        const h = 1.3 + random() * 3.9;
        tile(row, 0x845669, 2.5, h * .56, 3.45, x, h * .28, z);
        tile(row, 0xa27383, 2.06, h * .29, 2.98, x + side * .26, h * .69, z - .12);
        tile(row, 0xc59091, 1.66, h * .18, 2.54, x + side * .45, h * .91, z - .13);
        tile(row, 0x986476, 3.1, h * .24, 3.45, x + side * 2.3, h * .10, z);
        const crystalX = side * (3.02 + random() * .34);
        const crystalZ = (random() - .5) * 2.4;
        const tall = .45 + random() * .84;
        tile(row, 0x6a4c68, .91, .25, .70, crystalX, .062, crystalZ);
        tile(row, 0x4cc7c9, .21, tall, .22, crystalX, tall * .51, crystalZ, side * .15);
        tile(row, 0x99eee2, .16, tall * .69, .17, crystalX + side * .24, tall * .35, crystalZ + .08, -side * .24);
        tile(row, 0xb59eff, .13, tall * .46, .14, crystalX - side * .25, tall * .24, crystalZ - .04, side * .22);
        continue;
      }
      tile(row, 0xe7c884, .07, .017, LENGTH, side * 2.34, -.003, 0);
      tile(row, 0x639353, .62, .20, LENGTH, side * 2.86, .013, 0);
      tile(row, 0x8ca656, .16, .013, .34, side * 2.13, 0, -1.27);
      for (let i = 0; i < 4; i++) {
        const x = side * (3.15 + i * 2.8 + random() * 1.6);
        const z = (random() - .5) * 3;
        const size = .65 + random() * .9 + i * .13;
        const trunk = 2.3 * size;
        tile(row, 0x6a473f, .37 * size, trunk, .43 * size, x, trunk / 2, z);
        tile(row, 0x835b49, .09 * size, trunk * .77, .44 * size, x - .08 * size, trunk * .48, z);
        tile(row, 0x295d50, 2.12 * size, .60 * size, 1.9 * size, x, trunk * .78, z);
        tile(row, 0x43816a, 1.74 * size, .70 * size, 1.63 * size, x + .13, trunk * 1.01, z - .16);
        tile(row, 0x629a70, 1.20 * size, .66 * size, 1.21 * size, x - .08, trunk * 1.28, z - .20);
        tile(row, 0x7caf76, .76 * size, .38 * size, .80 * size, x - .04, trunk * 1.49, z - .24);
      }
      for (let i = 0; i < 5; i++) {
        const x = side * (2.95 + random() * 2.7);
        const z = (random() - .5) * LENGTH;
        const size = .12 + random() * .18;
        tile(row, i % 2 ? 0x77a34d : 0x9ebd5b, size, size * 1.35, size, x, size * .59, z);
        tile(row, 0x83ab52, size * .55, size * .76, size, x + size * .65, size * .29, z + .04);
        if (i === 1 || i === 4) {
          tile(row, 0x8db662, .05, .23, .05, x, .19, z);
          tile(row, i === 1 ? 0xe8b86a : 0xe8dc97, .115, .064, .115, x, .33, z);
        }
      }
      if ((row + side) % 3 === 0) {
        const x = side * (2.96 + random() * .45);
        tile(row, 0x536f64, .64, .28, .49, x, .075, .75);
        tile(row, 0x60cbbb, .17, .45, .17, x - .15, .27, .75);
        tile(row, 0x98ead3, .145, .31, .145, x + .13, .23, .85);
      }
    }
  }

  const instances = [...batches].map(([color, rows]) => {
    const mesh = new InstancedMesh(unitBox, paint(color), rows.flat().length);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, rows };
  });
  let previousRow = -1;
  return {
    group,
    draw(travel: number) {
      const passedRows = Math.floor(travel / LENGTH);
      const distanceAtRow = passedRows * LENGTH;
      group.position.z = travel - distanceAtRow;
      if (passedRows === previousRow) return;
      previousRow = passedRows;
      for (const { mesh, rows } of instances) {
        let index = 0;
        rows.forEach((objects, row) => {
          const shift = ((distanceAtRow - row * LENGTH - 14) % SPAN + SPAN) % SPAN + 14 - SPAN;
          for (const object of objects) {
            const original = object.position.z;
            object.position.z += shift;
            object.updateMatrix();
            mesh.setMatrixAt(index++, object.matrix);
            object.position.z = original;
          }
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

export function createGate(theme: Theme) {
  const gate = new Group();
  if (theme === 'summit') {
    for (const side of [-1, 1]) {
      gate.add(block(0x554869, .85, .48, .85, side * 1.82, .24));
      gate.add(block(0x705a82, .47, 2.69, .49, side * 1.82, 1.76));
      gate.add(block(0xe8ad6a, .59, .15, .63, side * 1.82, 2.77));
    }
    gate.add(block(0x625178, 4.4, .31, .66, 0, 3.06));
    gate.add(block(0xad7a7b, 3.9, .27, .70, 0, 3.30));
    const lantern = new Mesh(unitBox, new MeshBasicMaterial({ color: 0xffd285 }));
    lantern.scale.set(.55, .55, .42);
    lantern.position.y = 2.60;
    gate.add(lantern, block(0x6f5075, .65, .09, .54, 0, 2.93), block(0x6f5075, .65, .09, .54, 0, 2.29));
    return gate;
  }
  const canyon = theme === 'canyon';
  for (const side of [-1, 1]) {
    gate.add(block(canyon ? 0x604960 : 0x6d6959, .91, .46, .91, side * 1.82, .23));
    gate.add(block(canyon ? 0x987387 : 0x986e4d, .53, 2.44, .57, side * 1.82, 1.57));
    gate.add(block(canyon ? 0x78dada : 0xe9af57, .66, .15, .65, side * 1.82, 2.64));
    gate.add(block(canyon ? 0x9fe9df : 0xf5cd70, .24, .31, .24, side * 1.82, 2.91));
  }
  gate.add(block(canyon ? 0x74556d : 0x376956, 4.48, .37, .75, 0, 2.84));
  gate.add(block(canyon ? 0xa98196 : 0x509376, 3.58, .31, .74, 0, 3.16));
  gate.add(block(canyon ? 0xd4aaba : 0x72ad79, 2.53, .28, .67, 0, 3.43));
  const emblem = block(canyon ? 0x9affed : 0xffce68, .35, .35, .14, 0, 3.03, .41);
  emblem.rotation.z = Math.PI / 4;
  gate.add(emblem);
  return gate;
}
