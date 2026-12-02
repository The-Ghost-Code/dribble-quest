import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { BALL_RADIUS, poseAt } from '../animation/dribble.ts';
import { block, unitBox } from './geometry.ts';

const up = new Vector3(0, 1, 0);
const skin = 0xc4845b;
const jersey = 0x13a6a9;
const shorts = 0x25334e;
const cream = 0xffefcb;

function jerseyPrint() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#13a6a9';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#e3fcdf';
  ctx.font = '900 82px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('5', 64, 67);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function ballTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f78730';
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 5500; i++) {
    const x = (i * 83.17) % 512;
    const y = (i * i * .3219) % 256;
    ctx.fillStyle = i % 2 ? '#fdae55' : '#d86a27';
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.strokeStyle = '#43231a';
  ctx.lineWidth = 6;
  for (const x of [0, 128, 256, 384, 512]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  ctx.beginPath();
  for (let x = 0; x <= 512; x++) ctx.lineTo(x, 128 + 41 * Math.sin(x * Math.PI / 128));
  ctx.stroke();
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function joint(a: Vector3, b: Vector3, first: number, second: number, pole: Vector3) {
  const axis = b.clone().sub(a);
  const distance = Math.min(first + second - .001, axis.length());
  axis.normalize();
  const along = (first * first - second * second + distance * distance) / (2 * distance);
  const bend = pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  return a.clone().addScaledVector(axis, along).addScaledVector(bend, Math.sqrt(Math.max(0, first * first - along * along)));
}

function aim(mesh: Mesh, start: Vector3, end: Vector3) {
  const direction = end.clone().sub(start);
  mesh.position.copy(start).lerp(end, .5);
  mesh.scale.y = direction.length() + .025;
  mesh.quaternion.setFromUnitVectors(up, direction.normalize());
}

export function createCoach() {
  const group = new Group();
  const body = new Group();
  const hips = block(shorts, .53, .22, .34, 0, .07, 0);
  const shirt = block(jersey, .61, .46, .34, 0, .34, -.042);
  const print = new Mesh(unitBox, new MeshStandardMaterial({ map: jerseyPrint(), roughness: .92 }));
  print.scale.set(.32, .31, .009);
  print.position.set(0, .36, .131);
  const head = new Group();
  head.position.set(0, .76, -.11);
  head.add(block(skin, .34, .31, .32), block(0x29232e, .365, .15, .344, 0, .115, .012));
  head.add(block(0x29232e, .343, .095, .07, 0, .018, .14));
  for (const side of [-1, 1]) {
    head.add(block(skin, .06, .09, .10, side * .179, -.015, 0));
    head.add(block(0x463044, .039, .035, .017, side * .086, .008, -.166));
  }
  body.add(hips, shirt, print, head, block(skin, .17, .13, .17, 0, .59, -.086));
  const limbs = ([-1, 1] as const).map(side => {
    const arm = block(skin, .127, 1, .13);
    const sleeve = block(jersey, .18, .155, .177);
    const forearm = block(skin, .104, 1, .115);
    const hand = block(skin, .118, .105, .14);
    const thigh = block(shorts, .198, 1, .20);
    const shin = block(skin, .128, 1, .14);
    const shoe = block(cream, .177, .136, .29);
    const sole = block(0xa4dbbc, .182, .034, .295);
    group.add(arm, sleeve, forearm, hand, thigh, shin, shoe, sole);
    return { side, arm, sleeve, forearm, hand, thigh, shin, shoe, sole };
  });
  const map = ballTexture();
  const ball = new Mesh(new SphereGeometry(BALL_RADIUS, 28, 16), new MeshStandardMaterial({
    map, roughness: .74,
  }));
  group.add(body, ball);

  return {
    group,
    draw(beat: number) {
      const pose = poseAt(beat);
      body.position.set(...pose.hips);
      body.rotation.set(...pose.lean);
      body.updateMatrix();
      limbs.forEach(({ side, arm, sleeve, forearm, hand, thigh, shin, shoe, sole }, i) => {
        const hip = new Vector3(side * .172, -.008, .003).applyMatrix4(body.matrix);
        const ankle = new Vector3(...pose.feet[i]);
        const knee = joint(hip, ankle, .43, .43, new Vector3(side * .1, 0, -1));
        aim(thigh, hip, knee);
        aim(shin, knee, ankle);
        shoe.position.set(ankle.x, ankle.y - .047, ankle.z - .066);
        sole.position.set(ankle.x, ankle.y - .099, ankle.z - .066);

        const shoulder = new Vector3(side * .29, .465, -.036).applyMatrix4(body.matrix);
        const wrist = new Vector3(...pose.hands[i]);
        const elbow = joint(shoulder, wrist, .32, .325, new Vector3(side * .7, -.42, .45));
        aim(arm, shoulder, elbow);
        aim(forearm, elbow, wrist);
        sleeve.position.copy(shoulder).lerp(elbow, .15);
        sleeve.quaternion.copy(arm.quaternion);
        hand.position.copy(wrist);
      });
      ball.position.set(...pose.ball);
      ball.rotation.set(.24 + beat * .37, pose.ball[0] * 1.4, beat * .21);
    },
  };
}
