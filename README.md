# ORBITAL — Planetary Landing Simulator

Responsive educational planetary descent laboratory built with vanilla HTML, CSS and JavaScript, with a Three.js visual layer. No framework or build step required.

## Run locally

Serve this folder over HTTP (ES modules and import maps require a local server):

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Features

- 3D solar-system overview and interactive 3D lander scene (Three.js via jsDelivr).
- 18 selectable worlds, including planets, moons and dwarf planets.
- Fixed-step (1/60 s) point-mass descent model with altitude-dependent gravity, exponential atmospheric density, drag, variable vehicle mass, engine thrust, propellant depletion, body rotation and surface-relative lateral velocity.
- Manual throttle, pitch, start/pause/reset and telemetry.
- Educational physics notes, mission challenge and methodology/sources.
- Responsive desktop and mobile layouts.

## Model scope and limitations

Educational 2D point-mass flight model with a 3D visual layer. Not suitable for real spacecraft design or operational use. The body model is spherical: gravity uses GM/(R+h)^2 and excludes oblateness and centrifugal reduction of effective surface gravity. Mars starts at 25° N; other bodies use an equatorial reference latitude for rotational surface speed. Atmospheric drag uses an exponential density profile and fixed Cd=1.35, A=2.2 m². Propellant depletion and thrust impulse use the Tsiolkovsky rocket equation per integration step, with constant engine Isp. Heating, 6-DOF attitude dynamics, terrain collision, engine transients and guidance are not modelled. Planetary reference values are rounded; some small-body/exosphere atmosphere values are illustrative placeholders. Gas and ice giants have no accessible solid surface and are represented as atmospheric probe descents; the educational probe is terminated at an illustrative 2 MPa dynamic-pressure limit or 50 km below the reference level, not at a real vehicle certification limit.

## References

- [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/)
- [JPL Solar System Dynamics](https://ssd.jpl.nasa.gov/)
- [NASA Solar System Exploration](https://science.nasa.gov/solar-system/)
