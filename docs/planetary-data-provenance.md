# ORBITAL — Planetary Data Provenance

**Audit date:** 2026-12-02  
**Implementation:** `physics.js`  
**Scope:** Reference constants used by the educational point-mass descent model. This document records provenance and interpretation; it does not claim that every environmental profile is mission-grade.

## Planetary radii, rotation and gravity

The planetary catalogue uses rounded mean radii and rotation periods based primarily on NASA/JPL planetary physical-parameter tables. JPL distinguishes mean radius from equatorial radius and separately reports equatorial gravity. ORBITAL's spherical model instead calculates

`g_model(h) = GM / (R_mean + h)^2`

using the mean-radius reference. This is a deliberate spherical approximation, not a reproduction of the published equatorial surface-gravity column. Differences are expected for rapidly rotating, oblate planets such as Jupiter and Saturn because the model excludes oblateness and centrifugal reduction.

Primary source: [JPL — Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html). The JPL table defines mean radius as the radius of a sphere with equivalent volume and lists equatorial gravity separately.

## Natural-satellite GM and mean radii

The following constants were checked against the JPL satellite physical-parameter table:

| Body | GM (m³/s²) | Mean radius (m) |
|---|---:|---:|
| Io | 5.95991547 × 10¹² | 1,821,490 |
| Europa | 3.20271210 × 10¹² | 1,560,800 |
| Ganymede | 9.88783275 × 10¹² | 2,631,200 |
| Callisto | 7.17928340 × 10¹² | 2,410,300 |
| Enceladus | 7.21037 × 10⁹ | 252,100 |
| Titan | 8.97813710 × 10¹² | 2,574,760 |
| Triton | 1.42849546 × 10¹² | 1,352,600 |

Source: [JPL — Planetary Satellite Physical Parameters](https://ssd.jpl.nasa.gov/sats/phys_par/). JPL reports GM in km³/s² and mean radius in km; the values above are converted to SI units for the code.

## Atmospheric reference values

Atmospheric density and scale height are not universal constants. They depend on altitude, latitude, season, weather, and the definition of the reference level.

- **Mars:** the model now uses a reference density of 0.016 kg/m³, scale height 11.0 km, and reference temperature 214 K. NASA's Mars fact sheet reports surface density approximately 0.016 ± 0.006 kg/m³ and scale height 11.0 km; the fact sheet also notes seasonal pressure variability. These are representative values, not a weather forecast or a site-specific atmospheric profile.
- **Venus:** the model uses the commonly tabulated near-surface reference density (~65 kg/m³), scale height 15.9 km, and temperature 737 K. These values are not a full altitude-dependent thermodynamic model.
- **Earth:** 1.225 kg/m³ is a standard sea-level reference density; the single exponential profile is an educational approximation.
- **Other bodies:** atmosphere values are simplified representative inputs. For tenuous exospheres and giant-planet probe scenarios, several values are illustrative placeholders and must not be interpreted as validated engineering atmosphere models.

Primary sources:
- [NASA NSSDC — Mars Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html)
- [NASA NSSDC — Venus Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html)
- [NASA NSSDC — Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/)

## Validation and limits

- Automated tests check the cited satellite GM/radius values and verify that the stored spherical-model surface gravity agrees with `GM/R²`.
- The model's gravity calculation is independent of the display's rounded `g` field.
- The exponential atmosphere uses `rho(h) = rho0 exp(-h/H)`; this is not a layered, latitude-dependent or time-varying atmosphere.
- Reference parameters are not a substitute for mission-specific SPICE kernels, gravity-field harmonics, atmospheric profiles, terrain data, or uncertainty propagation.
