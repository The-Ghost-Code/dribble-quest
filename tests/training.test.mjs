import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canyon, cueFor, drivePractice, fakes, forest, formPractice, garden, harbor, jumpStop, lessonAt, neon, nextAdventure, rooftop, summit, wallPractice } from '../src/content/levels.ts';
import { BALL_RADIUS, bouncePosition, createTraining, hoopPoint, wallPoint } from '../src/animation/dribble.ts';
import { SessionClock } from '../src/core/clock.ts';
import { Rewards } from '../src/core/rewards.ts';
import { gear } from '../src/content/shop.ts';
import { defaultWorldRules, freeThrowWinners, newCourtGame, newFreeThrowGame, recordCourtShot, worldRoute } from '../src/core/court-games.ts';

test('Free throws count every attempt and wait for everyone to finish before naming winners', () => {
  for (const limit of [10, 25, 50]) {
    let game = newFreeThrowGame(['A', 'B', 'C'], limit);
    for (const [player, score] of [limit - 1, limit, limit].entries()) {
      for (let shot = 0; shot < limit; shot++) {
        assert.equal(game.turn, player);
        assert.equal(game.attempts, shot);
        assert.deepEqual(freeThrowWinners(game), []);
        game = recordCourtShot(game, shot < score);
      }
    }
    assert.deepEqual(game.makes, [limit - 1, limit, limit]);
    assert.deepEqual(freeThrowWinners(game), [1, 2]);
    assert.equal(recordCourtShot(game, true), game);
  }
  let solo = newFreeThrowGame(['A'], 5);
  for (let i = 0; i < 5; i++) solo = recordCourtShot(solo, false);
  assert.deepEqual(solo.makes, [0]);
  assert.deepEqual(freeThrowWinners(solo), [0]);
});

test('Around the World keeps each shooter’s spot on a miss, including old saves', () => {
  let game = newCourtGame('world', ['A', 'B']);
  delete game.rules;
  game = recordCourtShot(game, true);
  game = recordCourtShot(game, false);
  assert.equal(game.turn, 1);
  game = recordCourtShot(game, false);
  assert.equal(game.turn, 0);
  assert.deepEqual(game.makes, [1, 0]);
  for (let i = 0; i < 4; i++) game = recordCourtShot(game, true);
  assert.equal(game.winner, 0);
});

test('Around the World retries, resets only the shooter and returns without repeating the turn', () => {
  const rules = { ...defaultWorldRules, distance: '3', layIns: true, returnTrip: true, retry: true };
  assert.deepEqual(worldRoute(rules), ['Left lay-in', 'Left corner', 'Left diagonal', 'Middle',
    'Right diagonal', 'Right corner', 'Right lay-in', 'Right corner', 'Right diagonal', 'Middle',
    'Left diagonal', 'Left corner', 'Left lay-in']);
  let game = newCourtGame('world', ['A', 'B'], rules);
  game = recordCourtShot(game, true);
  game = recordCourtShot(game, false);
  assert.equal(game.secondTry, true);
  assert.equal(game.turn, 0);
  game = recordCourtShot(game, true);
  assert.equal(game.secondTry, false);
  assert.deepEqual(game.makes, [2, 0]);
  game = recordCourtShot(recordCourtShot(game, false), false);
  assert.equal(game.turn, 1);
  assert.deepEqual(game.makes, [0, 0]);
  for (let i = 0; i < 12; i++) game = recordCourtShot(game, true);
  assert.equal(game.winner, null);
  assert.equal(recordCourtShot(game, true).winner, 1);
});

const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));
const { bounces, poseAt } = createTraining(forest, false);
const { segments, totalBeats: TOTAL_BEATS } = forest;

