import test from 'node:test';
import assert from 'node:assert/strict';
import { assessProximity, driverStatus } from './proximity.js';

const mine = { vehicle_id: 'A', latitude: 22, longitude: 85, state: 'LIVE', heading: 0 };
const ahead = { ...mine, vehicle_id: 'B', latitude: 22.00004 };
const behind = { ...mine, vehicle_id: 'C', latitude: 21.99985 };

test('driver distance thresholds include their upper bounds', () => {
  assert.equal(driverStatus(true, 10), 'CRITICAL');
  assert.equal(driverStatus(true, 10.1), 'WARNING');
  assert.equal(driverStatus(true, 20), 'WARNING');
  assert.equal(driverStatus(true, 20.1), 'SAFE');
});

test('missing, stale or invalid positions and disconnected feed are unavailable', () => {
  for (const vehicle of [undefined, { ...mine, state: 'STALE' }, { ...mine, state: 'OFFLINE' },
    { ...mine, latitude: 0, longitude: 0 }, { ...mine, longitude: NaN }]) {
    assert.equal(assessProximity(vehicle, [ahead], [], true).status, 'UNAVAILABLE');
  }
  assert.equal(assessProximity(mine, [ahead], [], false).status, 'UNAVAILABLE');
});

test('driver view uses the closest current vehicle and its relative direction', () => {
  const result = assessProximity(mine, [mine, behind, ahead], [], true);
  assert.equal(result.otherVehicleId, 'B');
  assert.equal(result.status, 'CRITICAL');
  assert.equal(result.direction, 'AHEAD');
  assert.equal(assessProximity(mine, [{ ...ahead, state: 'STALE' }], [], true).otherVehicleId, undefined);
});

test('a current alert pair takes precedence over a nearer unalerted vehicle', () => {
  const alert = { vehicle_ids: ['A', 'C'] };
  const result = assessProximity(mine, [ahead, behind], [alert], true);
  assert.equal(result.activeAlert, alert);
  assert.equal(result.direction, 'BEHIND');
  assert.equal(result.status, 'WARNING');
});
