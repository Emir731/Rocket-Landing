# ORBITAL — Jury Review Round 5

**Review type:** simulated adversarial review against the 11-member / 110-question framework  
**Review date:** 2026-12-02  
**Reviewed commit:** `8ea31f0756bedebbe083b0df13b296169dbf59aa`  
**CI:** [Run 46905623394](https://github.com/Emir731/Rocket-Landing/actions/runs/46905623394) — success  
**Automated tests:** 95 passed, 0 failed  
**Deployment:** GitHub Pages deploy and automated live-site/assets smoke test succeeded.

> These are simulated rubric scores, not marks from real professors, teachers, students, or a school principal. Each question is scored from 0–10. Question scores are listed in the same order as the corresponding juror's ten questions in [the jury framework](jury-evaluation-framework.md).

## Question-level results

| # | Jury / distinct main focus | Q1–Q10 (each /10) | Jury mean /100 |
|---:|---|---|---:|
| 1 | Physics professor — numerical mechanics | 9, 9, 8, 9, 8, 8, 9, 9, 9, 9 | **87** |
| 2 | Physics professor — planetary entry, propulsion and measurement | 8, 8, 8, 8, 9, 8, 8, 8, 9, 8 | **82** |
| 3 | CS professor — architecture and verification | 10, 9, 10, 9, 9, 9, 10, 9, 10, 9 | **94** |
| 4 | Generalist teacher — mathematics literacy | 9, 10, 9, 10, 9, 9, 10, 9, 9, 10 | **94** |
| 5 | Generalist teacher — geography and planetary facts | 8, 8, 8, 8, 9, 8, 8, 8, 9, 8 | **82** |
| 6 | Generalist teacher — classroom science and assessment | 9, 9, 9, 9, 9, 9, 10, 9, 9, 10 | **92** |
| 7 | Generalist teacher — language and communication | 10, 10, 10, 9, 10, 9, 10, 10, 9, 10 | **97** |
| 8 | Generalist teacher — technology and classroom use | 10, 9, 9, 10, 9, 10, 9, 10, 9, 10 | **95** |
| 9 | High-school student — first-time learner | 10, 10, 10, 9, 10, 9, 10, 9, 10, 9 | **96** |
| 10 | High-school student — STEM builder and visual critic | 9, 9, 10, 9, 10, 9, 10, 9, 10, 9 | **94** |
| 11 | School principal — educational value and responsibility | 9, 9, 10, 9, 9, 10, 9, 10, 9, 9 | **93** |

## Overall result

`(87 + 82 + 94 + 94 + 82 + 92 + 97 + 95 + 96 + 94 + 93) / 11 = 91.45`

**Overall mean: 91.45 / 100.**

The aggregate mean exceeds 90. However, this does **not** mean every juror individually scored the project above 90: the two physics professors and the geography teacher remain below 90. Their lower scores are intentional consequences of unresolved scientific limitations, not scores to be rounded up.

## Evidence added in this round

- Added analytic-limit regression tests for inverse-square gravity, exponential atmospheric density, dynamic-pressure speed-squared scaling, vacuum free-fall on the Moon, and zero atmospheric drag on airless bodies.
- Added an interactive bilingual world/altitude experiment showing model gravity, atmospheric density, and gravity change from the reference level.
- Added a bilingual inverse-square knowledge check with accessible feedback.
- Added responsive styling and regression tests for the new educational controls.
- Kept the model scope explicit: a 2D point-mass physics model with a 3D visual layer, not a validated 3D flight-dynamics model.

## Remaining blockers for the lower-scoring jurors

1. No independent comparison against published spacecraft descent telemetry or mission reconstruction.
2. No numerical convergence study across multiple integration step sizes or an independently implemented reference solver.
3. Atmospheric profiles for several bodies remain simplified representative values or illustrative placeholders; the current exponential model is not a mission-grade atmosphere.
4. No 6-DOF attitude dynamics, aerodynamic heating, terrain collision, structural loads, or guidance/control law validation.
5. Planetary catalogue provenance is stronger for the cited radii/GM entries than for every atmospheric, thermal, and rotational parameter.

These limitations must be addressed with traceable data and independently reproducible analysis before the strict science jurors can reasonably move above 90.