test('Eyes Up builds a steady bounce on each side before showing a number', async () => {
  const { lookUp } = await import('../src/content/levels.ts');
  const training = createTraining(lookUp, false);
  const cards = lookUp.segments.filter(section => section.signal);
  assert.deepEqual(cards.map(part => part.skill), ['right', 'right', 'left', 'left']);
  assert.equal(new Set(cards.map(part => part.signal)).size, 4);
  assert.equal(training.bounces.length, 24);
  for (const part of cards) {
    const contacts = training.bounces.filter(b => b.start >= part.start && b.start < part.start + part.beats);
    assert.equal(contacts.length, 4);
    assert.ok(contacts.every(b => b.to === (part.skill === 'right' ? 1 : -1)));
  }
  for (const part of lookUp.segments.slice(1)) {
    assert.ok(distance(training.poseAt(part.start - .0001).ball, training.poseAt(part.start).ball) < .001);
  }
  assert.equal(nextAdventure(lookUp), forest);
});

test('The setter owns the spot until the last copy, including retries and proof shots', async () => {
  const { newShotGame, chooseSpot, recordShot } = await import('../src/core/shot-game.ts');
  const spot = { x: 73, y: 125 };
  let game = chooseSpot(newShotGame('PIG', ['A', 'B', 'C'], 'retry'), spot);
  const missed = recordShot(game, false);
  assert.equal(missed.spot, undefined);
  assert.deepEqual(missed.lastShot, { spot, made: false });
  assert.equal(missed.setter, 1);
  game = recordShot(game, true);
  assert.equal(chooseSpot(game, { x: 400, y: 304 }), game);
  assert.equal(game.spot, spot);
  game = recordShot(game, true);
  assert.equal(game.shooter, 2);
  assert.equal(game.spot, spot);
  assert.equal(recordShot(game, false).spot, undefined);
  for (const rule of ['retry', 'prove']) {
    const lastLetter = { ...newShotGame('GO', ['A', 'B'], rule), letters: [0, 1] };
    const match = recordShot(chooseSpot(lastLetter, spot), true);
    const extra = recordShot(match, false);
    assert.equal(extra.phase, rule);
    assert.equal(extra.spot, spot);
    assert.equal(chooseSpot(extra), extra);
    assert.equal(recordShot(extra, rule === 'prove').spot, undefined);
  }
});

test('Shot games resolve the final letter according to the chosen rule', async () => {
  const { newShotGame, recordShot } = await import('../src/core/shot-game.ts');
  for (const rule of ['prove', 'retry', 'straight']) {
    let game = newShotGame('GO', ['Grandpa', 'Rocket'], rule);
    for (const made of [true, false, true, false]) game = recordShot(game, made);
    if (rule === 'straight') assert.equal(game.winner, 0);
    else {
      assert.equal(game.phase, rule);
      assert.deepEqual(game.letters, [0, 1]);
      assert.equal(recordShot(game, rule === 'prove').winner, 0);
      assert.equal(recordShot(game, rule !== 'prove').winner, null);
    }
  }
});

test('Around the World advances spots and Bump rotates and eliminates in order', async () => {
  const { newCourtGame, recordCourtShot } = await import('../src/core/court-games.ts');
  let world = newCourtGame('world', ['Rocket', 'Grandpa']);
  world = recordCourtShot(world, true);
  assert.equal(world.turn, 0);
  world = recordCourtShot(world, false);
  assert.deepEqual(world.makes, [1, 0]);
  assert.equal(world.turn, 1);
  for (let i = 0; i < 5; i++) world = recordCourtShot(world, true);
  assert.equal(world.winner, 1);
  let bump = newCourtGame('bump', ['Rocket', 'Grandpa', 'Fox']);
  assert.equal(recordCourtShot(bump, false, 1), bump);
  bump = recordCourtShot(bump, true, 0);
  assert.deepEqual(bump.order, [1, 2, 0]);
  bump = recordCourtShot(bump, true, 1);
  assert.deepEqual(bump.order, [0, 2]);
  bump = recordCourtShot(bump, true, 1);
  assert.equal(bump.winner, 2);
});

