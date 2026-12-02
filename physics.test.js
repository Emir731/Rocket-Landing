import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS, byId, createFlight, stepFlight, advanceFlight, gravityAt, densityAt, surfaceVelocityAt } from './physics.js';
test('18 unique destinations',()=>{assert.equal(WORLDS.length,18);assert.equal(new Set(WORLDS.map(w=>w.id)).size,18)});
test('surface gravity references',()=>{assert.ok(Math.abs(gravityAt(byId('earth'),0)-9.81)<.03);assert.ok(Math.abs(gravityAt(byId('mars'),0)-3.71)<.03);assert.ok(Math.abs(gravityAt(byId('moon'),0)-1.62)<.03)});
test('atmospheric density decays and airless body has zero density',()=>{assert.ok(densityAt(byId('mars'),10000)<densityAt(byId('mars'),0));assert.equal(densityAt(byId('moon'),0),0)});
test('initial horizontal velocity co-rotates with destination',()=>{const s=createFlight(byId('mars'));assert.ok(Math.abs(s.vx-surfaceVelocityAt(s.body,s.altitude))<1e-8)});
test('ready flight does not advance',()=>{const s=createFlight(byId('mars'));stepFlight(s,1);assert.equal(s.time,0)});
test('running flight advances and consumes fuel',()=>{const s=createFlight(byId('earth'));s.status='running';s.throttle=1;advanceFlight(s,1);assert.ok(Math.abs(s.time-1)<1e-8);assert.ok(s.fuel<1200);assert.ok(s.mass<2000)});
test('gravity weakens with altitude',()=>assert.ok(gravityAt(byId('earth'),100000)<gravityAt(byId('earth'),0)));
test('gas giants are not solid-surface landing targets',()=>{for(const id of ['jupiter','saturn','uranus','neptune'])assert.equal(byId(id).solid,false)});
test('negative timestep does not advance',()=>{const s=createFlight(byId('mars'));s.status='running';stepFlight(s,-1);assert.equal(s.time,0)});
test('unknown destination safely falls back to Mars',()=>assert.equal(byId('not-a-world').id,'mars'));

test('downrange position integrates surface-relative horizontal motion',()=>{const s=createFlight(byId('mars'));assert.equal(s.x,0);s.status='running';s.pitch=Math.PI/9;s.throttle=1;advanceFlight(s,1);assert.ok(s.x>0);});

test('descent begins at 8 km with rotation-matched horizontal velocity',()=>{for(const body of WORLDS){const s=createFlight(body);assert.equal(s.altitude,8000,body.id);assert.ok(Math.abs(s.vx-surfaceVelocityAt(body,8000))<1e-8,body.id);}});
