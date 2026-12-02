# ORBITAL — Planetary Landing Simulator

Responsive educational planetary descent laboratory built with vanilla HTML, CSS and JavaScript, with a Three.js visual layer. No framework or build step required.

## Run locally

Serve this folder over HTTP (ES modules and import maps require a local server):

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

Run the automated regression suite and syntax checks:

```bash
npm test
npm run check
```

## Features

- 3D solar-system overview and interactive 3D lander scene (Three.js via jsDelivr).
- 18 selectable worlds, including planets, moons and dwarf planets.
- Bounded-substep point-mass descent model (maximum internal step 1/120 s; 60 Hz presentation loop) with altitude-dependent gravity, a single-scale-height exponential atmospheric approximation, drag, variable vehicle mass, engine thrust, propellant depletion, body rotation and surface-relative lateral velocity. Solid-surface contact is resolved within the final integration substep using an interpolated crossing time, reducing impact-state overshoot.
- Manual throttle, pitch, start/pause/reset and live telemetry for altitude, velocity, gravity, mass, propellant, atmospheric density and dynamic pressure.
- Aerodynamic drag is derived from the same dynamic-pressure calculation shown in telemetry: D = q × Cd × A.
- Accessible non-WebGL fallback keeps the mission controls and telemetry available when 3D rendering cannot initialize.
- Educational physics notes, mission challenge and methodology/sources.
- Responsive desktop and mobile layouts.

## Model scope and limitations

Educational 2D point-mass flight model with a 3D visual layer. Not suitable for real spacecraft design or operational use. The body model is spherical: gravity uses GM/(R+h)^2 and excludes oblateness and centrifugal reduction of effective surface gravity. Mars starts at 25° N; other bodies use an equatorial reference latitude for rotational surface speed. Atmospheric drag uses an exponential density profile; drag force is calculated as D = q × Cd × A, with fixed Cd=1.35 and A=2.2 m². Dynamic pressure telemetry uses q = ½ρv² and atmospheric-relative speed. Propellant depletion and thrust impulse use the Tsiolkovsky rocket equation per integration step, with constant engine Isp. The educational soft-touchdown envelope is |vertical speed| ≤ 3 m/s, surface-relative lateral speed ≤ 2 m/s and pitch ≤ 12°. These are simulator scoring thresholds, not vehicle certification criteria. Surface-contact timing is interpolated within the final bounded substep; the underlying acceleration and atmosphere calculations remain simplified educational approximations. Pitch is an idealized direct attitude input: angular rate, moment of inertia, actuator response and rotational torque are not modelled. Heating, 6-DOF attitude dynamics, terrain collision, engine transients and guidance are not modelled. Planetary reference values are rounded; some small-body/exosphere atmosphere values are illustrative placeholders. Gas and ice giants have no accessible solid surface and are represented as atmospheric probe descents; the educational probe is terminated at an illustrative 2 MPa dynamic-pressure limit or 50 km below the reference level, not at a real vehicle certification limit.

## Numerical verification

The regression suite includes analytic-limit checks for inverse-square gravity, exponential atmospheric density, dynamic-pressure speed-squared scaling, and vacuum free-fall on the airless Moon. These are mathematical sanity checks for selected limiting cases; they are not validation against flight telemetry or certification evidence.

## References

- [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/)
- [JPL Solar System Dynamics](https://ssd.jpl.nasa.gov/)
- [NASA Solar System Exploration](https://science.nasa.gov/solar-system/)
- [Planetary data provenance and assumptions](docs/planetary-data-provenance.md)
- [Simulated jury review round 5](docs/jury-review-round-5.md)