test('Trick lessons model both sides slowly before four practice reps', async () => {
  const { between, behind } = await import('../src/content/levels.ts');
  for (const lesson of [between, behind]) {
    const training = createTraining(lesson, false);
    assert.equal(training.bounces.length, 6);
    assert.deepEqual(training.bounces.map(rep => rep.from), [1, -1, 1, -1, 1, -1]);
    assert.ok(training.bounces[0].halfFlightSeconds > training.bounces[2].halfFlightSeconds);
    for (const rep of training.bounces) {
      const contact = training.poseAt(rep.contactBeat);
      assert.deepEqual(contact.ball, [0, BALL_RADIUS, lesson.id === 'between' ? -.06 : .56]);
      assert.equal(rep.to, -rep.from);
      assert.deepEqual(training.poseAt(rep.start).feet, contact.feet);
      if (lesson.id === 'between') {
        const [left, right] = contact.feet;
        assert.equal(Math.sign(right[2] - left[2]), rep.from);
        assert.equal(Math.sign(rep.receive[2] - rep.release[2]), 1);
      } else {
        assert.ok(rep.release[2] > .3 && rep.receive[2] > .3);
      }
    }
    for (const part of lesson.segments.slice(1)) {
      const prior = training.poseAt(part.start - .0001);
      const next = training.poseAt(part.start);
      assert.ok(distance(prior.ball, next.ball) < .002);
      assert.ok(prior.feet.every((foot, i) => distance(foot, next.feet[i]) < .002));
    }
  }
});

test('Passing lessons hold the right starting positions and bounce only when intended', async () => {
  const { wallBounce, chestPass, overheadPass, oneHandPass, passTiming } = await import('../src/content/levels.ts');
  for (const level of [wallBounce, chestPass, overheadPass, oneHandPass]) {
    const training = createTraining(level, false);
    const passes = level.segments.filter(part => part.skill === 'passPlay');
    assert.equal(passes.filter(part => !part.watch).length, 4);
    assert.ok(passes[0].watch);
    assert.ok(passTiming(passes[0]).travel > passTiming(passes.at(-1)).travel);
    const setup = training.poseAt(passes[0].start);
    if (level === overheadPass) assert.ok(setup.ball[1] > 1.6);
    if (level === chestPass) assert.ok(setup.ball[1] > 1.2 && setup.ball[1] < 1.4);
    if (level === oneHandPass) assert.deepEqual(passes.map(part => Math.sign(training.poseAt(part.start).ball[0])), [1, -1, 1, -1, 1, -1]);
    assert.equal(training.passImpacts.length, level === wallBounce ? 10 : level === oneHandPass ? 6 : 0);
    for (const contact of training.passImpacts) assert.ok(Math.abs(training.poseAt(contact).ball[1] - BALL_RADIUS) < .001);
    for (const part of level.segments.slice(1)) {
      const before = training.poseAt(part.start - .0001);
      const after = training.poseAt(part.start);
      assert.ok(distance(before.ball, after.ball) < .002);
      assert.ok(before.hands.every((hand, i) => distance(hand, after.hands[i]) < .002));
    }
  }
});

test('Cone lesson mirrors the route and gathers before each shot', async () => {
  const { coneShot } = await import('../src/content/levels.ts');
  const { coneMarker } = await import('../src/animation/dribble.ts');
  const model = createTraining(coneShot, false);
  const indoor = createTraining(coneShot, false, true);
  const reps = coneShot.segments.filter(part => part.skill === 'coneDrive');
  assert.deepEqual(reps.map(part => part.hand), [1, -1, 1, -1]);
  assert.equal(model.shots.length, 4);
  for (const rep of reps) {
    const middle = model.poseAt(rep.start + rep.beats / 2);
    assert.ok(middle.hips[0] * rep.hand > .55);
    assert.deepEqual(indoor.poseAt(rep.start).feet, indoor.poseAt(rep.start + rep.beats / 2).feet);
    const gather = lessonAt(coneShot, rep.start + rep.beats).section;
    assert.equal(gather.skill, 'gather');
    assert.equal(lessonAt(coneShot, gather.start + gather.beats).section.skill, 'shoot');
    for (let b = 0; b < rep.beats; b += .02) {
      const feet = model.poseAt(rep.start + b).feet;
      assert.ok(feet.every(([x, , z]) => Math.hypot(x - coneMarker[0], z - coneMarker[2]) > .20));
    }
  }
  for (const part of coneShot.segments.slice(1)) {
    assert.ok(distance(model.poseAt(part.start - .0001).ball, model.poseAt(part.start).ball) < .003, part.skill);
  }
});

