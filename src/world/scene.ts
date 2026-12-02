import {
  AmbientLight, CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial,
  PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { ease } from '../animation/dribble.ts';
import { BEAT_SECONDS, TOTAL_BEATS } from '../content/rookie-forest.ts';
import { createCoach } from './coach.ts';
import { createForest, createGate } from './forest.ts';
import { block } from './geometry.ts';
import { createTargets } from './targets.ts';

export function createScene(canvas: HTMLCanvasElement, demo: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.background = new Color(0xc9e3c6);
  scene.fog = new Fog(0xc5dfba, 8, 43);
  const fill = new HemisphereLight(0xf4fff0, 0x766968, 1.70);
  const ambient = new AmbientLight(0xf8ead4, .28);
  const sun = new DirectionalLight(0xffefca, 2.02);
  sun.position.set(-7, 10, 3);
  scene.add(sun, fill, ambient);
  const camera = new PerspectiveCamera(39, 1, .08, 80);
  const demoCamera = new PerspectiveCamera(39, 1.32, .08, 20);
  demoCamera.position.set(0, 2.24, -3.58);
  demoCamera.lookAt(0, .89, 0);
  demoCamera.layers.set(1);
  const detailContext = demo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  const detail = detailContext && new WebGLRenderer({ canvas: demo, context: detailContext });
  if (detail) detail.outputColorSpace = SRGBColorSpace;
  const coach = createCoach();
  const forest = createForest();
  const targets = createTargets();
  const gate = createGate();
  const shadow = new Mesh(new CircleGeometry(.5, 32), new MeshBasicMaterial({
    color: 0x4d4230, transparent: true, opacity: .30, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.10, .65, 1);
  shadow.position.set(0, .008, -.04);
  scene.add(forest.group, targets.group, gate, shadow, coach.group);
  coach.group.traverse(object => object.layers.enable(1));
  [sun, fill, ambient, shadow].forEach(object => object.layers.enable(1));
  const demoCourt = block(0x658875, 12, .45, 12, 0, -.229, 0);
  demoCourt.layers.set(1);
  scene.add(demoCourt);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 7;
    const h = 3.6 + (i * 17 % 11) * .43;
    scene.add(block(i % 2 ? 0x89b9a0 : 0x99c5a8, 8, h, 4, x, h / 2 - .3, -30 - i % 3 * 3));
  }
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
    hasDetail() {
      return Boolean(detail && !detailContext.isContextLost());
    },
    draw(beat: number, reduced: boolean, setup: boolean) {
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
      const approach = ease((beat - 48) / 12);
      const lookUp = reduced ? 0 : approach;
      const fov = 39 + lookUp * 5;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.position.set(setup ? .68 : .26, (setup ? 3.15 : 3.58) + portraitOffset * .19, (setup ? 4.8 : 4.22) + portraitOffset);
      camera.lookAt(setup ? -.06 : 0, setup ? 1.27 : 1.06 + lookUp * .46, setup ? -1.1 : -.70 - lookUp * .68);
      const travel = reduced ? 0 : Math.min(beat, TOTAL_BEATS - 1) * BEAT_SECONDS * 2.04;
      forest.draw(travel);
      coach.draw(setup ? 4.22 : beat);
      gate.visible = setup || (!reduced && beat >= 49) || beat >= TOTAL_BEATS - 4;
      gate.position.z = setup ? -9.4 : reduced ? -3.7 : -23 + approach * 19.3;
      gate.scale.setScalar(reduced && !setup ? .70 : 1);
      targets.draw(beat, reduced, setup);
      if (detail && !detailContext.isContextLost() && demo.clientWidth && demo.clientHeight) {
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
