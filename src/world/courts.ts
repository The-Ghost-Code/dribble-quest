import { ConeGeometry, Group, InstancedMesh, Matrix4, Mesh, Object3D, SphereGeometry, TorusGeometry } from 'three';
import { paint, unitBox } from './geometry.ts';
import type { BufferGeometry, MeshLambertMaterial } from 'three';

export type Court = 'classic' | 'cove' | 'stage';
export function courtFrom(value: unknown): Court {
  return value === 'cove' || value === 'stage' ? value : 'classic';
}

// One eight-metre section repeats down the sidelines. Batch matching pieces so
// a row of spectators costs the same number of draw calls as one spectator.
export function createCourt(kind: Exclude<Court, 'classic'>) {
  const cove = kind === 'cove';
  const root = new Group();
  const rows = new Group();
  const sample: Mesh<BufferGeometry, MeshLambertMaterial>[] = [];
  const orb = new SphereGeometry(1, 16, 12);
  const cone = new ConeGeometry(1, 1, 10);
  const ring = new TorusGeometry(1, .075, 8, 32);
  function piece(shape: BufferGeometry, color: number, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    const mesh = new Mesh(shape, paint(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.z = tilt;
    sample.push(mesh);
  }
  for (const side of [-1, 1]) {
    const x = side * 2.48;
    piece(unitBox, cove ? 0xffe3a1 : 0x72eee9, x, -.004, 0, .045, .022, 8);
    if (cove) {
      piece(orb, 0x87bd87, side * 4.5, .02, -3.3, 2.5, .84, 2.3);
      piece(orb, 0x639590, side * 6.2, .3, -4, 2.2, 1.6, 1.8);
      // Two original pond creatures, a round reedling and a coral finling.
      const coat = side < 0 ? 0x58bba6 : 0xf58b81;
      const cx = side * 2.91;
      piece(orb, 0xb9d28d, cx, .04, -1.4, .85, .19, .68);
      piece(orb, coat, cx, .65, -1.4, .43, .54, .36);
      piece(orb, 0xffedbd, cx, .53, -1.11, .27, .30, .10);
      for (const dir of [-1, 1]) {
        piece(orb, coat, cx + dir * .38, .69, -1.37, .15, .28, .13, -dir * .55);
        piece(orb, 0x233841, cx + dir * .12, .84, -1.08, .045, .056, .024);
        piece(orb, side < 0 ? 0x9ad569 : 0xffbe84, cx + dir * .10, 1.24, -1.4, .085, .21, .07, -dir * .49);
      }
      piece(cone, 0x42766e, side * 3.42, .65, 1.6, .32, 1.3, .29, side * .14);
    } else {
      const glow = side < 0 ? 0x80e6e3 : 0xff9ccd;
      piece(unitBox, 0x342f56, side * 3.55, .90, -2.6, 1.10, 1.8, .72);
      for (const y of [.52, 1.27]) {
        piece(orb, 0x51496f, side * 3.55, y, -2.22, .32, .32, .09);
        piece(ring, glow, side * 3.55, y, -2.15, .25, .25, .25);
      }
      for (let i = 0; i < 6; i++) {
        const h = [1.1, 1.8, 2.6, 2.1, 1.4, .85][i];
        piece(unitBox, i % 2 ? glow : 0xbb9cef, side * (4 + i * .44), h / 2, -4.3, .23, h, .22);
      }
      piece(ring, 0xfdd993, side * 4.6, 2.7, -.8, .56, .56, .22);
    }
  }
  const batches = new Map<string, { mesh: Mesh; matrices: Matrix4[] }>();
  const offset = new Object3D();
  for (const mesh of sample) {
    mesh.updateMatrix();
    const key = mesh.geometry.uuid + mesh.material.uuid;
    const batch = batches.get(key) ?? { mesh, matrices: [] };
    batches.set(key, batch);
    for (let row = -5; row <= 1; row++) {
      offset.position.z = row * 8;
      offset.updateMatrix();
      batch.matrices.push(offset.matrix.clone().multiply(mesh.matrix));
    }
  }
  for (const { mesh, matrices } of batches.values()) {
    const batch = new InstancedMesh(mesh.geometry, mesh.material, matrices.length);
    matrices.forEach((matrix, i) => batch.setMatrixAt(i, matrix));
    rows.add(batch);
  }
  const floor = new Mesh(unitBox, paint(cove ? 0x73b7b9 : 0x574d77));
  floor.scale.set(100, .3, 100);
  floor.position.y = -.18;
  const lane = new Mesh(unitBox, paint(cove ? 0xd3b783 : 0x82739c));
  lane.scale.set(5.1, .18, 86);
  lane.position.y = -.10;
  root.add(rows, floor, lane);
  return { root, sky: cove ? 0xc1e7df : 0xaaa0cd, draw(travel: number) { rows.position.z = travel % 8; } };
}
