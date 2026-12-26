import { Group, Mesh, MeshBasicMaterial, OctahedronGeometry, RingGeometry } from 'three';
import { clamp, ease } from '../animation/dribble.ts';
import type { Bounce } from '../animation/dribble.ts';
import type { Theme } from './forest.ts';
import { block } from './geometry.ts';

function beetle() {
  const bug = new Group();
  bug.add(block(0x34294e, .30, .092, .28, 0, .058, 0));
  for (const side of [-1, 1]) {
    bug.add(block(0x9a67ce, .155, .12, .315, side * .082, .125, -.02));
    bug.add(block(0xc78bf2, .108, .031, .23, side * .082, .199, -.02));
    for (const z of [-.11, 0, .11]) {
      bug.add(block(0x4d365e, .105, .034, .033, side * .181, .039, z));
    }
    bug.add(block(0xffe282, .041, .038, .025, side * .058, .094, .226));
  }
  bug.add(block(0x4a385c, .203, .122, .119, 0, .072, .172));
  return bug;
}

function crystal(color: number) {
  const target = new Group();
  const gem = new Mesh(new OctahedronGeometry(.15), new MeshBasicMaterial({ color }));
  gem.scale.y = 1.24;
  gem.position.y = .18;
  target.add(block(0x625572, .35, .07, .35, 0, .028), gem);
  return target;
}

export function createTargets(theme: Theme) {
  const group = new Group();
  const canyon = theme === 'canyon';
  const summit = theme === 'summit';
  const makeTarget = theme === 'forest' ? beetle : () => crystal(summit ? 0xffc776 : 0x7befeb);
  const bugs = Array.from({ length: 3 }, () => makeTarget());
  const preview = makeTarget();
  preview.position.set(canyon ? .78 : -.78, 0, -2.1);
  preview.scale.setScalar(1.5);
  const ringMaterial = new MeshBasicMaterial({ color: 0xffdc82, transparent: true, opacity: .7, depthWrite: false });
  const ring = new Mesh(new RingGeometry(.159, .18, 28), ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  const burst = new Group();
  const sparks = Array.from({ length: 10 }, (_, i) => block(i % 3 ? (canyon ? 0x9ef4f4 : 0xffd279) : 0xe0afff, 1, 1, 1));
  burst.add(...sparks);
  group.add(preview, ...bugs, ring, burst);

  return {
    group,
    draw(beat: number, bounces: Bounce[], reduced: boolean, setup: boolean, plain = false) {
      preview.visible = setup && !plain;
      let upcoming = setup ? [] : bounces.filter(b => b.contactBeat > beat && b.contactBeat - beat < (reduced ? .85 : 2.8));
      if (upcoming.length > bugs.length) upcoming = upcoming.slice(0, bugs.length);
      bugs.forEach((bug, i) => {
        const bounce = upcoming[i];
        bug.visible = Boolean(bounce) && !plain;
        if (!bounce) return;
        const remaining = bounce.contactBeat - beat;
        const [x, , z] = bounce.position;
        bug.position.set(x, 0, z - (reduced ? 0 : remaining * 2.6));
        bug.scale.setScalar(reduced ? 1 : .82 + .18 * ease(1 - remaining / 2.8));
      });
      const last = setup ? undefined : bounces.find(b => beat >= b.contactBeat && beat - b.contactBeat < .46);
      ring.visible = Boolean(upcoming[0] || last);
      burst.visible = Boolean(last) && !reduced && !plain;
      if (last && burst.visible) {
        const phase = (beat - last.contactBeat) / .46;
        const [x, , z] = last.position;
        burst.position.set(x, .02, z);
        sparks.forEach((spark, i) => {
          const angle = i * (Math.PI * 2 / sparks.length);
          const distance = phase * (.27 + i % 3 * .05);
          spark.position.set(distance * Math.cos(angle), Math.sin(phase * Math.PI) * (.09 + i % 4 * .05), distance * Math.sin(angle));
          spark.rotation.set(phase * 2 + i, i, phase * 1.7);
          spark.scale.setScalar(.07 * (1 - phase));
        });
      }
      const contact = last ?? upcoming[0];
      if (contact) {
        const [x, , z] = contact.position;
        const phase = last ? clamp((beat - last.contactBeat) / .46) : 0;
        ring.position.set(x, .012, z);
        ring.scale.setScalar(reduced ? 1 : 1 + .67 * phase);
        ringMaterial.opacity = last ? .95 - .8 * phase : .75;
      }
    },
  };
}
