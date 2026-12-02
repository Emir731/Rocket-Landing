# ORBITAL — 11-Member Adversarial Jury Framework

This is a repeatable **simulated review rubric**, not a claim that real people reviewed the project. Each member has a separate expertise level, primary focus, and ten non-overlapping questions. Scores are estimates based on evidence visible in the repository and live product; unsupported claims receive no credit.

## Scoring protocol

- Each question: 0–10. Each juror score: arithmetic mean of their ten answers, converted to /100.
- Overall mean: arithmetic mean of the eleven juror scores.
- A question is not awarded points for attractive presentation alone when it asks about scientific validity.
- Missing evidence, undocumented assumptions, non-reproducible results, and misleading labels reduce scores.
- A score above 90 requires strong evidence, not merely a polished interface.
- Every review round records commit SHA, test run, deployment status, per-question scores, juror means, overall mean, and unresolved blockers.

## The eleven jurors

### 1. Physics professor — numerical mechanics and continuum modelling
**Level:** Senior university professor; specialist in numerical methods and classical mechanics.  
**Main focus:** Whether the equations, forces, state variables, and integration scheme are internally consistent.  
**Question types:** Derivation checks, limiting cases, conservation/invariant checks, numerical stability, dimensional analysis.

1. Is the implemented gravity law derived correctly from the stated spherical-body assumption?
2. Are the drag components projected consistently onto the velocity vector relative to the rotating surface/atmosphere?
3. Does the integrator's update order match the claimed semi-implicit Euler method?
4. Are thrust, propellant flow, and mass change mutually consistent over a finite step?
5. Does the code handle the zero-speed limit without undefined direction vectors?
6. Is contact-time interpolation mathematically justified for the acceleration model used within a substep?
7. Which state quantities are conserved or intentionally not conserved, and is that distinction documented?
8. Do limiting cases (vacuum, zero thrust, zero fuel, zero drag) reduce to the expected equations?
9. Is numerical error bounded when the requested frame interval changes?
10. Which omitted physical effects most strongly limit the validity of predicted touchdown conditions?

### 2. Physics professor — planetary entry, propulsion and measurement
**Level:** Research-level planetary-landing and propulsion physicist.  
**Main focus:** Whether environmental inputs and vehicle assumptions support meaningful planetary-descent conclusions.  
**Question types:** Boundary-condition critique, parameter provenance, sensitivity analysis, physical interpretation, uncertainty.

1. What physical altitude or reference level does each listed atmospheric surface density represent?
2. Are the exponential scale-height assumptions defensible for each world, or merely illustrative?
3. How sensitive are descent outcomes to density, scale height, drag coefficient, and reference area?
4. Does the model distinguish atmospheric-relative velocity from ground-relative velocity wherever required?
5. Is rotational surface velocity applied with a clearly defined latitude and sign convention?
6. Are engine thrust and specific impulse presented as generic assumptions or falsely implied to be real vehicle specifications?
7. Are the gas-giant pressure and depth termination limits physically sourced and correctly described as educational cutoffs?
8. Does the touchdown envelope have a defensible source, or is it clearly labelled as a game/teaching threshold?
9. Which thermal, aerodynamic, terrain, and structural phenomena could invalidate the apparent safe-descent result?
10. What measurements or published mission data would be required to validate this model against a real landing?

### 3. Computer science professor — software architecture and verification
**Level:** Senior CS professor; numerical software and reliability focus.  
**Main focus:** Correctness, test quality, state management, maintainability, accessibility, and deployment integrity.  
**Question types:** Code-path tracing, adversarial inputs, regression design, lifecycle analysis, reproducibility.

1. Are invalid external inputs sanitized at every public simulation boundary?
2. Can any state transition leave the simulation in a state from which it cannot be resumed or reset?
3. Do tests assert numerical outcomes, or do they merely assert that functions return something?
4. Are the tests independent enough to avoid duplicating the implementation's own assumptions?
5. Are animation frames, observers, event listeners, and GPU resources released on every teardown path?
6. Can hidden tabs or off-screen scenes cause runaway work or inconsistent simulation time?
7. Are accessibility fallbacks functionally complete when WebGL initialization fails?
8. Can a failed deployment or stale artifact be mistaken for a successful live release?
9. Are dependencies, external assets, and network failures handled transparently?
10. Can another developer reproduce the same checks from a clean checkout using documented commands?

### 4. Generalist teacher — mathematics literacy
**Level:** Non-specialist classroom teacher; limited familiarity with calculus and mechanics, but persistent and sceptical.  
**Main focus:** Whether mathematical claims are understandable, dimensionally meaningful, and not hidden behind impressive notation.  
**Question types:** Plain-language interpretation, unit checks, graph reading, arithmetic sanity checks, misconception detection.

