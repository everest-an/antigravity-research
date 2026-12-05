# arXiv submission metadata

## Title

A numerical audit and experimental exclusion of a scalar-field–plasma fifth force

## Author

ANMUNING

Affiliation: Everest Holdings Group Co., Limited

## Abstract

We revisit a class of models in which a light scalar field $\Phi$ couples to the trace of the plasma stress-energy tensor and to the electromagnetic invariant $F_{\mu\nu}F^{\mu\nu}$, motivated by reports of anomalous plasma-based antigravity. We develop one-dimensional planar and coaxial solvers with both fixed-particle-number and fixed-chemical-potential ensembles, and validate them against analytic Bessel solutions ($2.35\times10^{-6}$), the discrete Gauss law ($\sim6\times10^{-10}$ absolute), grid refinement, and domain-extension tests. We show that the electron–ion and electron–positron cases differ through the mass-weighted trace: charge symmetry does not imply a vanishing scalar source. Separating the matter coupling $\beta$ from the electromagnetic coupling $\kappa$, we find that the $\kappa$-only case produces a scalar field but no fifth force. Mapping the model to a standard chameleon parameterization, the benchmark point $\beta=\kappa=10^{-4}$ is excluded by MICROSCOPE by a factor $\sim4\times10^{6}$ in the unscreened limit; the cosine potential with exponential coupling exhibits no density screening (the copper density term is 28 orders of magnitude below the bare mass); and the candidate chameleon window consistent with a plasma source lies inside the quantum Casimir pressure exclusion region reported in Ref. [4]. We conclude that the model, in its current form, is not a viable fifth-force candidate, and identify the conditions under which a screened model could evade the bounds.

## Categories

- Primary: `gr-qc` (General Relativity and Quantum Cosmology)
- Cross-list: `physics.plasm-ph` (Plasma Physics)
- Cross-list (optional): `hep-ph` (High Energy Physics – Phenomenology)

## Comments

12 pages, 5 figures, 3 tables. Code and data: `https://github.com/everest-an/antigravity-research`.

## License

CC BY 4.0 (recommended for maximum reuse; the repository is MIT-licensed for code).

## Submission checklist

- [x] Title and abstract
- [x] Author: ANMUNING, Everest Holdings Group Co., Limited
- [x] Categories: gr-qc (primary), physics.plasm-ph (cross-list)
- [x] Figures: `paper/figs/*.png` (5 files)
- [x] LaTeX source: `paper/draft.tex`
- [ ] Compile with XeLaTeX or LuaLaTeX (Unicode math); `pdflatex` may need the `unicode-math` path
- [ ] Include `figs/` in the arXiv source bundle
- [ ] Final read of the PDF
- [ ] Conflict of interest: none
- [ ] Funding: none

## Suggested cover letter (short)

> This manuscript reports a numerical audit and experimental exclusion of a scalar-field–plasma fifth-force model. The solver passes analytic and discrete validation tests, but the benchmark parameter point is excluded by MICROSCOPE, the model exhibits no density screening in copper, and the remaining chameleon window lies inside the published quantum Casimir pressure exclusion region. The paper is a negative-result study; it does not claim a new force. All code and data are available in the linked repository.

## Files to upload

A pre-built bundle is available at `paper/arxiv-submission.zip` (contains `draft.tex` and `figs/*.png`). Alternatively, upload:

- `draft.tex`
- `figs/fig1_geometry.png`
- `figs/fig2_ei_ee.png`
- `figs/fig3_beta_kappa.png`
- `figs/fig4_constraints.png`
- `figs/fig5_negative_energy.png`
- optional: `draft.bbl` (not needed; references are manual)
