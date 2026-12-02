import { Group, InstancedMesh, Object3D } from 'three';
import { block, paint, unitBox } from './geometry.ts';

const ROWS = 20;
const LENGTH = 3.5;
const SPAN = ROWS * LENGTH;

export function createForest() {
  const group = new Group();
  const batches = new Map<number, Object3D[][]>();
  let seed = 39491;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function tile(row: number, color: number, w: number, h: number, d: number, x: number, y: number, z: number) {
    if (!batches.has(color)) batches.set(color, Array.from({ length: ROWS }, () => []));
    const object = new Object3D();
    object.scale.set(w, h, d);
    object.position.set(x, y, z);
    batches.get(color)![row].push(object);
  }
  for (let row = 0; row < ROWS; row++) {
    const ground = [0x396e60, 0x477852, 0x426f53][row % 3];
    tile(row, ground, 90, .65, LENGTH + .015, 0, -.395, 0);
    tile(row, [0xb49469, 0xb1946d, 0xb99a75][row % 3], 5.12, .22, LENGTH + .015, 0, -.114, 0);
    for (let seam = 0; seam < 3; seam++) {
      tile(row, 0xa3855e, 5.11, .012, .028, 0, -.006, -LENGTH / 2 + seam * LENGTH / 3);
    }
    for (const side of [-1, 1]) {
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

export function createGate() {
  const gate = new Group();
  for (const side of [-1, 1]) {
    gate.add(block(0x6d6959, .91, .46, .91, side * 1.82, .23));
    gate.add(block(0x986e4d, .53, 2.44, .57, side * 1.82, 1.57));
    gate.add(block(0xe9af57, .66, .15, .65, side * 1.82, 2.64));
    gate.add(block(0xf5cd70, .24, .31, .24, side * 1.82, 2.91));
  }
  gate.add(block(0x376956, 4.48, .37, .75, 0, 2.84));
  gate.add(block(0x509376, 3.58, .31, .74, 0, 3.16));
  gate.add(block(0x72ad79, 2.53, .28, .67, 0, 3.43));
  const emblem = block(0xffce68, .35, .35, .14, 0, 3.03, .41);
  emblem.rotation.z = Math.PI / 4;
  gate.add(emblem);
  return gate;
}