test('Advanced cone lessons demonstrate both sides with continuous returns and catches', async () => {
  const { coneLine, coneGates, coneCurlShot } = await import('../src/content/levels.ts');
  const { curlPassSource } = await import('../src/animation/dribble.ts');
  for (const level of [coneLine, coneGates, coneCurlShot]) {
    const model = createTraining(level, false);
    for (const part of level.segments.slice(1)) {
      assert.ok(distance(model.poseAt(part.start - .0001).ball, model.poseAt(part.start).ball) < .004, level.id + ' ' + part.skill);
    }
    if (level === coneCurlShot) {
      const catches = level.segments.filter(part => part.skill === 'coneReceive');
      assert.equal(model.bounces.length, 0);
      assert.equal(model.shots.length, 4);
      assert.deepEqual(catches.map(part => part.hand), [1, -1, 1, -1]);
      for (const part of catches) {
        assert.deepEqual(model.poseAt(part.start).ball, curlPassSource);
        assert.ok(distance(model.poseAt(part.start + part.beats).ball, curlPassSource) > 1);
        assert.equal(lessonAt(level, part.start + part.beats).section.skill, 'shoot');
      }
    } else if (level === coneLine) {
      const turn = level.segments.find(part => part.skill === 'coneTurn');
      const back = level.segments.find(part => part.skill === 'coneBack');
      assert.equal(model.poseAt(back.start).lean[1], Math.PI);
      assert.ok(model.poseAt(back.start + back.beats).hips[2] > model.poseAt(turn.start).hips[2] + 1.3);
    }
  }
});

test('Rookie Forest is an uninterrupted 36-second routine with previews', () => {
  assert.equal(forest.duration, 36);
  assert.equal(TOTAL_BEATS, 60);
  assert.equal(forest.beatSeconds, .6);
  assert.deepEqual(segments.map(part => part.skill), ['ready', 'left', 'pass', 'right', 'demo', 'cross', 'finish']);
  segments.forEach((section, i) => {
    assert.equal(lessonAt(forest, section.start).section, section);
    if (i > 0) assert.equal(lessonAt(forest, section.start - 2).next, section);
    assert.equal(section.start + section.beats, segments[i + 1]?.start ?? TOTAL_BEATS);
  });
  assert.equal(lessonAt(forest, TOTAL_BEATS).section.skill, 'finish');
});

test('Contact positions are on the floor, on the intended side, and shared with the ball', () => {
  assert.equal(bounces.length, 44);
  assert.equal(new Set(bounces.map(bounce => bounce.contactBeat)).size, bounces.length);
  for (const bounce of bounces) {
    assert.deepEqual(bouncePosition(bounce, bounce.contactBeat), bounce.position);
    assert.deepEqual(poseAt(bounce.contactBeat).ball, bounce.position);
    assert.equal(bounce.position[1], BALL_RADIUS);
    assert.ok(bouncePosition(bounce, bounce.contactBeat - .001)[1] > BALL_RADIUS);
    assert.ok(bouncePosition(bounce, bounce.contactBeat + .001)[1] > BALL_RADIUS);
    assert.equal(Math.sign(bounce.position[0]), bounce.from === bounce.to ? bounce.from : 0);
    if (bounce.from !== bounce.to) {
      assert.equal(bounce.duration, lessonAt(forest, bounce.start).section.skill === 'demo' ? 2 : 1);
      assert.equal(Math.sign(bouncePosition(bounce, bounce.start)[0]), bounce.from);
      assert.equal(Math.sign(bouncePosition(bounce, bounce.start + bounce.duration)[0]), bounce.to);
      assert.ok(bounce.position[2] < -.5);
      const before = bouncePosition(bounce, bounce.contactBeat - .01);
      const after = bouncePosition(bounce, bounce.contactBeat + .01);
      assert.ok(Math.abs(before[0] - after[0]) > .015, 'crossover continues sideways through contact');
    }
    assert.equal(bounce.halfFlightSeconds * 2, bounce.from === bounce.to ? .36 : .45);
    assert.deepEqual(bouncePosition(bounce, bounce.contactBeat - bounce.halfFlight - .01), bounce.release);
    assert.deepEqual(bouncePosition(bounce, bounce.contactBeat + bounce.halfFlight + .01), bounce.receive);
    const release = poseAt(bounce.start);
    const receive = poseAt(bounce.start + bounce.duration - .001);
    assert.ok(distance(release.ball, release.hands[(bounce.from + 1) / 2]) < .13);
    assert.ok(distance(receive.ball, receive.hands[(bounce.to + 1) / 2]) < .13);
  }
});

