# arXiv submission metadata

## Title

A numerical audit of a scalar-field–plasma fifth force: benchmark solver and constraints from existing experiments

## Author

ANMUNING

Affiliation: Everest Holdings Group Co., Limited

## Abstract

Light scalars coupled to a plasma have been proposed as sources of anomalous forces. We test this proposal with one-dimensional planar and coaxial solvers that keep the fixed-particle-number and fixed-chemical-potential ensembles separate, and validate them against analytic Bessel, discrete-Gauss, second-order grid, and boundary tests. A scaling argument then closes the unscreened channel: for a universal coupling the fifth force at distance r is $2\beta^2(1+mr)e^{-mr}$ times the Newtonian force of the same mass, so a plasma is 11 orders of magnitude weaker per unit volume than solid copper and its own solid electrodes dominate—at $\beta=10$ a 10 kg electrode already produces $1.5\times10^{-6}$ m/s$^2$ at 0.3 m. At the benchmark coupling $\beta=\kappa=10^{-4}$, MICROSCOPE excludes the unscreened fifth force by a factor $\sim4\times10^{6}$. The cosine-plus-exponential model shows no density screening: the copper density term is 28 orders of magnitude below the bare mass. Screening would require $\beta\approx7.7\times10^{9}$, 17 orders above the MICROSCOPE bound. For the chameleon branch at $\beta=10$ ($M_c=0.1\,M_{\rm Pl}$), the only window that a plasma source can reach ($\Lambda\sim10^{-6}$ eV) lies inside the quantum Casimir pressure exclusion region; the full nonlinear slab solution confirms the thin-shell picture, with a $10^{-7}$ m wall layer. Charge symmetry does not cancel the scalar source: the electron–positron trace is mass-weighted and changes sign at $T=2m_e/3$. In the coaxial geometry the total field changes sign at $T\approx3.46\,m_e$, because the copper wall adds a positive offset that scales linearly with the wall density. A purely electromagnetic coupling produces a field but no fifth force. A viable successor therefore needs screening, a non-universal coupling, or a different mechanism.

## Categories

- Primary: `gr-qc` (General Relativity and Quantum Cosmology)
- Cross-list: `physics.plasm-ph` (Plasma Physics)
- Cross-list (optional): `hep-ph` (High Energy Physics – Phenomenology)

## Comments

17 pages, 6 figures, 8 tables. Code and data: `https://github.com/everest-an/antigravity-research`.

## License

CC BY 4.0 (recommended for maximum reuse; the repository is MIT-licensed for code).

## Submission checklist

- [x] Title and abstract
- [x] Author: ANMUNING, Everest Holdings Group Co., Limited
- [x] Categories: gr-qc (primary), physics.plasm-ph (cross-list)
- [x] Figures: `paper/figs/*.png` (6 files)
- [x] LaTeX source: `paper/draft.tex`
- [ ] Compile with XeLaTeX or LuaLaTeX (Unicode math); `pdflatex` may need the `unicode-math` path
- [ ] Include `figs/` in the arXiv source bundle
- [ ] Final read of the PDF
- [ ] Conflict of interest: none
- [ ] Funding: none

## Suggested cover letter (short)

> This manuscript reports a numerical audit of a scalar-field–plasma fifth-force model and its constraints from existing experiments. The solver passes analytic and discrete validation tests (second-order grid convergence). A scaling argument shows that an unscreened plasma is the weakest scalar source per unit volume and is bounded by the device's own solid electrodes, so screening is the only route to a signal; the benchmark point is excluded by MICROSCOPE, the cosine-plus-exponential model exhibits no density screening in copper, and the remaining chameleon window lies inside the published quantum Casimir pressure exclusion region. The paper is a negative-result study; it does not claim a new force. All code and data are available in the linked repository.

## Files to upload

A pre-built bundle is available at `paper/arxiv-submission.zip` (contains `draft.tex` and `figs/*.png`). Alternatively, upload:

- `draft.tex`
- `figs/fig1_geometry.png`
- `figs/fig2_ei_ee.png`
- `figs/fig3_beta_kappa.png`
- `figs/fig4_constraints.png`
- `figs/fig5_negative_energy.png`
- `figs/fig6_parameter_space.png`
- optional: `draft.bbl` (not needed; references are manual)
