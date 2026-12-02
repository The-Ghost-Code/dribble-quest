import { BoxGeometry, Mesh, MeshLambertMaterial } from 'three';

export const unitBox = new BoxGeometry(1, 1, 1);
const paints = new Map<number, MeshLambertMaterial>();

export function paint(color: number) {
  let result = paints.get(color);
  if (!result) {
    result = new MeshLambertMaterial({ color });
    paints.set(color, result);
  }
  return result;
}

export function block(color: number, width: number, height: number, depth: number, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(unitBox, paint(color));
  mesh.scale.set(width, height, depth);
  mesh.position.set(x, y, z);
  return mesh;
}