test('The ball and both hands stay continuous across every beat boundary', () => {
  const startFeet = poseAt(0).feet;
  for (let beat = 0; beat <= TOTAL_BEATS; beat += .25) {
    assert.deepEqual(poseAt(beat).feet, startFeet);
  }
  for (let beat = 1; beat <= TOTAL_BEATS; beat++) {
    const a = poseAt(beat - .0001);
    const b = poseAt(beat);
    assert.ok(distance(a.ball, b.ball) < .002, `ball at beat ${beat}`);
    for (let i = 0; i < 2; i++) {
      assert.ok(distance(a.hands[i], b.hands[i]) < .002, `hand ${i} at beat ${beat}`);
    }
  }
});

test('The session clock freezes, ignores duplicate resume and restarts from zero', () => {
  const clock = new SessionClock();
  clock.resume(1000);
  clock.resume(1200);
  assert.equal(clock.time(1500), .5);
  clock.pause(1700);
  clock.pause(5000);
  assert.equal(clock.time(8000), .7);
  clock.resume(9000);
  assert.ok(Math.abs(clock.time(9300) - 1) < .0001);
  clock.reset();
  assert.equal(clock.time(25000), 0);
});

test('Crystal Canyon gives both hands two bounces per direction with a stationary default', () => {
  const stationary = createTraining(canyon, false);
  const moving = createTraining(canyon, true);
  const startFeet = stationary.poseAt(0).feet;
  assert.equal(canyon.duration, 40);
  assert.equal(canyon.bpm, 90);
  assert.equal(stationary.bounces.length, 48);
  for (const section of canyon.segments) {
    if (section.skill !== 'forward' && section.skill !== 'back') continue;
    assert.equal(section.beats, 2);
    assert.ok(cueFor(canyon, section, false).hint.startsWith('Feet stay still.'));
    const impacts = moving.bounces.filter(bounce => bounce.start >= section.start && bounce.start < section.start + 2);
    const expected = [section.start + .5, section.start + 1.5];
    assert.deepEqual(impacts.map(bounce => bounce.contactBeat), expected);
    for (const [i, impact] of impacts.entries()) {
      assert.equal(impact.from, section.hand);
      assert.deepEqual(moving.poseAt(expected[i]).ball, impact.position);
      const stationaryPose = stationary.poseAt(expected[i]);
      assert.deepEqual(stationaryPose.feet, startFeet);
      const { points, active: activeTarget } = stationaryPose.placement;
      assert.equal(activeTarget, section.skill === 'forward' ? 0 : 1);
      assert.deepEqual(stationaryPose.ball, points[activeTarget]);
      assert.ok(points[1][2] - points[0][2] >= 4 * BALL_RADIUS, 'ahead and beside are at least two ball diameters apart');
      const pose = moving.poseAt(expected[i]);
      const planted = moving.poseAt(expected[i] + .35);
      const active = section.skill === 'forward' ? i : 1 - i;
      assert.ok(pose.feet[active][1] > startFeet[active][1]);
      assert.ok(distance(pose.landing, planted.feet[active]) < .0001);
      assert.equal(pose.feet[1 - active][1], startFeet[1 - active][1]);
    }
  }
  for (const model of [stationary, moving]) {
    for (let beat = 1; beat <= canyon.totalBeats; beat++) {
      const before = model.poseAt(beat - .0001);
      const after = model.poseAt(beat);
      assert.ok(distance(before.ball, after.ball) < .002, `ball at beat ${beat}`);
      assert.ok(before.feet.every((foot, i) => distance(foot, after.feet[i]) < .002), `feet at beat ${beat}`);
      assert.ok(before.hands.every((hand, i) => distance(hand, after.hands[i]) < .002), `hands at beat ${beat}`);
    }
  }
});