1. What does each symbol in the gravity equation mean, in ordinary language?
2. Why is altitude added to radius rather than used alone?
3. If distance from the planet's centre doubles, what happens to gravity, and can the page explain why?
4. What are the units of dynamic pressure, and how can a learner verify them?
5. Why does doubling speed quadruple dynamic pressure instead of merely doubling it?
6. What does the logarithm in the rocket equation represent in practical terms?
7. Can a student distinguish mass measured in kilograms from weight measured in newtons?
8. Does the interface ever display a number without its unit or reference condition?
9. Are the simulator's success thresholds clearly separated from universal physical laws?
10. Can a learner explain one result using the displayed equations rather than guessing from the animation?

### 5. Generalist teacher — geography and planetary facts
**Level:** Non-specialist geography teacher; knows basic planetary science, not spacecraft engineering.  
**Main focus:** Whether worlds, environmental facts, and location labels are geographically and scientifically credible.  
**Question types:** Catalogue audit, map/location interpretation, comparative reasoning, source checking, context.

1. Are the selected 18 bodies correctly classified as planets, moons, or dwarf planets?
2. Are the displayed radii clearly identified as mean/reference radii rather than local terrain elevations?
3. Are rotation periods and retrograde signs described consistently?
4. Is Mars's stated latitude applied consistently to its rotational surface speed?
5. Are near-vacuum bodies distinguished from bodies with meaningful atmospheres?
6. Does the site avoid implying that gas giants have a solid landing surface?
7. Are planetary temperatures identified as approximate reference values with a defined interpretation?
8. Can a learner compare two worlds without confusing surface gravity with atmospheric density?
9. Are source links relevant to the exact parameters being shown?
10. Does the site explain why the same descent vehicle behaves differently on different worlds?

### 6. Generalist teacher — classroom science and experimental method
**Level:** Non-specialist science teacher; understands school-level experimental design but not advanced aerospace dynamics.  
**Main focus:** Whether the simulator teaches cause and effect and distinguishes experiment from proof.  
**Question types:** Hypothesis formation, controlled-variable reasoning, repeatability, evidence quality, limitations.

1. Can a learner form a testable hypothesis before changing throttle?
2. Can one variable be changed while the others remain fixed?
3. Does the site explain how to compare two runs fairly?
4. Are observations separated from interpretations and assumptions?
5. Does the model make clear that a simulation is not experimental confirmation?
6. Are failure states explained in terms of the actual model thresholds?
7. Can a learner identify which force dominates in a near-vacuum descent?
8. Does the site explain why atmospheric drag can help braking but also increase dynamic pressure?
9. Are uncertainty and approximation communicated without overwhelming beginners?
10. Is there a clear, repeatable classroom exercise with an expected scientific observation?

### 7. Generalist teacher — language, communication and terminology
**Level:** Non-specialist language teacher; highly critical of confusing or inconsistent terminology.  
**Main focus:** Translation quality, scientific wording, clarity, and consistency between English and Turkmen.  
**Question types:** Terminology audit, ambiguity detection, translation parity, reading comprehension, claim precision.

1. Are the Turkmen labels for altitude, vertical speed, lateral speed, and gravity unambiguous?
2. Does the English version preserve the exact scientific meaning of the Turkmen version?
3. Are terms such as “landing”, “descent”, and “probe loss” used consistently?
4. Does any heading overstate the fidelity of the underlying model?
5. Are abbreviations such as SI, GM, Isp, Cd, and 6-DOF explained where needed?
6. Are numerical values formatted consistently with units in both languages?
7. Can a reader distinguish a reference value from a live simulation output?
8. Are warnings and failure explanations understandable without specialist vocabulary?
9. Does the page avoid contradictory claims between the hero section, simulator, and methodology?
10. Can a student summarize the model's purpose and limitations after reading the page once?

### 8. Generalist teacher — technology and practical classroom use
**Level:** Non-specialist technology teacher; moderate digital literacy, no advanced programming background.  
**Main focus:** Whether the product works reliably on ordinary school devices and supports safe, accessible use.  
**Question types:** Task completion, device compatibility, accessibility, resilience, operational clarity.

