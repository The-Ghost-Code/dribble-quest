import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEAT_SECONDS, DURATION, lessonAt, segments, TOTAL_BEATS } from '../src/content/rookie-forest.ts';
import { BALL_RADIUS, bouncePosition, bounces, poseAt } from '../src/animation/dribble.ts';
import { SessionClock } from '../src/core/clock.ts';

const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));

test('Rookie Forest is an uninterrupted 45-second routine with previews', () => {
  assert.equal(DURATION, 45);
  assert.equal(TOTAL_BEATS, 60);
  assert.equal(BEAT_SECONDS, .75);
  assert.deepEqual(segments.map(part => part.skill), ['ready', 'left', 'pass', 'right', 'demo', 'cross', 'finish']);
  segments.forEach((section, i) => {
    assert.equal(lessonAt(section.start).section, section);
    if (i > 0) assert.equal(lessonAt(section.start - 2).next, section);
    assert.equal(section.start + section.beats, segments[i + 1]?.start ?? TOTAL_BEATS);
  });
  assert.equal(lessonAt(TOTAL_BEATS).section.skill, 'finish');
});

test('Contact positions are on the floor, on the intended side, and shared with the ball', () => {
  assert.equal(bounces.length, 36);
  assert.equal(new Set(bounces.map(bounce => bounce.contactBeat)).size, bounces.length);
  for (const bounce of bounces) {
    assert.deepEqual(bouncePosition(bounce, bounce.contactBeat), bounce.position);
    assert.deepEqual(poseAt(bounce.contactBeat).ball, bounce.position);
    assert.equal(bounce.position[1], BALL_RADIUS);
    assert.ok(bouncePosition(bounce, bounce.contactBeat - .001)[1] > BALL_RADIUS);
    assert.ok(bouncePosition(bounce, bounce.contactBeat + .001)[1] > BALL_RADIUS);
    assert.equal(Math.sign(bounce.position[0]), bounce.from === bounce.to ? bounce.from : 0);
    if (bounce.from !== bounce.to) {
      assert.equal(bounce.duration, 2);
      assert.equal(Math.sign(bouncePosition(bounce, bounce.start)[0]), bounce.from);
      assert.equal(Math.sign(bouncePosition(bounce, bounce.start + 2)[0]), bounce.to);
      assert.ok(bounce.position[2] < -.5);
      const before = bouncePosition(bounce, bounce.contactBeat - .01);
      const after = bouncePosition(bounce, bounce.contactBeat + .01);
      assert.ok(Math.abs(before[0] - after[0]) > .015, 'crossover continues sideways through contact');
    }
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
