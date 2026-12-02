import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLDS, G0, ENGINES, MAX_INTEGRATION_STEP, LANDING_LIMITS, PROBE_DYNAMIC_PRESSURE_LIMIT, gravityAt, densityAt, dynamicPressureAt, dragForceAt, DRAG_COEFFICIENT, REFERENCE_AREA, surfaceVelocityAt, createFlight, stepFlight, advanceFlight
} from '../physics.js';

test('all 18 reference surface gravities agree with GM / R²', () => {
  assert.equal(WORLDS.length, 18);
  for (const body of WORLDS) {
    const calculated = gravityAt(body, 0);
    const relativeError = Math.abs(body.g - calculated) / calculated;
    assert.ok(relativeError < 0.001, `${body.name}: stored ${body.g}, calculated ${calculated}`);
  }
});

test('gravity decreases with altitude for every world', () => {
  for (const body of WORLDS) {
    assert.ok(gravityAt(body, 100_000) < gravityAt(body, 0), body.name);
  }
});

test('atmospheric density is non-negative and decreases with altitude', () => {
  for (const body of WORLDS) {
    const surface = densityAt(body, 0);
    const high = densityAt(body, 10_000);
    assert.ok(surface >= 0, body.name);
    assert.ok(high >= 0, body.name);
    if (body.atmosphere) assert.ok(high < surface, body.name);
    else assert.equal(surface, 0, body.name);
  }
});

test('initial horizontal velocity matches the rotating surface at spawn altitude', () => {
  for (const body of WORLDS) {
    const flight = createFlight(body);
    const surfaceVelocity = surfaceVelocityAt(body, flight.altitude);
    assert.ok(Math.abs(flight.vx - surfaceVelocity) < 1e-9, body.name);
    assert.equal(flight.mass, 800 + flight.fuel);
  }
});

test('propellant consumption and vehicle mass remain consistent', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'mars'), 1200, 'chemical');
  flight.status = 'running';
  flight.throttle = 0.5;
  const initialFuel = flight.fuel;
  stepFlight(flight, 1 / 60);
  assert.ok(flight.fuel < initialFuel);
  assert.ok(flight.fuel >= 0);
  assert.ok(Math.abs(flight.mass - (800 + flight.fuel)) < 1e-8);
});

test('empty propellant forces throttle to zero', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'mars'), 0, 'chemical');
  flight.status = 'running';
  flight.throttle = 1;
  stepFlight(flight, 1 / 60);
  assert.equal(flight.fuel, 0);
  assert.equal(flight.throttle, 0);
  assert.equal(flight.mass, 800);
});

test('a high-speed surface impact is not reported as a soft landing', () => {
  const mars = WORLDS.find(w => w.id === 'mars');
  const flight = createFlight(mars, 0);
  flight.status = 'running';
  flight.altitude = 0.01;
  flight.vy = -10;
  flight.vx = 2 * Math.PI * mars.radius / mars.rotation;
  flight.throttle = 0;
  stepFlight(flight, 1 / 60);
  assert.equal(flight.status, 'crashed');
  assert.ok(flight.touchdown > 3);
});

test('surface contact is resolved at the crossing time inside the integration substep', () => {
  const mars = WORLDS.find(world => world.id === 'mars');
  const flight = createFlight(mars, 0);
  flight.status = 'running';
  flight.altitude = 0.01;
  flight.vy = -10;
  const dt = 1 / 60;
  stepFlight(flight, dt);
  assert.equal(flight.altitude, 0);
  assert.ok(flight.time > 0 && flight.time < dt, `contact time was not interpolated: ${flight.time}`);
  const dragAcceleration = dragForceAt(mars, 0.01, 10) / 800;
  const expectedVy = -10 + (dragAcceleration - gravityAt(mars, 0.01)) * flight.time;
  assert.ok(Math.abs(flight.vy - expectedVy) < 1e-8);
  assert.equal(flight.mass, 800);
  assert.equal(flight.status, 'crashed');
});