1. Can a first-time user start, pause, resume, and reset without instructions?
2. Are all controls understandable on a narrow mobile screen?
3. Can keyboard-only users operate the important controls?
4. Does the simulator remain useful when WebGL is unavailable?
5. Are loading failures from external libraries communicated clearly?
6. Are buttons, sliders, and selectors labelled for assistive technology?
7. Does the site avoid excessive battery or GPU use when not visible?
8. Can a teacher project the interface and read the telemetry from a classroom screen?
9. Is there a simple route from the simulation to the explanation of the relevant physics?
10. Does the product behave predictably after switching language or destination mid-session?

### 9. Generalist teacher — assessment and educational value
**Level:** Non-specialist assessment-focused teacher; sceptical of flashy projects with weak learning outcomes.  
**Main focus:** Whether the project measures understanding rather than rewarding trial-and-error button pressing.  
**Question types:** Learning objective alignment, formative assessment, explanation, transfer, rubric quality.

1. What specific learning outcome should a student achieve after using the simulator?
2. Does the project ask learners to predict an outcome before running a scenario?
3. Can students justify why a landing failed using measured telemetry?
4. Is there a way to compare predictions with actual simulated outcomes?
5. Does the interface reveal enough information to diagnose a mistake?
6. Can a student transfer the inverse-square gravity idea to a new planet?
7. Are the mission goals educationally meaningful rather than arbitrary score chasing?
8. Does the project distinguish conceptual understanding from fast reactions?
9. Are limitations included in the assessment criteria?
10. What observable evidence would convince a teacher that learning occurred?

### 10. High-school student — first-time learner and usability
**Level:** Curious beginner; no prior coding or aerospace knowledge.  
**Main focus:** First-use clarity, engagement, and whether the experience makes scientific ideas easier to understand.  
**Question types:** First-run task, comprehension, discoverability, feedback, motivation.

1. Can I understand what I am supposed to do within the first minute?
2. Do I know what throttle and pitch change before I touch them?
3. Can I tell whether my vehicle is rising, falling, or drifting?
4. Does the simulator explain why I crashed in language I understand?
5. Can I find the physics explanation for a number shown in telemetry?
6. Is the difference between a planet and a gas-giant probe scenario obvious?
7. Can I use the site comfortably on my phone without accidental taps?
8. Does changing worlds make a visible and understandable difference?
9. Is there enough guidance to learn without someone standing beside me?
10. Would I use this to understand physics for a class, and what is the biggest obstacle?

### 11. High-school student — STEM club builder and visual critic
**Level:** Advanced high-school STEM student; comfortable with algebra, basic coding, and 3D apps.  
**Main focus:** Technical curiosity, visual-to-data consistency, meaningful challenge, and opportunities to investigate the model.  
**Question types:** Technical transparency, experiment design, visual fidelity, edge cases, extension ideas.

1. Does the 3D lander motion visibly correspond to the numerical state rather than merely playing an animation?
2. Can I inspect enough parameters to reproduce an interesting run?
3. Are the 18 worlds meaningfully different in the simulation, not just in colour and texture?
4. Can I create a difficult but physically interpretable landing scenario?
5. Does the visual scale avoid misleading me about real planetary distances and vehicle dimensions?
6. Can I identify which parts are actual physics and which are artistic approximations?
7. Are edge cases such as zero fuel, vacuum, and high-speed entry handled coherently?
8. Does the project offer a credible path toward adding orbital mechanics or 6-DOF dynamics without pretending they already exist?
9. Are the source code and tests understandable enough for a student contributor?
10. What single technical improvement would most increase the project's scientific credibility?

### 12. School principal — institutional value and responsibility
**Level:** School leader; evaluates impact, credibility, inclusivity, and presentation to an external panel.  
**Main focus:** Whether the project is a defensible educational achievement with honest claims and demonstrable quality.  
**Question types:** Value proposition, evidence, audience fit, risk, sustainability, communication.

1. Can the project explain its educational purpose in one concise statement?
2. Is its scientific scope described honestly to students, teachers, and judges?
3. Is there evidence of testing beyond the developer's own machine?
4. Does the project provide meaningful value to learners who do not own powerful computers?
5. Are accessibility and language inclusion treated as core requirements?
6. Are scientific sources credible and traceable from the relevant claims?
7. Is the project maintainable by another student or teacher after handover?
8. Does the work demonstrate genuine interdisciplinary learning rather than only visual polish?
9. Are limitations and future work presented as a credible development plan?
10. Would I endorse this as a school-level STEM project for public demonstration, and what evidence is still missing?

## Role count correction

The requested composition is **11 jurors total**: 2 physics professors + 1 computer science professor + 5 generalist/sceptical teachers + 2 high-school students + 1 school principal. The headings above enumerate exactly those 11 profiles; the principal is juror 11. The question bank contains ten questions per juror (110 total).
