import {
  AmbientLight, BufferGeometry, CircleGeometry, Color, ConeGeometry, DirectionalLight, Float32BufferAttribute, Fog, HemisphereLight,
  LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  PerspectiveCamera, RingGeometry, Scene, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { coneMarker, curlPassSource, ease, hoopPoint, partnerHandZ, passWallTarget, wallPoint } from '../animation/dribble.ts';
import type { Point, Training } from '../animation/dribble.ts';
import { isDirectionalDrill, lessonAt, passTiming } from '../content/levels.ts';
import type { Level } from '../content/levels.ts';
import { jerseys } from '../content/jerseys.ts';
import { createCoach } from './coach.ts';
import { createTrail, createGate } from './forest.ts';
import { block } from './geometry.ts';
import { createTargets } from './targets.ts';
import { createCourt } from './courts.ts';
import type { Court } from './courts.ts';

export function createScene(canvas: HTMLCanvasElement, demo: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const sky = new Color();
  scene.background = sky;
  const fog = new Fog(0xc5dfba, 8, 43);
  scene.fog = fog;
  const fill = new HemisphereLight(0xf4fff0, 0x766968, 1.70);
  const ambient = new AmbientLight(0xf8ead4, .28);
  const sun = new DirectionalLight(0xffefca, 2.02);
  sun.position.set(-7, 10, 3);
  scene.add(sun, fill, ambient);
  const camera = new PerspectiveCamera(39, 1, .08, 80);
  const demoCamera = new PerspectiveCamera(39, 1.32, .08, 20);
  demoCamera.layers.set(1);
  const detailContext = demo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  const detail = detailContext && new WebGLRenderer({ canvas: demo, context: detailContext });
  if (detail) detail.outputColorSpace = SRGBColorSpace;
  const coach = createCoach();
  const receiver = createCoach();
  receiver.hideBall();
  receiver.wear(jerseys[1], {});
  const themes = ['forest', 'canyon', 'summit', 'harbor', 'rooftop', 'garden', 'neon'] as const;
  const skies = [0xc9e3c6, 0xf2bdab, 0x958dc8, 0xb9e2e0, 0xd599ae, 0xe1e8b6, 0x646088];
  const worlds: ReturnType<typeof createWorld>[] = [];
  function createWorld(theme: typeof themes[number]) {
    const trail = createTrail(theme);
    const targets = createTargets(theme);
    const gate = createGate(theme);
    const horizon = Array.from({ length: 9 }, (_, i) => {
      const h = 3.6 + (i * 17 % 11) * .43;
      const colors = theme === 'neon' ? [0x47406d, 0x4c4d76] : theme === 'garden' ? [0x9db47a, 0xadbf80]
        : theme === 'rooftop' ? [0x776986, 0x67597a] : theme === 'harbor' ? [0x74b8b7, 0x89c5bc]
        : theme === 'summit' ? [0x7f78a4, 0x606d97] : theme === 'canyon' ? [0xc190a3, 0xb68298] : [0x99c5a8, 0x89b9a0];
      return block(colors[i % 2], 8, h, 4, (i - 4) * 7, h / 2 - .3, -30 - i % 3 * 3);
    });
    const objects = [trail.group, targets.group, gate, ...horizon];
    scene.add(...objects);
    return { trail, targets, gate, objects };
  }
  const landingPad = new Mesh(new RingGeometry(.18, .215, 4, 1, Math.PI / 4), new MeshBasicMaterial({ color: 0xffda82 }));
  landingPad.rotation.x = -Math.PI / 2;
  landingPad.scale.y = 1.48;
  const bouncePads = [
    new Mesh(new RingGeometry(.11, .215, 4, 1, Math.PI / 4), new MeshBasicMaterial({
      color: 0xffd76c, transparent: true, depthWrite: false,
    })),
    new Mesh(new RingGeometry(.11, .17, 28), new MeshBasicMaterial({
      color: 0x90f3e4, transparent: true, depthWrite: false,
    })),
  ];
  for (const pad of bouncePads) {
    pad.rotation.x = -Math.PI / 2;
    pad.layers.enable(1);
  }
  const practiceCourt = block(0xb1a0b7, 2.13, .014, 2.63, 0, -.007, -.49);
  const courtLines = [-1, 1].map(side => block(0x816d93, .026, .01, 2.48, side * 1.02, .002, -.49));
  const gymCoat = new MeshBasicMaterial({ color: 0xffe28b });
  const jumpPads = [-1, 1].map(() => {
    const pad = new Mesh(new RingGeometry(.18, .215, 4, 1, Math.PI / 4), gymCoat);
    pad.rotation.x = -Math.PI / 2;
    pad.scale.y = 1.46;
    pad.layers.enable(1);
    return pad;
  });
  const gym = [
    block(0x4e586b, 80, .24, 80, 0, -.155, 0),
    block(0xb7986d, 5.6, .06, 8.7, 0, -.03, -1),
    block(0xf4dfaa, 5.4, .004, .035, 0, .002, -5.15),
    block(0xf4dfaa, 5.4, .004, .035, 0, .002, 3.15),
    ...[-1, 1].map(side => block(0xf4dfaa, .035, .004, 8.30, side * 2.69, .002, -1)),
  ];
  const rim = new Mesh(new TorusGeometry(.24, .03, 8, 24), new MeshBasicMaterial({ color: 0xf5824d }));
  rim.position.set(1.7, 1.94, -3.15);
  rim.rotation.x = -Math.PI / 2;
  const basket = [rim, block(0xbfc8d5, .83, .53, .08, 1.7, 2.19, -3.43),
    block(0x495870, .12, 2.34, .13, 1.7, 1.17, -3.61)];
  const shotRim = new Mesh(new TorusGeometry(.24, .039, 8, 32), new MeshBasicMaterial({ color: 0xfc8651 }));
  shotRim.position.set(...hoopPoint);
  shotRim.rotation.x = -Math.PI / 2;
  const cords = [];
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const next = angle + Math.PI / 12;
    cords.push(.232 * Math.cos(angle), -.035, .232 * Math.sin(angle),
      .158 * Math.cos(next), -.272, .158 * Math.sin(next),
      .158 * Math.cos(next), -.272, .158 * Math.sin(next),
      .232 * Math.cos(angle + Math.PI / 6), -.035, .232 * Math.sin(angle + Math.PI / 6));
  }
  const net = new LineSegments(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(cords, 3)),
    new LineBasicMaterial({ color: 0xffefe2 }));
  net.position.set(...hoopPoint);
  const shootingHoop = [shotRim, net,
    block(0xf2e5dc, 1.22, .66, .072, hoopPoint[0], 2.43, -2.98),
    block(0x425974, .43, .29, .076, hoopPoint[0], 2.38, -2.935),
    block(0x3d5d70, .14, 2.76, .15, hoopPoint[0], 1.38, -3.13),
  ];
  const wallMark = new Mesh(new RingGeometry(.20, .267, 24), new MeshBasicMaterial({ color: 0xffbd61 }));
  wallMark.position.set(wallPoint[0], wallPoint[1], -2.801);
  const shootingWall = [wallMark, block(0xc4b8cf, 2.96, 2.65, .14, .22, 1.325, -2.88),
    block(0xe9ddeb, 2.96, .04, .155, .22, .10, -2.88)];
  const passMark = new Mesh(new RingGeometry(.14, .19, 24), new MeshBasicMaterial({ color: 0xffcd68 }));
  passMark.position.set(passWallTarget[0], passWallTarget[1], -2.801);
  const passFloorMark = new Mesh(new RingGeometry(.17, .22, 24), new MeshBasicMaterial({ color: 0xffcd68 }));
  passFloorMark.rotation.x = -Math.PI / 2;
  const practiceCone = new Mesh(new ConeGeometry(.15, .41, 16), new MeshBasicMaterial({ color: 0xf48943 }));
  practiceCone.position.set(coneMarker[0], .235, coneMarker[2]);
  const coneBase = block(0x984f36, .34, .04, .34, coneMarker[0], .02, coneMarker[2]);
  const secondCone = practiceCone.clone();
  const secondBase = coneBase.clone();
  const lineMarker = block(0xffb35b, .20, .018, .22, -.96, .014, coneMarker[2]);
  const shotCourt = block(0xbda072, 3.2, .016, 4.25, 0, -.008, -.95);
  const shadow = new Mesh(new CircleGeometry(.5, 32), new MeshBasicMaterial({
    color: 0x4d4230, transparent: true, opacity: .30, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.10, .65, 1);
  shadow.position.set(0, .008, -.04);
  scene.add(shadow, coach.group, landingPad, practiceCourt, ...courtLines, ...bouncePads, ...jumpPads, ...gym, ...basket,
    ...shootingHoop, ...shootingWall, shotCourt, passMark, passFloorMark, receiver.group,
    practiceCone, coneBase, secondCone, secondBase, lineMarker);
  [practiceCone, coneBase, secondCone, secondBase, lineMarker].forEach(object => object.layers.enable(1));
  coach.group.traverse(object => object.layers.enable(1));
  receiver.group.traverse(object => object.layers.enable(1));
  passMark.layers.enable(1);
  passFloorMark.layers.enable(1);
  [sun, fill, ambient, shadow].forEach(object => object.layers.enable(1));
  const demoCourt = block(0x658875, 12, .45, 12, 0, -.229, 0);
  demoCourt.layers.set(1);
  scene.add(demoCourt);
  let previousLevel: Level | undefined;
  let previousCourt: Court | undefined;
  const courts: Partial<Record<'cove' | 'stage', ReturnType<typeof createCourt>>> = {};
  let width = 0;
  let height = 0;
  let pixelRatio = 0;
  let lastDraw = 0;
  let slowFrames = 0;
  let quality = 1;
  let detailWidth = 0;
  let detailHeight = 0;
  let detailRatio = 0;

  return {
    portrait(target: HTMLCanvasElement, back: boolean) {
      const portrait = new PerspectiveCamera(36, target.width / target.height, .08, 30);
      portrait.layers.set(1);
      portrait.position.set(back ? .72 : -.72, 1.35, back ? 3.65 : -3.65);
      portrait.lookAt(0, 1.0, 0);
      renderer.render(scene, portrait);
      target.getContext('2d')?.drawImage(canvas, 0, 0, target.width, target.height);
    },
    wear: coach.wear,
    chooseCoach: coach.choose,
    hasDetail() {
      return Boolean(detail && !detailContext.isContextLost());
    },
    draw(level: Level, training: Training, beat: number, reduced: boolean, setup: boolean, court: Court) {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (!nextWidth || !nextHeight) return;
      const now = performance.now();
      const interval = now - lastDraw;
      lastDraw = now;
      if (!setup && quality === 1) {
        if (interval > 38 && interval < 160) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 2);
        if (slowFrames >= 9) quality = .66;
      }
      const nextRatio = quality * Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(1_250_000 / (nextWidth * nextHeight)));
      if (width !== nextWidth || height !== nextHeight || pixelRatio !== nextRatio) {
        width = nextWidth;
        height = nextHeight;
        pixelRatio = nextRatio;
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const portraitOffset = Math.max(0, .95 - camera.aspect) * 1.45;
      const isCanyon = level.id === 'canyon';
      const worldIndex = Math.max(0, themes.findIndex(theme => theme === level.id));
      const { trail, targets, gate } = worlds[worldIndex] ??= createWorld(themes[worldIndex]);
      if (previousLevel !== level || previousCourt !== court) {
        previousLevel = level;
        previousCourt = court;
        if (court !== 'classic' && !courts[court]) {
          const model = createCourt(court);
          courts[court] = model;
          scene.add(model.root);
        }
        for (const [name, model] of Object.entries(courts)) model.root.visible = name === court;
        worlds.forEach((world, i) => world.objects.forEach(object => { object.visible = court === 'classic' && !level.practice && i === worldIndex; }));
        targets.group.visible = true;
        gym.forEach(object => { object.visible = court === 'classic' && Boolean(level.practice); });
        basket.forEach(object => { object.visible = level.id === 'fakes'; });
        shotCourt.visible = Boolean(level.shooting && !level.practice);
        practiceCourt.visible = isCanyon;
        courtLines.forEach(line => { line.visible = isCanyon; });
        const horizonColor = court === 'classic' ? (level.practice ? 0x9faabd : skies[worldIndex]) : courts[court]!.sky;
        sky.setHex(horizonColor);
        fog.color.setHex(horizonColor);
      }
      const wallPass = level.passing === 'wallBounce';
      const curl = level.id === 'coneCurlShot';
      const gates = level.id === 'coneGates';
      const coneLesson = (level.id === 'coneShot' || curl || gates) && !training.wall;
      practiceCone.visible = coneBase.visible = coneLesson;
      practiceCone.position.x = coneBase.position.x = gates ? -.96 : coneMarker[0];
      secondCone.visible = secondBase.visible = gates;
      secondCone.position.x = secondBase.position.x = .96;
      lineMarker.visible = level.id === 'coneLine';
      const partnerPass = !!level.passing && !wallPass;
      shootingWall.forEach(object => { object.visible = Boolean(level.shooting && training.wall) || (wallPass && object !== wallMark); });
      shootingWall.slice(1).forEach(object => wallPass ? object.layers.enable(1) : object.layers.disable(1));
      passMark.visible = wallPass;
      receiver.group.visible = partnerPass || curl;
      shootingHoop.forEach(object => { object.visible = Boolean(level.shooting && !training.wall); });
      const shotLit = !setup && training.shots.some(at => beat >= at && beat < at + .75);
      shotRim.material.color.setHex(shotLit ? 0xf9df8b : 0xfc8651);
      wallMark.material.color.setHex(shotLit ? 0xacffb4 : 0xffbd61);
      const approach = ease((beat - level.totalBeats + 12) / 12);
      const lookUp = reduced || level.practice ? 0 : approach;
      const { section, local } = lessonAt(level, beat);
      const hand = section.hand ?? 1;
      passFloorMark.visible = wallPass || level.passing === 'oneHandPass';
      passFloorMark.position.set(level.passing === 'oneHandPass' ? hand * .10 : 0, .012, -2.03);
      const fakeAngle = !reduced && !setup && section.skill === 'fakePass'
        ? -(section.hand ?? 1) * 1.45 * ease(local / (.28 * section.beats)) * ease((section.beats - local) / (.43 * section.beats))
        : 0;
      const fov = 39 + lookUp * 5;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.position.set(level.passing || coneLesson ? 1.63 : setup ? .68 : .26 + fakeAngle, (setup ? 3.15 : 3.58) + portraitOffset * .19, (setup ? 4.8 : 4.22) + portraitOffset);
      const targetHeight = (setup ? 1.27 : 1.06 + lookUp * .46) + (level.shooting ? .22 : 0);
      camera.lookAt(setup ? -.06 : 0, targetHeight, level.passing ? -1.18 : setup ? -1.1 : -.70 - lookUp * .68);
      const travel = reduced || level.practice ? 0 : Math.min(beat, level.totalBeats - 1) * level.beatSeconds * 2.04;
      if (court === 'classic') trail.draw(travel);
      else courts[court]!.draw(travel);
      const coachBeat = setup ? 4.22 : beat;
      const pose = training.poseAt(coachBeat);
      coach.draw(coachBeat, pose);
      if (curl) {
        const [x, y, z] = curlPassSource;
        const extension = section.skill === 'coneReceive' ? ease((local - .2) / .65) * (1 - ease((local - 1) / .75)) : 0;
        receiver.draw(beat, { ...pose, hands: [[x - .13 * extension, y, z - .105], [x - .13 * extension, y, z + .105]],
          hips: [x + .39, .884, z], lean: [0, Math.PI / 2, 0],
          feet: [[x + .42, .122, z + .26], [x + .42, .122, z - .26]] });
      } else if (partnerPass) {
        const y = level.passing === 'oneHandPass' ? .98 : 1.27;
        const { arrive, sendBack } = passTiming(section);
        const catchBall = section.skill === 'passPlay' ? ease((local - arrive + .6) / .6) * (1 - ease((local - sendBack) / .6)) : 0;
        const hands = [-1, 1].map((side): Point => [side * (.19 - .061 * catchBall), y - .10 * (1 - catchBall), partnerHandZ - .19 + .155 * catchBall]);
        receiver.draw(beat, { ...pose, hands, hips: [0, .884, -3.03], lean: [0, Math.PI, 0],
          feet: [[.26, .122, -3.10], [-.26, .122, -3.10]] });
      }
      shadow.position.set(pose.hips[0], .008, pose.hips[2]);
      landingPad.visible = Boolean(pose.landing);
      if (pose.landing) landingPad.position.set(pose.landing[0], .018, pose.landing[2] - .066);
      bouncePads.forEach((pad, i) => {
        pad.visible = Boolean(pose.placement);
        if (!pose.placement) return;
        const [x, , z] = pose.placement.points[i];
        pad.position.set(x, .016, z);
        pad.material.opacity = i === pose.placement.active ? .96 : .33;
      });
      jumpPads.forEach((pad, i) => {
        pad.visible = Boolean(pose.jumpPads);
        if (!pose.jumpPads) return;
        const [x, , z] = pose.jumpPads[i];
        pad.position.set(x, .017, z - .066);
      });
      gymCoat.color.setHex(pose.landed ? 0xa0f3c2 : 0xffe28b);
      gate.visible = !level.practice && !level.shooting && (setup || (!reduced && beat >= level.totalBeats - 11) || beat >= level.totalBeats - 4);
      gate.position.z = setup ? -9.4 : reduced ? -3.7 : -23 + approach * 19.3;
      gate.scale.setScalar(reduced && !setup ? .70 : 1);
      targets.draw(beat, training.bounces, reduced, setup, level.practice);
      if (detail && !detailContext.isContextLost() && demo.clientWidth && demo.clientHeight) {
        if (level.passing) {
          demoCamera.position.set((section.hand ?? 1) * 4.32, 1.88, .55);
          demoCamera.lookAt(0, 1, -1.22);
        } else if (section.trick) {
          demoCamera.position.set((section.hand ?? 1) * 2.62, 1.72, 2.94);
          demoCamera.lookAt(0, .73, 0);
        } else if (isDirectionalDrill(section.skill)) {
          demoCamera.position.set((section.hand ?? 1) * 3.58, 2.13, -.48);
          demoCamera.lookAt(0, .82, -.40);
        } else {
          demoCamera.position.set(0, 2.24, -3.58);
          demoCamera.lookAt(0, .89, 0);
        }
        const w = demo.clientWidth;
        const h = demo.clientHeight;
        if (w !== detailWidth || h !== detailHeight || detailRatio !== pixelRatio) {
          detailWidth = w;
          detailHeight = h;
          detailRatio = pixelRatio;
          detail.setPixelRatio(detailRatio);
          detail.setSize(w, h, false);
          demoCamera.aspect = w / h;
          demoCamera.updateProjectionMatrix();
        }
        detail.render(scene, demoCamera);
      }
      renderer.render(scene, camera);
    },
  };
}