test('gas-giant descent ends as a probe limit, never a surface landing', () => {
  const jupiter = WORLDS.find(w => w.id === 'jupiter');
  const flight = createFlight(jupiter, 1200);
  flight.status = 'running';
  flight.altitude = -50_001;
  stepFlight(flight, 1 / 60);
  assert.equal(flight.status, 'probe-lost');
  assert.equal(flight.touchdown, null);
});

test('non-positive time steps do not advance the flight', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'earth'));
  flight.status = 'running';
  const before = { time: flight.time, altitude: flight.altitude, fuel: flight.fuel };
  stepFlight(flight, 0);
  assert.deepEqual(
    { time: flight.time, altitude: flight.altitude, fuel: flight.fuel },
    before
  );
});

test('engine reference values are physically valid', () => {
  for (const engine of Object.values(ENGINES)) {
    assert.ok(engine.thrust > 0);
    assert.ok(engine.isp > 0);
  }
  assert.ok(G0 > 9.8 && G0 < 9.81);
});

test('stepFlight integrates the entire requested interval using bounded substeps', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'mars'));
  flight.status = 'running';
  stepFlight(flight, 0.1);
  assert.ok(Math.abs(flight.time - 0.1) < 1e-10);
});

test('non-finite time steps are ignored safely', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'earth'));
  flight.status = 'running';
  const before = flight.time;
  stepFlight(flight, Infinity);
  stepFlight(flight, NaN);
  assert.equal(flight.time, before);
});

test('flight setup sanitizes invalid fuel and unknown engine selections', () => {
  const body = WORLDS.find(w => w.id === 'mars');
  const negativeFuel = createFlight(body, -50, 'unknown');
  const invalidFuel = createFlight(body, NaN, 'chemical');
  assert.equal(negativeFuel.fuel, 0);
  assert.equal(negativeFuel.mass, 800);
  assert.equal(negativeFuel.engine, 'chemical');
  assert.equal(invalidFuel.fuel, 1200);
});

test('flight controls are bounded before applying thrust', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'mars'));
  flight.status = 'running';
  flight.throttle = 4;
  flight.pitch = NaN;
  stepFlight(flight, 1 / 60);
  assert.equal(flight.throttle, 1);
  assert.equal(flight.pitch, 0);
});


test('partial propellant cutoff follows the rocket equation', () => {
  const body = WORLDS.find(w => w.id === 'mars');
  const flight = createFlight(body, 0.01, 'chemical');
  flight.status = 'running';
  flight.throttle = 1;
  const initialVerticalSpeed = flight.vy;
  const dt = 1 / 60;
  const expectedFinalMass = 800;
  const expectedDeltaV = ENGINES.chemical.isp * G0 * Math.log((expectedFinalMass + 0.01) / expectedFinalMass);
  stepFlight(flight, dt);
  const actualThrustDeltaV = flight.vy - initialVerticalSpeed + gravityAt(body, 8000) * dt;
  assert.ok(Math.abs(actualThrustDeltaV - expectedDeltaV) < 0.02);
  assert.equal(flight.fuel, 0);
  assert.equal(flight.throttle, 0);
});

test('stepFlight rejects non-finite, non-positive and excessive intervals', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'earth'));
  flight.status = 'running';
  for (const dt of [0, -1, NaN, Infinity, 10.01]) stepFlight(flight, dt);
  assert.equal(flight.time, 0);
});

test('advanceFlight rejects non-finite and excessive elapsed times', () => {
  const flight = createFlight(WORLDS.find(w => w.id === 'earth'));
  flight.status = 'running';
  for (const seconds of [NaN, Infinity, -1, 10.01]) advanceFlight(flight, seconds);
  assert.equal(flight.time, 0);
});


test('gas-giant density and gravity increase below the reference radius', () => {
  for (const body of WORLDS.filter(world => world.solid === false)) {
    assert.ok(densityAt(body, -20_000) > densityAt(body, 0), body.name);
    assert.ok(gravityAt(body, -20_000) > gravityAt(body, 0), body.name);
  }
});

