import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { BALL_RADIUS } from '../animation/dribble.ts';
import type { Training } from '../animation/dribble.ts';
import { hex, jerseys } from '../content/jerseys.ts';
import type { Jersey } from '../content/jerseys.ts';
import { coaches } from '../content/coaches.ts';
import type { PlayableCoach } from '../content/coaches.ts';
import type { GearSelection } from '../content/shop.ts';
import { block, paint, unitBox } from './geometry.ts';
import { createCharacterDetails } from './character-details.ts';

const up = new Vector3(0, 1, 0);
const cream = 0xffefcb;

function jerseyPrint(kit: { body: number; trim: number; number: string; finishes: number }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = hex(kit.body);
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = hex(kit.trim);
  if (kit.finishes > 0) {
    ctx.globalAlpha = .26;
    ctx.beginPath();
    ctx.moveTo(0, 88);
    ctx.lineTo(128, 21);
    ctx.lineTo(128, 34);
    ctx.lineTo(0, 102);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.font = `900 ${kit.number.length === 1 ? 82 : 65}px system-ui`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kit.number, 64, 67);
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
  let kit: Jersey = jerseys[0];
  let person: PlayableCoach = coaches[0];
  let selectedStyle = '';
  const skin = person.skin;
  const hips = block(kit.shorts, .53, .22, .34, 0, .07, 0);
  const shirt = block(kit.body, .61, .46, .34, 0, .34, -.042);
  const trim = block(kit.trim, .61, .026, .344, 0, .144, -.042);
  const print = new Mesh(unitBox, new MeshStandardMaterial({ map: jerseyPrint(kit), roughness: .92 }));
  print.scale.set(.32, .31, .009);
  print.position.set(0, .36, .131);
  const head = new Group();
  head.position.set(0, .76, -.11);
  const face = block(skin, .34, .31, .32);
  const hairTop = block(person.hair, .365, .15, .344, 0, .115, .012);
  const hairBack = block(person.hair, .343, .095, .07, 0, .018, .14);
  const neck = block(skin, .17, .13, .17, 0, .59, -.086);
  const band = block(person.band, .369, .039, .351, 0, .075, .006);
  const puffs = [-1, 1].map(side => block(person.hair, .148, .144, .153, side * .14, .187, .046));
  const crest = block(person.hair, .215, .09, .26, .039, .209, -.02);
  const visor = block(0x25283f, .348, .078, .025, 0, .025, -.173);
  const visorLight = block(0xffe46a, .249, .027, .029, 0, .025, -.188);
  const pupEars = [-1, 1].map(side => {
    const ear = block(0x164356, .111, .181, .132, side * .147, .223, .035);
    ear.rotation.z = side * -.24;
    return ear;
  });
  const muzzle = block(0xe0e4b9, .189, .101, .086, 0, -.064, -.18);
  const nose = block(0x253240, .074, .048, .042, 0, -.035, -.238);
  const heroMask = block(0x23223b, .347, .101, .028, 0, .022, -.176);
  const heroEyes = [-1, 1].map(side => {
    const eye = block(0x92f5db, .088, .037, .02, side * .088, .027, -.194);
    eye.rotation.z = side * .25;
    return eye;
  });
  const cadetHelmet = block(0x476879, .397, .109, .359, 0, .125, .012);
  const cadetAntenna = block(0xff994e, .052, .14, .052, .125, .238, .025);
  const pupParts = [...pupEars, muzzle, nose];
  const heroParts = [heroMask, ...heroEyes];
  const cadetParts = [cadetHelmet, cadetAntenna];
  const builderHat = [block(0xf7b955, .42, .116, .36, 0, .187, .005), block(0x593b5c, .44, .042, .43, 0, .136, -.025)];
  const hareEars = [-1, 1].map(side => {
    const ear = block(0x734564, .094, .26, .09, side * .122, .257, 0);
    ear.rotation.z = side * -.18;
    return ear;
  });
  const tideFin = block(0x79c5ad, .07, .17, .25, 0, .221, .036);
  const tideCollar = block(0xeb9185, .28, .083, .27, 0, -.165, .008);
  const foxEars = [-1, 1].map(side => {
    const ear = block(0x743a5a, .144, .116, .136, side * .14, .218, .022);
    ear.rotation.z = side * -.43;
    return ear;
  });
  const foxCheeks = [-1, 1].map(side => block(0xf4cca1, .105, .074, .041, side * .112, -.061, -.167));
  const beard = block(person.hair, .203, .074, .047, 0, -.097, -.165);
  const extraParts = [...builderHat, ...hareEars, tideFin, tideCollar, ...foxEars, ...foxCheeks, beard];
  const skinParts = [face, neck];
  const humanFeatures: Mesh[] = [];
  head.add(face, hairTop, hairBack, band, ...puffs, crest, visor, visorLight, ...pupParts, ...heroParts, ...cadetParts);
  head.add(...extraParts);
  extraParts.forEach(part => { part.visible = false; });
  [band, ...puffs, crest, visor, visorLight, ...pupParts, ...heroParts, ...cadetParts].forEach(part => { part.visible = false; });
  for (const side of [-1, 1]) {
    const ear = block(skin, .06, .09, .10, side * .179, -.015, 0);
    const eye = block(0x463044, .039, .035, .017, side * .086, .008, -.166);
    skinParts.push(ear);
    humanFeatures.push(ear, eye);
    head.add(ear, eye);
  }
  body.add(hips, shirt, trim, print, head, neck);
  const chooseDetails = createCharacterDetails(head, body);
  const limbs = ([-1, 1] as const).map(side => {
    const arm = block(skin, .127, 1, .13);
    const sleeve = block(kit.body, .18, .155, .177);
    const forearm = block(skin, .104, 1, .115);
    const hand = block(skin, .118, .105, .14);
    const thigh = block(kit.shorts, .198, 1, .20);
    const shin = block(skin, .128, 1, .14);
    const shoe = block(cream, .177, .136, .29);
    const sole = block(kit.trim, .182, .034, .295);
    skinParts.push(arm, forearm, hand, shin);
    group.add(arm, sleeve, forearm, hand, thigh, shin, shoe, sole);
    return { side, arm, sleeve, forearm, hand, thigh, shin, shoe, sole };
  });
  const map = ballTexture();
  const ball = new Mesh(new SphereGeometry(BALL_RADIUS, 28, 16), new MeshStandardMaterial({
    map, roughness: .74,
  }));
  const hatBall = new Group();
  const dome = new Mesh(new SphereGeometry(.102, 18, 12), ball.material.clone());
  dome.material.color.setHex(0xceebff);
  dome.position.y = .276;
  hatBall.add(dome, block(0x39465b, .29, .046, .32, 0, .199, -.041));
  const hatDuck = new Group();
  hatDuck.add(block(0xffdb51, .33, .19, .30, 0, .251, .01),
    block(0xffdb51, .17, .16, .15, 0, .329, -.098),
    block(0xff803d, .135, .052, .091, 0, .299, -.201),
    block(0x4c3650, .026, .025, .017, -.05, .356, -.172),
    block(0x4c3650, .026, .025, .017, .05, .356, -.172));
  const cloud = new Group();
  cloud.add(block(0x81c7ed, .42, .064, .33, 0, .215, .014),
    block(0xe0f8ff, .46, .112, .31, 0, .285, .009),
    block(0xf3fbff, .16, .09, .26, -.13, .363, .013),
    block(0xf3fbff, .15, .12, .24, .12, .38, .01),
    block(0xffd780, .078, .13, .055, 0, .405, -.078));
  hatBall.visible = false;
  hatDuck.visible = false;
  cloud.visible = false;
  head.add(hatBall, hatDuck, cloud);
  group.add(body, ball);

  return {
    group,
    hideBall() { ball.visible = false; },
    choose(next: PlayableCoach) {
      if (next === person) return;
      person = next;
      const hasCharacterDetails = chooseDetails(person.id);
      humanFeatures.forEach(part => { part.visible = !hasCharacterDetails; });
      for (const part of skinParts) part.material = paint(person.skin);
      for (const part of [hairTop, hairBack, ...puffs, crest]) part.material = paint(person.hair);
      band.material = paint(person.band);
      band.visible = person.id !== 'rookie' && !hasCharacterDetails;
      puffs.forEach(puff => { puff.visible = person.id === 'sky'; });
      crest.visible = person.id === 'ace';
      visor.visible = visorLight.visible = person.id === 'bolt';
      pupParts.forEach(part => { part.visible = person.id === 'blue-pup'; });
      heroParts.forEach(part => { part.visible = person.id === 'night-hero'; });
      cadetParts.forEach(part => { part.visible = person.id === 'comet-cadet'; });
      builderHat.forEach(part => { part.visible = person.id === 'quarry-builder'; });
      hareEars.forEach(part => { part.visible = person.id === 'volt-hare'; });
      tideFin.visible = tideCollar.visible = person.id === 'tide-scout';
      [...foxEars, ...foxCheeks].forEach(part => { part.visible = person.id === 'clover-fox'; });
      hairTop.visible = person.id !== 'jordan-tribute' && !hasCharacterDetails;
      hairBack.visible = hairTop.visible;
      beard.visible = person.id === 'curry-tribute' || person.id === 'dame-tribute' || person.id === 'walton-tribute';
      beard.material = paint(person.hair);
    },
    wear(next: Jersey, gear: GearSelection, trimOverride?: number, numberOverride?: string) {
      const style = [next.id, gear.outfit?.id, gear.jersey?.id, gear.shorts?.id, gear.shoes?.id, gear.hat?.id, trimOverride, numberOverride].join('/');
      if (style === selectedStyle) return;
      selectedStyle = style;
      kit = next;
      const jersey = gear.jersey ?? gear.outfit;
      const bodyColor = jersey?.color ?? kit.body;
      const trimColor = trimOverride ?? jersey?.accent ?? kit.trim;
      const shorts = gear.shorts?.color ?? (gear.outfit ? 0x203d58 : kit.shorts);
      shirt.material = paint(bodyColor);
      trim.material = paint(trimColor);
      hips.material = paint(shorts);
      limbs.forEach(({ sleeve, thigh, shoe, sole }) => {
        sleeve.material = paint(bodyColor);
        thigh.material = paint(shorts);
        shoe.material = paint(gear.shoes?.color ?? cream);
        sole.material = paint(gear.shoes?.accent ?? trimColor);
      });
      print.material.map?.dispose();
      print.material.map = jerseyPrint({ ...kit, body: bodyColor, trim: trimColor, number: jersey?.mark ?? numberOverride ?? kit.number });
      hatBall.visible = gear.hat?.id === 'bounce-hat';
      hatDuck.visible = gear.hat?.id === 'duck-hat';
      cloud.visible = gear.hat?.id === 'cloud-crown';
    },
    draw(beat: number, pose: ReturnType<Training['poseAt']>) {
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