test('Jump-stop practice gathers after a bounce and lands both feet on the marked beat', () => {
  const training = createTraining(jumpStop, false);
  assert.equal(training.bounces.length, 4);
  assert.equal(training.landings.length, 4);
  training.landings.forEach((beat, i) => {
    const { section } = lessonAt(jumpStop, beat);
    assert.equal(section.skill, 'jump');
    assert.equal(training.bounces[i].contactBeat, section.start - 1.5);
    const inAir = training.poseAt(beat - .24);
    const landed = training.poseAt(beat);
    assert.ok(inAir.feet.every(foot => foot[1] > .24));
    assert.ok(inAir.feet.every(foot => foot[1] === inAir.feet[0][1]));
    assert.deepEqual(landed.feet, landed.jumpPads);
    assert.ok(landed.landed);
    assert.equal(training.bounces.filter(bounce => bounce.contactBeat > section.start && bounce.contactBeat < section.start + section.beats).length, 0);
  });
});

test('Fakes stay in the hands, and the ball is released before the first step right', () => {
  const training = createTraining(fakes, false);
  const pass = fakes.segments.find(section => section.skill === 'fakePass');
  const pump = fakes.segments.find(section => section.skill === 'pump');
  const attack = fakes.segments.find(section => section.skill === 'attack');
  assert.ok(training.poseAt(pass.start + 1.2).ball[0] < -.2);
  assert.ok(training.poseAt(pump.start + 1.2).ball[1] > 1.4);
  const first = training.bounces.find(item => item.start === attack.start);
  const release = first.contactBeat - first.halfFlight;
  assert.deepEqual(training.poseAt(attack.start).feet, training.poseAt(release + .015).feet);
  assert.ok(training.poseAt(attack.start + .5).feet[1][0] > training.poseAt(attack.start).feet[1][0]);
  assert.ok(training.poseAt(attack.start + 1.9).hips[2] < -.5);
  const pumpLeft = fakes.segments.find(section => section.skill === 'pumpLeft');
  const pumpRight = fakes.segments.find(section => section.skill === 'pumpRight');
  const pumpBounces = training.bounces.filter(bounce => bounce.start >= pumpLeft.start && bounce.start < pumpRight.start + 2);
  assert.deepEqual(pumpBounces.map(({ from, to }) => [from, to]), [[-1, -1], [-1, 1], [1, 1]]);
  assert.ok(training.poseAt(pumpLeft.start + .95).feet[0][0] < -.45);
  assert.ok(training.poseAt(pumpRight.start + 1.95).hips[0] > .2);
  for (const level of [jumpStop, fakes, summit]) {
    const { poseAt } = createTraining(level, false);
    for (let beat = 1; beat <= level.totalBeats; beat++) {
      const before = poseAt(beat - .0001);
      const after = poseAt(beat);
      assert.ok(distance(before.ball, after.ball) < .002, `ball at beat ${beat}`);
      assert.ok(before.feet.every((foot, i) => distance(foot, after.feet[i]) < .002), `feet at beat ${beat}`);
      assert.ok(before.hands.every((hand, i) => distance(hand, after.hands[i]) < .002), `hands at beat ${beat}`);
    }
  }
});