test('airless-world throttle produces upward acceleration', () => {
  const moon = WORLDS.find(world => world.id === 'moon');
  const coast = createFlight(moon, 1_200, 'chemical');
  const powered = createFlight(moon, 1_200, 'chemical');
  coast.status = powered.status = 'running';
  powered.throttle = 1;
  stepFlight(coast, 1 / 60);
  stepFlight(powered, 1 / 60);
  assert.ok(powered.vy > coast.vy);
});

test('pitch redirects thrust into horizontal acceleration', () => {
  const moon = WORLDS.find(world => world.id === 'moon');
  const vertical = createFlight(moon, 1_200, 'chemical');
  const horizontal = createFlight(moon, 1_200, 'chemical');
  vertical.status = horizontal.status = 'running';
  vertical.throttle = horizontal.throttle = 1;
  horizontal.pitch = Math.PI / 2;
  stepFlight(vertical, 1 / 60);
  stepFlight(horizontal, 1 / 60);
  assert.ok(horizontal.vx > vertical.vx);
});

test('engine thrust scales down when propellant runs out mid-step', () => {
  const moon = WORLDS.find(world => world.id === 'moon');
  const almostEmpty = createFlight(moon, 0.001, 'chemical');
  const empty = createFlight(moon, 0, 'chemical');
  almostEmpty.status = empty.status = 'running';
  almostEmpty.throttle = empty.throttle = 1;
  stepFlight(almostEmpty, 0.05);
  stepFlight(empty, 0.05);
  const extraDeltaV = almostEmpty.vy - empty.vy;
  assert.ok(extraDeltaV > 0);
  assert.ok(extraDeltaV < 0.1, `unexpected cutoff impulse: ${extraDeltaV}`);
});

test('advanceFlight consumes the full elapsed interval', () => {
  const flight = createFlight(WORLDS.find(world => world.id === 'mars'));
  flight.status = 'running';
  advanceFlight(flight, 0.37);
  assert.ok(Math.abs(flight.time - 0.37) < 1e-9);
});


test('vacuum thrust delta-v matches the Tsiolkovsky rocket equation', () => {
  const body = WORLDS.find(w => w.id === 'mercury');
  const flight = createFlight(body, 1, 'chemical');
  flight.status = 'running';
  flight.throttle = 1;
  const initialMass = flight.mass;
  const initialVerticalSpeed = flight.vy;
  const dt = 0.01;
  const burn = ENGINES.chemical.thrust / (ENGINES.chemical.isp * G0) * dt;
  const expectedDeltaV = ENGINES.chemical.isp * G0 * Math.log(initialMass / (initialMass - burn));
  stepFlight(flight, dt);
  const gravityDeltaV = gravityAt(body, 8000) * dt;
  const measuredDeltaV = flight.vy - initialVerticalSpeed + gravityDeltaV;
  assert.ok(Math.abs(measuredDeltaV - expectedDeltaV) < 1e-5);
});


test('Mars surface rotation uses the displayed 25-degree mission latitude', () => {
  const mars = WORLDS.find(w => w.id === 'mars');
  const equatorial = 2 * Math.PI * mars.radius / mars.rotation;
  const expected = equatorial * Math.cos(25 * Math.PI / 180);
  assert.ok(Math.abs(surfaceVelocityAt(mars, 0) - expected) < 1e-12);
});


test('world catalogue has unique IDs and valid physical reference parameters', () => {
  const ids = WORLDS.map(body => body.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const body of WORLDS) {
    assert.ok(body.radius > 0, body.name);
    assert.ok(body.mu > 0, body.name);
    assert.ok(Number.isFinite(body.rotation) && body.rotation !== 0, body.name);
    assert.ok(Number.isFinite(body.density) && body.density >= 0, body.name);
    assert.ok(Number.isFinite(body.scaleHeight) && body.scaleHeight > 0, body.name);
    assert.ok(Number.isFinite(body.latitude || 0), body.name);
    assert.ok(Math.abs(body.latitude || 0) <= 90, body.name);
  }
});


test('dynamic pressure is zero in vacuum and scales with speed squared', () => {
  const moon = WORLDS.find(world => world.id === 'moon');
  const mars = WORLDS.find(world => world.id === 'mars');
  assert.equal(dynamicPressureAt(moon, 0, 500), 0);
  const q100 = dynamicPressureAt(mars, 0, 100);
  const q200 = dynamicPressureAt(mars, 0, 200);
  assert.ok(q100 > 0);
  assert.ok(Math.abs(q200 / q100 - 4) < 1e-12);
});

