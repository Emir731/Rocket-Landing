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

Educational 2D point-mass flight model with a 3D visual layer. Not suitable for real spacecraft design or operational use. Aerodynamics, heating, attitude dynamics, terrain, engine response and guidance are simplified. Planetary reference values are rounded; some small-body/exosphere atmosphere values are illustrative placeholders. Gas and ice giants have no accessible solid surface and are represented as atmospheric probe descents.

## References

- [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/)
- [JPL Solar System Dynamics](https://ssd.jpl.nasa.gov/)
- [NASA Solar System Exploration](https://science.nasa.gov/solar-system/)