test('Shooting follows the landing, reaches the selected target, and returns smoothly for a reset', () => {
  for (const [level, wall, reps] of [[harbor, false, 3], [rooftop, false, 3], [rooftop, true, 3],
    [wallPractice, true, 2], [garden, false, 3], [neon, false, 2], [drivePractice, false, 2], [formPractice, false, 2]]) {
    const training = createTraining(level, false, wall);
    assert.equal(training.shots.length, reps);
    assert.equal(training.releases.length, reps);
    training.shots.forEach((impact, i) => {
      const { section } = lessonAt(level, impact);
      assert.equal(section.skill, 'shoot');
      if (training.landings.length) assert.ok(training.landings[i] < section.start);
      assert.deepEqual(training.poseAt(impact).ball, wall ? wallPoint : hoopPoint);
      const release = training.releases[i];
      const pose = training.poseAt(release);
      assert.ok(pose.hands[1][1] < pose.ball[1], 'shooting hand is under the ball');
      assert.ok(pose.hands[0][0] < pose.ball[0], 'guide hand is on the side');
      assert.ok(pose.hands.every((hand, side) => distance(hand, training.poseAt(release - .0001).hands[side]) < .002));
      assert.ok(training.poseAt(release + .65).ball[1] > training.poseAt(release).ball[1]);
      if (wall) {
        assert.ok(training.poseAt(training.landings[i] - .25).feet.every(foot => foot[1] === .122));
        assert.ok(training.poseAt(release).feet.every(foot => Math.abs(foot[0]) === .26));
      }
    });
    for (let beat = 1; beat < level.totalBeats; beat++) {
      const before = training.poseAt(beat - .0001);
      const now = training.poseAt(beat);
      assert.ok(distance(before.ball, now.ball) < .003, `${level.id} ball at ${beat}`);
      assert.ok(before.feet.every((foot, i) => distance(foot, now.feet[i]) < .002), `${level.id} feet at ${beat}`);
      assert.ok(before.hands.every((hand, i) => distance(hand, now.hands[i]) < .003), `${level.id} hands at ${beat}`);
    }
  }
});

test('Shooting adventures keep a half-second bounce cadence while practice demonstrates the same skills more slowly', () => {
  assert.equal(nextAdventure(rooftop), garden);
  assert.equal(nextAdventure(garden), neon);
  for (const level of [harbor, rooftop, neon, wallPractice, drivePractice]) {
    const training = createTraining(level, false);
    const reps = level.segments.filter(part => ['left', 'right', 'attack'].includes(part.skill));
    const hands = new Set();
    for (const rep of reps) {
      const [first, second] = training.bounces.filter(bounce => bounce.start >= rep.start && bounce.start < rep.start + rep.beats);
      assert.equal(first.from, second.from);
      hands.add(first.from);
      const cadence = (second.contactBeat - first.contactBeat) * level.beatSeconds;
      if (level.practice) assert.ok(cadence > .8);
      else {
        assert.equal(cadence, .5);
        assert.ok(first.halfFlightSeconds * 2 < .35);
      }
    }
    assert.deepEqual([...hands].sort(), [-1, 1]);
  }
});

test('A convincing fake keeps both feet down, then the same-side foot leads after the ball is released', () => {
  for (const level of [fakes, rooftop, neon, drivePractice]) {
    const training = createTraining(level, false);
    const wall = createTraining(level, false, true);
    for (const fake of level.segments.filter(part => part.skill === 'fakePass')) {
      const attack = fake.start + fake.beats;
      const peak = training.poseAt(fake.start + fake.beats / 2);
      const start = training.poseAt(attack);
      assert.ok(peak.ball[0] * fake.hand < -.3);
      assert.ok(Math.abs(peak.lean[1]) > .6);
      assert.ok(peak.hands.every(hand => distance(hand, peak.ball) < .13));
      assert.deepEqual(peak.feet, start.feet);
      const bounce = training.bounces.find(part => part.start === attack);
      const release = bounce.contactBeat - bounce.halfFlight;
      const lead = (fake.hand + 1) / 2;
      assert.deepEqual(training.poseAt(release).feet, start.feet);
      const step = training.poseAt(attack + .55);
      assert.ok(step.feet[lead][1] > start.feet[lead][1]);
      assert.deepEqual(step.feet[1 - lead], start.feet[1 - lead]);
      assert.equal(bounce.from, fake.hand);
      if (level.shooting) assert.deepEqual(wall.poseAt(attack + .55).feet, wall.poseAt(attack).feet);
    }
  }
});