test('dynamic pressure increases deeper in a gas-giant atmosphere', () => {
  const saturn = WORLDS.find(world => world.id === 'saturn');
  assert.ok(dynamicPressureAt(saturn, -20_000, 100) > dynamicPressureAt(saturn, 0, 100));
});

test('dynamic pressure safely ignores invalid speed values', () => {
  const earth = WORLDS.find(world => world.id === 'earth');
  assert.equal(dynamicPressureAt(earth, 0, NaN), 0);
  assert.equal(dynamicPressureAt(earth, 0, -50), 0);
});


test('gas-giant probe terminates at the declared dynamic-pressure limit', () => {
  const jupiter = WORLDS.find(world => world.id === 'jupiter');
  const flight = createFlight(jupiter);
  flight.status = 'running';
  flight.altitude = 0;
  flight.vy = -5_100;
  stepFlight(flight, 1 / 60);
  assert.equal(flight.status, 'probe-lost');
  assert.ok(flight.events[0].includes('dynamic pressure'));
  assert.equal(PROBE_DYNAMIC_PRESSURE_LIMIT, 2_000_000);
});


test('gas-giant pressure cutoff uses the updated state after integration', () => {
  const jupiter = WORLDS.find(world => world.id === 'jupiter');
  const flight = createFlight(jupiter);
  flight.status = 'running';
  flight.altitude = 0;
  flight.vy = -5_100;
  stepFlight(flight, 1 / 60);
  const relativeSpeed = Math.hypot(
    flight.vx - surfaceVelocityAt(jupiter, flight.altitude),
    flight.vy
  );
  const pressure = dynamicPressureAt(jupiter, flight.altitude, relativeSpeed);
  assert.equal(flight.status, pressure > PROBE_DYNAMIC_PRESSURE_LIMIT ? 'probe-lost' : 'running');
});

test('all world reference gravities match the spherical GM over radius-squared model', () => {
  for (const body of WORLDS) {
    const calculated = body.mu / (body.radius * body.radius);
    assert.ok(Math.abs(calculated - body.g) / body.g < 0.002, `${body.name}: catalogue g differs from GM/R²`);
  }
});


test('aerodynamic drag is derived from dynamic pressure and reference area', () => {
  const earth = WORLDS.find(world => world.id === 'earth');
  const q = dynamicPressureAt(earth, 0, 120);
  assert.ok(Math.abs(dragForceAt(earth, 0, 120) - q * DRAG_COEFFICIENT * REFERENCE_AREA) < 1e-9);
  assert.equal(dragForceAt(WORLDS.find(world => world.id === 'moon'), 0, 500), 0);
});

test('drag force scales with the square of relative speed', () => {
  const titan = WORLDS.find(world => world.id === 'titan');
  const drag100 = dragForceAt(titan, 0, 100);
  const drag200 = dragForceAt(titan, 0, 200);
  assert.ok(drag100 > 0);
  assert.ok(Math.abs(drag200 / drag100 - 4) < 1e-12);
});


test('environment helpers remain finite for invalid altitude input', () => {
  for (const body of WORLDS) {
    for (const altitude of [NaN, Infinity, -Infinity]) {
      assert.ok(Number.isFinite(gravityAt(body, altitude)), body.name);
      assert.ok(Number.isFinite(densityAt(body, altitude)), body.name);
      assert.ok(Number.isFinite(surfaceVelocityAt(body, altitude)), body.name);
    }
  }
});


test('gas-giant probe terminates at the depth limit without claiming a landing', () => {
  const neptune = WORLDS.find(world => world.id === 'neptune');
  const flight = createFlight(neptune);
  flight.status = 'running';
  flight.altitude = -50_000;
  flight.vy = -100;
  stepFlight(flight, 1 / 60);
  assert.equal(flight.status, 'probe-lost');
  assert.ok(flight.events[0].includes('depth limit'));
  assert.equal(flight.touchdown, null);
});



