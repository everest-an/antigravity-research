# Open replication project: does a magnetic gradient push every material toward its centre?

**Organiser**: ANMUNING (Everest Holdings Group Co., Limited; ORCID 0009-0004-1098-8494)  
**Nature**: an open, repeatable, controlled measurement — a test that can confirm or refute, with no preferred outcome  
**Who we are looking for**: undergraduate or graduate students in physics, materials, electronics or mechanical engineering, in teams of 2–4; a faculty adviser is welcome  
**Cost**: table-top version about ¥80–150; coil version about ¥2000–3500 (materials reimbursed against receipts or self-funded)

## Background (two sentences)

An online claim says that a time-varying electromagnetic field produces gravity: a toroidal core with a 15 mm air gap and 400 turns, driven by AC or DC, makes **every** material in the gap — plastic, water, paper, leaves, metal — move toward the centre of the gap cross-section.  
We audited the derivation, the device numbers and the conventional physics (theory audit, 3D boundary-element field, force/eddy/convection calculations, and data-analysis code, all in the repository). Our conclusion: ordinary materials do move in a magnetic gradient, but **diamagnets (plastics, water, graphite) are pushed away from the strong-field region and paramagnets (manganese sulfate, aluminium) are pulled toward it — opposite directions**; AC also gives eddy-current repulsion in conductors, and coil heating drives inward convection. Nothing in it needs new physics.

## What we ask you to do

Measure the direction with **controls** and publish the data. Two scales, pick one:

**A. Table-top (recommended first step, ¥80–150, about 1 hour)**
- Two 20×20×10 mm N52 NdFeB magnets facing each other across a 20 mm gap; the mid-plane is the plane perpendicular to the field lines, strongest at the centre.
- Hang samples (PMMA, aluminium, MnSO₄·H₂O, graphite/bismuth) on a 30 cm thread at about 8 mm from the centre; record 20 s with a phone; flip one magnet; move the sample to the other side; remove the magnets.
- Our exact calculation (mid-plane centre 0.287 T, hotspot |∇B²| = 8.1 T²/m) predicts 30 cm pendulum deflections:
  - PMMA +0.75 mm, water +0.89 mm, bismuth +1.7 mm, graphite +20 mm (**away from the centre**)
  - aluminium −0.80 mm, MnSO₄ −8.4 mm (**toward the centre**)
  - opposite signs; flipping the magnet polarity does not change the sign.

**B. Coil version (full replication, ¥2000–3500, 1–2 weeks)**
- 400 turns on a gapped core (15 mm gap), ≤30 V / ≤10 A DC and 50 Hz AC.
- Follow `exp/RUN-SHEET.md`: stage 0 calibration (B(I), field map, heating) → stage 1 air qualitative → optional stage 2 vacuum quantitative.
- Use our `calibration.py`, `track_frames.py`, `pipeline.py`; the output is χ², Z₀ and a decision.

## What we provide

- **Two paper drafts**: `draft.pdf` (GUF scalar–plasma fifth force: numerical audit and experimental bounds, 17-page negative-result paper); `draft-advanced-propulsion.pdf` (audit of 37 AAWSAP DIRDs and negative-energy constraints).
- **Technical dossier**: `PROTOCOL.md`, `THEORY-AUDIT.md` (line-by-line audit of the Zhang Xiangqian derivation), `LITERATURE-2026.md` (2025–2026 literature scan), `NO-GO.md` and `PATHS-FORWARD.md` (closure theorem and open paths), `STEELMAN.md` (steelman simulation), `PAPERS.md` (paper list and status).
- **Experiment and code**: `home/` (table-top version), `exp/` (coil BOM, safety, run sheet, capture/analysis code), `sim/` (3D BEM field, forces, pendulum, fitting and result figures). Code MIT, with a dry-run self-test.
- Remote support; we re-run the analysis pipeline on your data; **open data and code** (data CC-BY-4.0, code MIT).
- Authorship by contribution (CRediT): members who do the experiment, data and analysis are co-authors; we coordinate writing and submission. See `AGREEMENT.md`.

## Safety and ethics

- Low voltage only, ≤30 V / ≤10 A. No high-voltage (20–100 kV) experiments.
- N52 magnets pinch hard: gloves, spacers; keep away from bank cards, watches and pacemakers.
- If you use a university lab, get the adviser's approval first and follow lab rules.
- No UAP/alien narrative, no fundraising, no promise of "antigravity success"; the result is published whatever its sign.

## Contact

**ANMUNING** · everest9812@gmail.com · ORCID 0009-0004-1098-8494  
Repository: https://github.com/everest-an/antigravity-research (`experiments/xu-gap/`)

> Minimal contribution: do the table-top version (A), send us the raw video/photos, sample masses, magnet specs and room temperature; we run the analysis and write it up with you.