test('The selected jersey and coach unlock independently and survive reload', t => {
  const values = new Map();
  const localStorage = {
    get length() { return values.size; },
    key: index => [...values.keys()][index] ?? null,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  Object.defineProperty(globalThis, 'window', { value: { localStorage }, configurable: true });
  t.after(() => Reflect.deleteProperty(globalThis, 'window'));
  const player = new Rewards();
  assert.equal(player.equip('neon').equipped.id, 'starter');
  assert.equal(player.equip('sky').coach.id, 'rookie');
  assert.equal(player.snapshot().count, 0);
  for (let round = 1; round <= 10; round++) {
    const { unlocked, progress } = player.finish();
    assert.equal(unlocked?.item.id, { 1: 'neon', 2: 'sky', 3: 'sunburst', 6: 'ace', 10: 'crystal' }[round]);
    assert.equal(progress.count, round);
  }
  assert.equal(player.finish().progress.count, 11);
  assert.equal(player.equip('crystal').equipped.id, 'crystal');
  assert.equal(player.equip('ace').coach.id, 'ace');
  const reloaded = new Rewards().snapshot();
  assert.equal(reloaded.count, 11);
  assert.equal(reloaded.equipped.id, 'crystal');
  assert.equal(reloaded.coach.id, 'ace');
  assert.equal(reloaded.next, undefined);
});

test('Gem purchases spend earned finishes once and persist ownership and equipment', async t => {
  const values = new Map();
  const localStorage = {
    get length() { return values.size; },
    key: index => [...values.keys()][index] ?? null,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  Object.defineProperty(globalThis, 'window', { value: { localStorage }, configurable: true });
  t.after(() => Reflect.deleteProperty(globalThis, 'window'));
  const player = new Rewards();
  const hat = gear.find(item => item.id === 'bounce-hat');
  assert.equal(await player.buy(hat), false);
  assert.equal(player.finish().progress.gems, 5);
  assert.equal(await player.buy(hat), false);
  assert.equal(player.finish().progress.gems, 10);
  assert.equal(await player.buy(hat), true);
  assert.equal(await player.buy(hat), false);
  assert.equal(player.snapshot().gems, 0);
  const legacy = new Rewards('comet');
  values.set('dq.player.comet.dribblequest.finish.legacy', '1');
  assert.equal(legacy.snapshot().gems, 10);
  assert.equal(legacy.finish().progress.gems, 15);
  const fromDisk = new Rewards();
  assert.deepEqual(fromDisk.snapshot().items, [hat]);
  assert.equal(fromDisk.snapshot().gear.hat, hat);
  assert.equal(fromDisk.equipGear(hat).gear.hat, undefined);
  assert.equal(fromDisk.snapshot().gems, 0);
});

test('Jersey rewards still work in a tab with blocked storage', t => {
  const unavailable = { get localStorage() { throw new Error('Blocked'); } };
  Object.defineProperty(globalThis, 'window', { value: unavailable, configurable: true });
  t.after(() => Reflect.deleteProperty(globalThis, 'window'));
  const player = new Rewards();
  assert.equal(player.finish().unlocked.item.id, 'neon');
  assert.equal(player.equip('neon').equipped.id, 'neon');
  assert.equal(player.snapshot().count, 1);
});

test('Stoplight freezes both hands between fresh rounds and Freeze Frame teaches three focused shots', async () => {
  const { stoplight, freeze } = await import('../src/content/levels.ts');
  const game = createTraining(stoplight, false);
  assert.equal(game.bounces.length, 20);
  for (const part of stoplight.segments) {
    if (part.skill === 'gather') assert.equal(game.bounces.filter(b => b.start >= part.start && b.start < part.start + part.beats).length, 0);
    if (part.start) assert.ok(distance(game.poseAt(part.start - .0001).ball, game.poseAt(part.start).ball) < .001);
  }
  const shots = createTraining(freeze, false);
  assert.equal(shots.shots.length, 3);
  for (const release of shots.releases) {
    const feet = shots.poseAt(release).feet;
    assert.ok(feet[1][2] < feet[0][2]);
  }
});