test('touchdown envelope is explicit, finite and conservative', () => {
  assert.equal(LANDING_LIMITS.verticalSpeed, 3);
  assert.equal(LANDING_LIMITS.horizontalSpeed, 2);
  assert.ok(Math.abs(LANDING_LIMITS.pitch - 12 * Math.PI / 180) < 1e-12);
  assert.ok(Object.values(LANDING_LIMITS).every(Number.isFinite));
});

test('internal integration step is bounded to at most 1/120 second', () => {
  assert.ok(MAX_INTEGRATION_STEP > 0);
  assert.ok(MAX_INTEGRATION_STEP <= 1 / 120);
});

test('trajectory remains stable when the requested frame interval is refined', () => {
  const mars = WORLDS.find(world => world.id === 'mars');
  const standard = createFlight(mars, 1_200, 'chemical');
  const refined = createFlight(mars, 1_200, 'chemical');
  for (const flight of [standard, refined]) {
    flight.status = 'running';
    flight.throttle = 0.2;
    flight.pitch = 0.02;
  }
  for (let i = 0; i < 120 && standard.status === 'running'; i++) stepFlight(standard, 1 / 60);
  for (let i = 0; i < 480 && refined.status === 'running'; i++) stepFlight(refined, 1 / 240);
  assert.ok(Math.abs(standard.time - refined.time) < 1e-9);
  assert.ok(Math.abs(standard.altitude - refined.altitude) < 0.5,
    `altitude divergence: ${standard.altitude - refined.altitude} m`);
  assert.ok(Math.abs(standard.vy - refined.vy) < 0.2,
    `vertical velocity divergence: ${standard.vy - refined.vy} m/s`);
  assert.ok(Math.abs(standard.mass - refined.mass) < 1e-6);
});

test('all 18 worlds keep flight state finite and conserve dry mass plus propellant', () => {
  for (const body of WORLDS) {
    const flight = createFlight(body, 900, 'chemical');
    flight.status = 'running';
    flight.throttle = 0.35;
    flight.pitch = 0.04;
    for (let i = 0; i < 600 && flight.status === 'running'; i++) stepFlight(flight, 1 / 60);
    for (const key of ['time', 'altitude', 'vx', 'vy', 'mass', 'fuel', 'x']) {
      assert.ok(Number.isFinite(flight[key]), `${body.name}: ${key}`);
    }
    assert.ok(flight.mass >= 800, body.name);
    assert.ok(flight.fuel >= 0, body.name);
    assert.ok(Math.abs(flight.mass - (800 + flight.fuel)) < 1e-6, body.name);
  }
});


test('inverse-square gravity falls to one quarter at twice the body radius', () => {
  for (const body of WORLDS) {
    const surfaceGravity = gravityAt(body, 0);
    const gravityAtOneRadiusAltitude = gravityAt(body, body.radius);
    assert.ok(Math.abs(gravityAtOneRadiusAltitude / surfaceGravity - 0.25) < 1e-12, body.name);
  }
});

test('exponential atmosphere falls to e^-1 of reference density after one scale height', () => {
  for (const body of WORLDS.filter(world => world.atmosphere)) {
    const ratio = densityAt(body, body.scaleHeight) / densityAt(body, 0);
    assert.ok(Math.abs(ratio - Math.exp(-1)) < 1e-12, body.name);
  }
});

test('vacuum and atmospheric trajectories differ only when atmospheric drag is present', () => {
  const mars = WORLDS.find(world => world.id === 'mars');
  const vacuumMars = { ...mars, atmosphere: false, density: 0 };
  const atmospheric = createFlight(mars, 0);
  const vacuum = createFlight(vacuumMars, 0);
  for (const flight of [atmospheric, vacuum]) {
    flight.status = 'running';
    flight.vy = -250;
    flight.throttle = 0;
  }
  stepFlight(atmospheric, 0.1);
  stepFlight(vacuum, 0.1);
  assert.ok(atmospheric.vy > vacuum.vy, 'atmospheric drag should oppose descent');
  assert.ok(Math.abs(atmospheric.mass - vacuum.mass) < 1e-12);
});

test('reference area and drag coefficient preserve force dimensions through q × Cd × A', () => {
  assert.ok(DRAG_COEFFICIENT > 0);
  assert.ok(REFERENCE_AREA > 0);
  const earth = WORLDS.find(world => world.id === 'earth');
  const q = dynamicPressureAt(earth, 0, 100);
  const force = dragForceAt(earth, 0, 100);
  assert.ok(Math.abs(force / q - DRAG_COEFFICIENT * REFERENCE_AREA) < 1e-12);
});


test('major satellite GM and mean radii match the cited JPL parameter table', () => {
  const expected = {
    io: [5.95991547e12, 1_821_490],
    europa: [3.20271210e12, 1_560_800],
    ganymede: [9.88783275e12, 2_631_200],
    callisto: [7.17928340e12, 2_410_300],
    enceladus: [7.21037e9, 252_100],
    titan: [8.97813710e12, 2_574_760],
    triton: [1.42849546e12, 1_352_600]
  };
  for (const [id, [mu, radius]] of Object.entries(expected)) {
    const body = WORLDS.find(world => world.id === id);
    assert.equal(body.mu, mu, `${id} GM`);
    assert.equal(body.radius, radius, `${id} mean radius`);
    assert.ok(Math.abs(body.g - body.mu / body.radius ** 2) < 0.00006, `${id} spherical-model gravity`);
  }
});


test('Mars atmospheric reference values match the cited NASA fact sheet', () => {
  const mars = WORLDS.find(world => world.id === 'mars');
  assert.equal(mars.density, 0.016);
  assert.equal(mars.scaleHeight, 11_000);
  assert.equal(mars.temp, 214);
  assert.ok(Math.abs(densityAt(mars, mars.scaleHeight) / densityAt(mars, 0) - Math.exp(-1)) < 1e-12);
});


test('inverse-square gravity falls to one quarter at twice the reference radius', () => {
  for (const body of WORLDS) {
    const surface = gravityAt(body, 0);
    const oneRadiusUp = gravityAt(body, body.radius);
    assert.ok(Math.abs(oneRadiusUp / surface - 0.25) < 1e-12, body.name);
  }
});

test('exponential atmosphere loses one e-fold per scale height', () => {
  for (const body of WORLDS.filter(world => world.atmosphere)) {
    const ratio = densityAt(body, body.scaleHeight) / densityAt(body, 0);
    assert.ok(Math.abs(ratio - Math.exp(-1)) < 1e-12, body.name);
  }
});

test('dynamic pressure scales with the square of air-relative speed', () => {
  for (const body of WORLDS.filter(world => world.atmosphere)) {
    const q1 = dynamicPressureAt(body, 0, 100);
    const q2 = dynamicPressureAt(body, 0, 200);
    assert.ok(Math.abs(q2 / q1 - 4) < 1e-12, body.name);
  }
});

test('vacuum free-fall agrees with the constant-gravity analytic limit', () => {
  const moon = WORLDS.find(world => world.id === 'moon');
  const flight = createFlight(moon, 0);
  flight.status = 'running';
  flight.altitude = 10_000;
  flight.vy = 0;
  const h0 = flight.altitude;
  const g0 = gravityAt(moon, h0);
  const dt = 0.25;
  stepFlight(flight, dt);
  const analyticVelocity = -g0 * dt;
  const analyticAltitude = h0 - 0.5 * g0 * dt * dt;
  assert.ok(Math.abs(flight.vy - analyticVelocity) < 0.0001, `velocity error: ${flight.vy - analyticVelocity}`);
  assert.ok(Math.abs(flight.altitude - analyticAltitude) < 0.02, `altitude error: ${flight.altitude - analyticAltitude}`);
});

test('vacuum model has zero atmospheric drag on airless worlds', () => {
  for (const body of WORLDS.filter(world => !world.atmosphere)) {
    assert.equal(densityAt(body, 0), 0, body.name);
    assert.equal(dynamicPressureAt(body, 0, 10_000), 0, body.name);
    assert.equal(dragForceAt(body, 0, 10_000), 0, body.name);
  }
});
