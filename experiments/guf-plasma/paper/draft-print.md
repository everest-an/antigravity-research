# A numerical audit of a scalar-field–plasma fifth force: benchmark solver and constraints from existing experiments

**Draft v0.9. Claims separated into benchmark and chameleon branch; e⁺e⁻ temperature scan, zero-offset scaling with the wall source, β-screening scan, and digitized Casimir boundary added; fixed-$N$ normalization and interface derivatives corrected so the coaxial solver is second-order; a scaling no-go for unscreened plasma sources is added, the chameleon slab is solved nonlinearly, and a $(M_c,\Lambda)$ parameter-space map is computed. All numbers are reproducible from the scripts listed in Appendix D.**

**ANMUNING**  
*Everest Holdings Group Co., Limited*

## Abstract

Light scalars coupled to a plasma have been proposed as sources of anomalous forces. We test this proposal with one-dimensional planar and coaxial solvers that keep the fixed-particle-number and fixed-chemical-potential ensembles separate, and validate them against analytic Bessel, discrete-Gauss, second-order grid, and boundary tests. A scaling argument then closes the unscreened channel: for a universal coupling the fifth force at distance $r$ is $2\beta^2(1+mr)e^{-mr}$ times the Newtonian force of the same mass, so a plasma is 11 orders of magnitude weaker per unit volume than solid copper and its own solid electrodes dominate—at $\beta=10$ a 10 kg electrode already produces $1.5\times10^{-6}$ m/s$^2$ at 0.3 m. At the benchmark coupling $\beta=\kappa=10^{-4}$, MICROSCOPE excludes the unscreened fifth force by a factor $\sim4\times10^{6}$. The cosine-plus-exponential model shows no density screening: the copper density term is 28 orders of magnitude below the bare mass. Screening would require $\beta\approx7.7\times10^{9}$, 17 orders above the MICROSCOPE bound. For the chameleon branch at $\beta=10$ ($M_c=0.1\,M_{\mathrm{Pl}}$), the only window that a plasma source can reach ($\Lambda\sim10^{-6}$ eV) lies inside the quantum Casimir pressure exclusion region; the full nonlinear slab solution confirms the thin-shell picture, with a $10^{-7}$ m wall layer. Charge symmetry does not cancel the scalar source: the electron–positron trace is mass-weighted and changes sign at $T=2m_e/3$. In the coaxial geometry the total field changes sign at $T\approx3.46\,m_e$, because the copper wall adds a positive offset that scales linearly with the wall density. A purely electromagnetic coupling produces a field but no fifth force. A viable successor therefore needs screening, a non-universal coupling, or a different mechanism.

## 1. Introduction

Light scalar fields are generic in modified gravity and dark-energy models. A scalar coupled to matter with strength $\beta/M_{\mathrm{Pl}}$ produces a fifth force, which existing experiments constrain unless the field is screened in dense environments [1,2]. The chameleon mechanism is the canonical example: the scalar mass increases with ambient density, so laboratory tests (torsion balances, atom interferometry, neutron experiments, and Casimir-force measurements) have excluded much of the parameter space [2–6].

A separate proposal, often called the global unified field (GUF), couples such a scalar to a plasma and suggests that plasma-based devices could produce anomalous forces or control the field. Three channels are claimed: a matter coupling $\beta$, an electromagnetic coupling $\kappa$, and a negative-energy or metric-engineering channel. The first two are ordinary scalar-tensor physics and can be tested with existing data. The third requires macroscopic negative energy, which quantum inequalities tightly constrain [7]. The open question is whether the plasma provides a source or a screening environment that evades the existing bounds.

Here we answer that question for the two ordinary channels. We build one-dimensional planar and coaxial solvers with fixed-$N$ and fixed-$\mu$ ensembles, validate them against analytic and discrete identities, and confront two representative parameter choices with existing constraints: a benchmark point ($\beta=\kappa=10^{-4}$, $m_0=0.1$) and a chameleon branch ($\beta=10$, $M_c=0.1\,M_{\mathrm{Pl}}$). A scaling argument, independent of the solver, shows that an unscreened plasma is the weakest scalar source in the device and that its own electrodes bound it; only a screened model can escape, and that window is tested with the solver and the Casimir bound and solved nonlinearly. We do not test the negative-energy channel; it lies outside the model studied here.

The paper is organized as follows. Section 2 specifies the model. Section 3 describes the solver and its validation. Section 4 presents the results. Section 5 compares with MICROSCOPE, atomic-clock, and Casimir constraints. Section 6 discusses the implications and limits. Section 7 concludes.

## 2. Model

### 2.1 Action and field equations

We use natural units $c=\hbar=k_B=1$ and metric signature $(-,+,+,+)$. The action is

$$S=\int d^4x\sqrt{-g}\left[\frac{M_{\mathrm{Pl}}^2}{2}R-\frac12(\partial\Phi)^2-V(\Phi)-\frac14 B_F(\Phi)F_{\mu\nu}F^{\mu\nu}\right]+S_{\mathrm{m}}, $$

with

$$S_{\mathrm{m}}=-\sum_s\int m_{s,0}A_s(\Phi)\,ds+\sum_s q_s\int A_\mu dx^\mu, $$

$$m_s(\Phi)=m_{s,0}A_s(\Phi),\qquad \alpha_s(\Phi)=\frac{d\ln A_s}{d\Phi}. $$

Variation gives

$$\Box\Phi=V_{,\Phi}+\frac14 B_{F,\Phi}F_{\mu\nu}F^{\mu\nu}-\sum_s\alpha_sT_s, $$

$$\nabla_\mu\left(B_FF^{\mu\nu}\right)=J^\nu. $$

For the benchmark we take the dilaton-like (D) branch,

$$A_s(\Phi)=e^{\beta_s\Phi/M_{\mathrm{Pl}}},\qquad B_F(\Phi)=e^{\kappa\Phi/M_{\mathrm{Pl}}},\qquad V(\Phi)=m_0^2f^2\left[1-\cos(\Phi/f)\right], $$

with $\beta_s=\beta$ for all species, and $\kappa$ independent. The pNGB (P) branch replaces the exponential by a periodic coupling; the two branches are not mixed. In this paper the D branch is used for the benchmark; the cosine potential supplies the scalar mass.

### 2.2 Thermodynamics: fixed $N$ versus fixed $\mu$

For a non-relativistic ideal gas,

$$n_s=g_s\left(\frac{m_sT_s}{2\pi}\right)^{3/2}\exp\left[\frac{\mu_s-m_s-q_s\varphi}{T_s}\right]. $$

Two ensembles must be distinguished:

- **Fixed $\mu$ (open):** $\mu_s$ is held fixed; the plasma can exchange particles with a reservoir. This is the appropriate ensemble for a biased electrode.
- **Fixed $N$ (closed):** $N_s=\int n_s\,dV$ is held fixed, and $\mu_s$ is eliminated in favour of $N_s$. The solver uses a reference density $n_{s0}$,
$$n_s=n_{s0}\left(\frac{m_s}{m_{s,0}}\right)^{3/2}\exp\left[-\frac{m_s-m_{s,0}}{T_s}-\frac{q_s\varphi}{T_s}\right],\qquad n_{s0}=\frac{N_s}{\int S_s\,dV}, $$
which avoids the exponential of $\mu_s/T_s$ and enforces $N_s$ exactly. Here $S_s$ is the normalized shape factor (the exponential in eq. (7) evaluated at the reference mass), so that $\int n_s\,dV=N_s$.

The two ensembles are not interchangeable. In the coaxial runs we report both; at $R=40$ m the difference in $\max|\Phi|$ is 2.1%.

### 2.3 Trace and the e–i / e⁺e⁻ distinction

For a non-relativistic ideal gas the trace is

$$T_s=-n_s\left(m_s-\tfrac32T_s\right). $$

The scalar source is $-\alpha_sT_s=+\alpha_sn_s(m_s-\tfrac32T_s)$. For an electron–ion plasma at $T\ll m_i$, the ion term $\sim n_im_i$ dominates. For an electron–positron plasma, both species have $m_s=m_e$, and the trace is

$$T_{\mathrm{pl}}=-2n\left(m_e-\tfrac32T_e\right). $$

This vanishes at $T_e=\tfrac23m_e$, is negative for $T_e>\tfrac23m_e$, and positive for $T_e<\tfrac23m_e$. **Charge symmetry does not imply a vanishing scalar source.** The sign flip is a testable feature of the e⁺e⁻ case.

### 2.4 One-dimensional equations

For the planar case, with $z$ the coordinate and $\varphi$ the electric potential,

$$-\frac{d}{dz}\left[B_F(\Phi)\frac{d\varphi}{dz}\right]=\rho_q,\qquad \rho_q=\sum_sq_sn_s, $$

$$\Phi''=V_{,\Phi}-\frac12B_{F,\Phi}\varphi'^2+\sum_s\alpha_sn_s\left(m_s-\tfrac32T_s\right). $$

For the coaxial case, with cylindrical radius $r$,

$$\frac1r\frac{d}{dr}\left(rB_F\frac{d\varphi}{dr}\right)=-\rho_q, $$

$$\frac1r\frac{d}{dr}\left(r\frac{d\Phi}{dr}\right)=V_{,\Phi}-\frac12B_{F,\Phi}\varphi'^2+\sum_s\alpha_sn_s\left(m_s-\tfrac32T_s\right). $$

![](figs/fig1_geometry.png)

**Figure 1.** Coaxial geometry (regions I–IV) and the scalar profile $\Phi(r)$ for the electron–ion benchmark at $R=40$ m. The profile is drawn from the sample values in the JSON output of `radial.mjs`.

## 3. Numerical method and validation

### 3.1 Planar solver

The planar solver uses a uniform grid, central differences, and a tridiagonal Thomas algorithm. The nonlinear system is solved by Picard iteration with under-relaxation ($\omega=0.2$). The electric potential is solved on the plasma region with Dirichlet boundary conditions at the electrodes; the scalar field is solved on the full domain with the material source in the walls and the plasma source in the gap.

### 3.2 Coaxial solver

The coaxial geometry has four regions: inner copper electrode ($0<r<a$), plasma and sheath ($a<r<b$), outer copper wall ($b<r<c$), and vacuum ($c<r<R$). The radial operator is discretized in conservative form,

$$\frac1r\frac{d}{dr}\left(rB_F\frac{d\varphi}{dr}\right)\simeq\frac{1}{r_i}\frac{r_{i+1/2}B_{i+1/2}(\varphi_{i+1}-\varphi_i)-r_{i-1/2}B_{i-1/2}(\varphi_i-\varphi_{i-1})}{h^2}, $$

with the axis row replaced by $4/h^2$. The discrete Gauss law is checked independently:

$$\int\rho_q\,2\pi r\,dr=2\pi\left(r_aB_F\varphi'_a-r_bB_F\varphi'_b\right). $$

### 3.3 Validation

| Test | Result |
|---|---|
| Bessel benchmark, $N=601$, $h=0.01$ | $\max\vert\text{FD}-\text{Bessel}\vert=2.35\times10^{-6}$ |
| Grid refinement at $R=40$ m ($h=0.02/0.01/0.005$) | $\Phi(1)=-1.32379535/-1.32379565/-1.32379572$; observed order $p=2.00$; gradient order $p=1.99$ |
| Domain extension ($h=0.01$ m, $R=6/12/24/40/60$ m) | $\Delta\Phi=42.7\%/14.4\%/1.5\%/0.065\%/0$; $\Delta\text{grad}=2.2\%/0.55\%/0.05\%/0.002\%/0$ |
| Discrete Gauss law | absolute residual $\sim5\times10^{-10}$ |
| Scalar equation residual | $\sim3\times10^{-10}$ relative |
| Poisson residual | $\sim6\times10^{-10}$ relative |

The discretization is second order in fixed-radius field values and in the interface gradient: at $R=40$ m the observed orders are $p=2.00$ for $\Phi(1)$ and $p=1.99$ for $\max|d\Phi/dr|$, and $R=6$ m gives the same orders. (The previously reported order of $\approx1.6$ came from two quadrature errors in the fixed-$N$ normalization and from a centered-difference stencil crossing the source jump at material interfaces; all three are fixed.) The pure operator reproduces the Bessel solution with second-order accuracy. The discrete maximum $\max|\Phi|$ is sampled at grid points near a flat peak and carries a $10^{-7}$ phase wobble; fixed-radius values and the gradient do not.

## 4. Results

### 4.1 Electron–ion versus electron–positron

At $N=4001$, $R=40$ m, fixed $N$ ($N_e=N_i=25$), $V_b=0.5$:

| Quantity | e–i | e⁺e⁻ | Ratio |
|---|---|---|---|
| $\max\vert\Phi\vert$ | $1.3238$ | $5.057\times10^{-3}$ | 262 |
| $\max\vert d\Phi/dr\vert$ | $0.2294$ | $8.074\times10^{-4}$ | 284 |
| $\max\vert a_\Phi\vert=\beta\vert\nabla\Phi\vert$ | $2.294\times10^{-5}$ | $8.074\times10^{-8}$ | 284 |
| $\max\vert E_r\vert$ | $0.6873$ | $0.6741$ | 1.02 |
| Discrete Gauss (relative) | $5.7\times10^{-8}$ | $1.9\times10^{-6}$ | — |

The e⁺e⁻ field is smaller by a factor 262 because the source is mass-weighted: in e–i the ion term is $\approx1834n_i$, while in e⁺e⁻ both terms are $-0.5n$ at $T=m_e$. The electric field is almost identical, since it is fixed by the charge distribution; only the scalar field distinguishes the masses.

![](figs/fig2_ei_ee.png)

**Figure 2.** Electron–ion versus electron–positron: $\max|\Phi|$ and $\max|a_\Phi|$ on a logarithmic scale. The e⁺e⁻ field is 262 times smaller but not zero.

The temperature dependence separates the plasma trace from the device field. At fixed geometry and particle number, we varied $T_e=T_i=T$ from $0.1$ to $6\,m_e$. The plasma trace $T_{\mathrm{pl}}=-2n(m-\tfrac32T)$ changes sign at $T=\tfrac23m_e$, but the total field $\Phi(0)$ crosses zero only at $T=3.456\,m_e$ (linear interpolation between the last negative and first positive points in the table below). The copper wall contributes a positive source, so the device field is offset from the plasma trace. The field magnitude reaches a minimum near the crossing.

| $T/m_e$ | $m-\tfrac32T$ | $\Phi(0)$ | sign |
|---|---|---|---|
| 0.1 | $0.85$ | $-6.69\times10^{-3}$ | − |
| 0.5 | $0.25$ | $-5.87\times10^{-3}$ | − |
| 0.6667 | $-5.0\times10^{-5}$ | $-5.54\times10^{-3}$ | − |
| 1.0 | $-0.50$ | $-4.88\times10^{-3}$ | − |
| 2.0 | $-2.00$ | $-2.89\times10^{-3}$ | − |
| 3.0 | $-3.50$ | $-9.05\times10^{-4}$ | − |
| 3.4 | $-4.10$ | $-1.11\times10^{-4}$ | − |
| 3.45 | $-4.18$ | $-1.12\times10^{-5}$ | − |
| 3.46 | $-4.19$ | $8.65\times10^{-6}$ | + |
| 3.5 | $-4.25$ | $8.81\times10^{-5}$ | + |
| 4.0 | $-5.00$ | $1.08\times10^{-3}$ | + |
| 6.0 | $-8.00$ | $5.05\times10^{-3}$ | + |

**Table.** Temperature scan of the e⁺e⁻ coaxial benchmark ($N=2001$, $R=20$ m, fixed $N$, $T_e=T_i=T$). The trace zero at $T=2m_e/3$ does not coincide with the device-field zero at $T=3.456\,m_e$.

The offset is not a universal constant: it is the wall source. Because the scalar equation is affine in the plasma source $n(m-\tfrac32T)$ while the wall source $\beta\rho_w A(\Phi)$ is $T$-independent, the device field is of the form $\Phi(0)=c_0+c_1(1-\tfrac32T)$, with $c_0$ the wall bias at $T=\tfrac23m_e$. Scanning the wall density $\rho_w$ at fixed geometry confirms this: $c_1=-1.324\times10^{-3}$ is independent of $\rho_w$ (fit residual $<6\times10^{-4}$ relative), and the offset $T^*-2m_e/3$ scales linearly with $\rho_w$ over a factor 16,

| $\rho_w$ | 2.5 | 5 | 10 | 20 | 40 |
|---|---|---|---|---|---|
| $T^*/m_e$ | 1.355 | 2.055 | 3.456 | 6.256 | 11.856 |
| $(T^*-\tfrac23m_e)/\rho_w$ | 0.2753 | 0.2777 | 0.2789 | 0.2795 | 0.2797 |

so that $T^*-2m_e/3=0.278\,\rho_w$ (mean; spread 1.6%). Removing the wall ($\rho_w\to0$) returns the zero to $2m_e/3$. Two consequences follow. (i) A pair plasma at $T=2m_e/3$ is a scalar-null source, and the sign of its fifth force reverses as $T$ crosses that value; a device with screened or low-density walls would show the reversal at $2m_e/3$ rather than at $3.46\,m_e$. (ii) Measuring $T^*$ and the geometry fixes the wall bias, so the pair-plasma scan is a null test of the trace coupling rather than a probe of an unknown offset.

### 4.2 Matter versus electromagnetic coupling

The planar suite separates $\beta$ (matter) from $\kappa$ (EM):

| Case | $\beta$ | $\kappa$ | $\max\vert\Phi\vert$ | $\max\vert a_\Phi\vert$ |
|---|---|---|---|---|
| Baseline | 0 | 0 | 0 | 0 |
| A ($\kappa$ only) | 0 | $10^{-4}$ | $8.66\times10^{-7}$ | **0** |
| B ($\beta$ only) | $10^{-4}$ | 0 | $2.08\times10^{-1}$ | $8.99\times10^{-6}$ |
| C ($\beta+\kappa$) | $10^{-4}$ | $10^{-4}$ | $2.08\times10^{-1}$ | $8.99\times10^{-6}$ |

The $\kappa$-only case produces a scalar field but **no fifth force**, because $a_\Phi=-\beta\nabla\Phi/M_{\mathrm{Pl}}$ is proportional to $\beta$. A purely electromagnetic coupling changes the effective fine-structure constant, not the force on matter. This is a clean no-go for "EM-only" GUF variants.

![](figs/fig3_beta_kappa.png)

**Figure 3.** Matter coupling $\beta$ versus electromagnetic coupling $\kappa$. Case A ($\kappa$ only) has a field but zero fifth force; cases B and C are indistinguishable at this precision.

### 4.3 Coaxial benchmark

At $R=40$ m, $N=4001$, fixed $N$:

| Quantity | fixed $N$ | fixed $\mu$ |
|---|---|---|
| $\max\vert\Phi\vert$ | 1.3238 | 1.2972 |
| $\max\vert d\Phi/dr\vert$ | 0.2294 | 0.2247 |
| $\max\vert a_\Phi\vert$ | $2.294\times10^{-5}$ | $2.247\times10^{-5}$ |
| $\max\vert E_r\vert$ | 0.6873 | 0.5287 |

The two ensembles differ by 2.1% at $R=40$; at $R=6$ they differ by 10%, because the ensemble difference is entangled with the domain truncation. This is a caution for any comparison: the domain must be large enough before the ensembles are compared.

### 4.4 Chameleon: linearized check and full nonlinear slab

For the exponential chameleon $V=M^4e^{M/\phi}$ with $M=10^{-15}$ GeV, $\beta=10$, and $L=0.3$ m, the linearized outer solution gives $m_{\mathrm{eff}}=2.18\times10^{-15}$ GeV, range $9.05$ cm, $\kappa=Lm_{\mathrm{eff}}=3.31$, and a midpoint field $\chi_{\mathrm{mid}}=0.648$ in units of the plasma minimum $\phi_{\mathrm{pl}}$. The copper wall ($\chi_c=\phi_{\mathrm{Cu}}/\phi_{\mathrm{pl}}=4.44\times10^{-2}$) pulls the field below its plasma minimum; the plasma is not "free".

We also solved the full nonlinear equation for the same slab, $\chi''=C_0[1-\chi^{-2}e^{a(\chi^{-1}-1)}]$ with $C_0=(LM)^2u_{\mathrm{pl}}^3e^{u_{\mathrm{pl}}}=3.812$ and $a=u_{\mathrm{pl}}=0.881$, using its first integral and the half-width condition; a Dormand–Prince RK45 shooting check from the centre reproduces $\chi_{\mathrm{wall}}$ to $10^{-5}$ and $|\chi'_{\mathrm{wall}}|$ to $4\times10^{-4}$ relative. The nonlinear solution is much closer to the plasma minimum ($\chi_{\mathrm{mid}}=0.854$ instead of $0.648$) and much steeper at the wall ($\chi'(0)=3.81\times10^4$ instead of $2.94$); the excess slope is confined to the last $\sim10^{-7}$ m. In physical units the wall gradient is $\nabla\phi=2.85\times10^{-26}$ GeV$^2$, i.e. $a_\Phi=\beta|\nabla\phi|/M_{\mathrm{Pl}}=1.17\times10^{-43}$ GeV $=5.3\times10^{-11}$ m/s$^2$. This is an internal boundary-layer gradient, not an external signal: applying the spherical thin-shell factor $\Delta R/R=3.0\times10^{-10}$ leaves $1.6\times10^{-20}$ m/s$^2$ at the surface, five orders below the $10^{-15}$ m/s$^2$ atom-interferometry threshold, before the Yukawa factor. (The earlier linear estimate of $a_\Phi$ omitted the $1\,{\mathrm{m}}=5.07\times10^{15}$ GeV$^{-1}$ conversion; the corrected linearized value is $9.0\times10^{-48}$ GeV $=4.1\times10^{-15}$ m/s$^2$.)

| Quantity | Linearized | Full nonlinear |
|---|---|---|
| $\chi_{\mathrm{mid}}$ | 0.648 | 0.854 |
| $\chi'(0)$ | $2.94$ | $3.81\times10^4$ |
| $\nabla\phi$ (GeV$^2$) | $2.20\times10^{-30}$ | $2.85\times10^{-26}$ |
| $a_\Phi$ at wall (GeV) | $9.03\times10^{-48}$ | $1.17\times10^{-43}$ |

**Table.** Exponential chameleon slab ($M=10^{-15}$ GeV, $\beta=10$, $L=0.3$ m): linearized versus full nonlinear solution. Both put the plasma at its minimum; the nonlinear solution confirms strong screening rather than removing it.

## 5. Constraints

### 5.1 MICROSCOPE

For an unscreened light scalar, the fifth force relative to Newton is

$$\frac{F_5}{F_N}=2\beta^2. $$

For $\beta=10^{-4}$, $F_5/F_N=2\times10^{-8}$. MICROSCOPE 2022 gives $|\eta|\lesssim5\times10^{-15}$ [9], so the benchmark is excluded by

$$\frac{2\times10^{-8}}{5\times10^{-15}}\approx4\times10^{6}. $$

A viable unscreened model requires $\beta\lesssim5\times10^{-8}$.

### 5.2 Density screening

For the cosine potential with exponential coupling,

$$m_{\mathrm{eff}}^2=m_0^2\cos(\Phi/f)+\frac{\beta^2\rho}{M_{\mathrm{Pl}}^2}A(\Phi). $$

For copper, $\rho_{\mathrm{Cu}}=8.96$ g/cm$^3=3.9\times10^{-17}$ GeV$^4$, $M_{\mathrm{Pl}}=2.435\times10^{18}$ GeV, $\beta=10^{-4}$, $m_0=0.1$ m$^{-1}$:

$$\frac{\beta^2\rho_{\mathrm{Cu}}/M_{\mathrm{Pl}}^2}{m_0^2}\approx1.7\times10^{-28}. $$

The density term is 28 orders of magnitude below the bare mass. **The cosine-plus-exponential model does not screen in copper at the benchmark.** Varying $\beta$ does not help: the ratio scales as $\beta^2$, so $R=1$ requires $\beta\approx7.7\times10^{9}$, while MICROSCOPE requires $\beta\lesssim5\times10^{-8}$. The two conditions are separated by 17 orders of magnitude, so no $\beta$ satisfies both. A chameleon interpretation therefore requires a runaway potential or a non-universal coupling, not a different $\beta$.

### 5.3 Chameleon mapping and Casimir

Mapping to the Ratra–Peebles $n=1$ chameleon $V=\Lambda^5/\phi$ with coupling $A=e^{\phi/M_c}$ ($\beta=M_{\mathrm{Pl}}/M_c$), the dark-energy-scale point $\Lambda=2.4$ meV is electrode-dominated: $\Delta R/R=5.7\%$ and the electrode residual is $8.4\times10^{-8}$ m/s$^2$, six orders above the plasma signal. The only surviving window is ultralight, $\Lambda\sim10^{-15}$ GeV ($10^{-6}$ eV), where the electrode is screened to $\sim3\times10^{-10}$ and the plasma signal can reach $8.8\times10^{-15}$ m/s$^2$ at 5 cm. However, we digitized the boundary of the **Quantum Casimir pressure** region from the published vector figure (Fig. 1b of Ref. [4]): at $M_c/m_{\mathrm{pl}}=0.1$ the top of the region is $\log_{10}(\Lambda/{\mathrm{eV}})\approx-3.82$ ($\Lambda\approx1.5\times10^{-4}$ eV). The candidate point $\Lambda=10^{-6}$ eV lies 2.2 orders of magnitude inside the region. The window is therefore excluded at the stated confidence level; the digitized boundary and the script are in the repository. A full map of this exclusion over the $(M_c,\Lambda)$ plane is given in §6.4 (Figure 6).

### 5.4 Atomic clocks and the $\kappa$ channel

The electromagnetic coupling shifts the fine-structure constant:

$$\frac{\Delta\alpha_{\mathrm{em}}}{\alpha_{\mathrm{em}}}=-\frac{\kappa}{M_{\mathrm{Pl}}}\Delta\Phi. $$

For $\kappa=10^{-4}$ and $\Delta\Phi/M_{\mathrm{Pl}}\sim1$ (the benchmark unit choice), $\Delta\alpha/\alpha\sim10^{-4}$, many orders above atomic-clock sensitivities ($\sim10^{-18}$) [10]. The bound is unit-dependent; a quantitative comparison requires the physical normalization of $\Phi$, which the benchmark does not fix. We state this as an order-of-magnitude constraint, not a precise exclusion.

![](figs/fig4_constraints.png)

**Figure 4.** Exclusion factors at the benchmark point. MICROSCOPE and the atomic-clock estimate are direct; the density-screening factor shows that the copper term is negligible. The Casimir exclusion of §5.3 is a separate, parameter-space constraint and is not shown as a factor.

## 6. Discussion

Taken together, the results exclude the benchmark point and the chameleon window studied here. The solver is validated, but the model fails at three independent points: the benchmark coupling is excluded by MICROSCOPE, the cosine-plus-exponential model does not screen in copper, and the chameleon window lies inside the Casimir exclusion. Each failure would be sufficient; together they leave no adjustable parameter at these two parameter choices.

### 6.1 Why a plasma is a weak scalar source: a scaling no-go

For a universal, unscreened coupling, the fifth force at distance $r$ from a source of mass $M_s$ is

$$\frac{a_5(r)}{a_N(r)}=2\beta^2(1+mr)e^{-mr},\qquad a_N(r)=\frac{GM_s}{r^2}. $$

The ratio depends only on $\beta$ and the range $1/m$. Temperature, ionization fraction, particle number, and composition enter only through $M_s$ (for a non-relativistic gas, through $\int n_s m_s\,dV$). Two consequences close the unscreened channel without solving any field equation.

First, per unit volume a plasma is a poor source. At $n_e=10^{18}$ m$^{-3}$ a copper plasma has $\rho=1.06\times10^{-7}$ kg/m$^3$, $8.5\times10^{10}$ times less than solid copper, and a hydrogen plasma $1.7\times10^{-9}$ kg/m$^3$. Any fifth force a plasma produces, a solid block of the same volume produces eleven orders of magnitude more strongly.

Second, the device's own electrodes are solid. At $\beta=10$ an unscreened $10$ kg copper electrode at $0.3$ m already produces $a_5=1.5\times10^{-6}$ m/s$^2$, nine orders above the $10^{-15}$ m/s$^2$ threshold and eight orders above the $1\text{ m}^3$ copper-plasma signal at the same distance. Short-range gravitational tests at centimetre scales therefore bound the electrodes long before the plasma signal becomes detectable. The "plasma amplification" of an unscreened model is an artefact of omitting the walls.

| Source | Mass (kg) | $a_N$ (m/s$^2$) | $a_5$, $\beta=10^{-4}$ | $a_5$, $\beta=10$ |
|---|---|---|---|---|
| H plasma | $1.7\times10^{-9}$ | $1.2\times10^{-18}$ | $2.5\times10^{-26}$ | $2.5\times10^{-16}$ |
| Cu plasma | $1.1\times10^{-7}$ | $7.8\times10^{-17}$ | $1.6\times10^{-24}$ | $1.6\times10^{-14}$ |
| Solid Cu | $8.96\times10^3$ | $6.6\times10^{-6}$ | $1.3\times10^{-13}$ | $1.3\times10^{-3}$ |
| Electrode (10 kg) | $10$ | $7.4\times10^{-9}$ | $1.5\times10^{-16}$ | $1.5\times10^{-6}$ |

**Table.** Unscreened fifth-force signal of laboratory sources at $r=0.3$ m from eq. (22) with $mr\ll1$. All sources are 1 m$^3$ except the electrode; plasma densities are $n=10^{18}$ m$^{-3}$. The plasma is always the weakest source in the room.

Screening is therefore the only route by which a plasma can outshine its electrodes: a dense solid is thin-shell suppressed while a dilute plasma is not. That is the chameleon branch of §4.4, whose only surviving window is excluded by the Casimir bound (§5.3). The same scaling explains the e$^+$e$^-$ result from the other side: charge symmetry does not cancel the mass-weighted trace, which changes sign at $T=2m_e/3$, and in the coaxial geometry the total field crosses zero at $T\approx3.46\,m_e$ through a wall offset that scales linearly with $\rho_w$ (§4.1). The $\beta$ scan agrees: density screening needs $\beta\approx7.7\times10^{9}$ while MICROSCOPE requires $\beta\lesssim5\times10^{-8}$, so no single $\beta$ satisfies both.

### 6.2 What would survive

Three routes could change the conclusion, and each requires a different model rather than a different parameter point.

*Asymmetric screening.* A screened potential with a thin shell in the electrodes could suppress the electrode background while leaving the plasma unscreened. This is the chameleon branch of §4.4: the thin-shell factor $3.0\times10^{-10}$ does bring the $10$ kg electrode below threshold, but the parameter window that makes the plasma signal observable lies inside the Casimir region (§5.3). A viable potential must satisfy both conditions at once.

*Non-universal coupling.* A coupling that selects a species cannot evade the electrode bound for an ordinary species: the wall contains every standard-model species at $10^{11}$–$10^{12}$ times the plasma number density ($n_{\mathrm{Cu}}=8.5\times10^{28}$ m$^{-3}$ and $n_e=2.5\times10^{30}$ m$^{-3}$ versus $10^{18}$ m$^{-3}$), so the wall still dominates by the same factor. Selectivity helps only if it targets a species absent from the walls. The natural candidate, positrons, makes the coupling odd under charge conjugation; a Lorentz-invariant scalar cannot couple to a C-odd density at leading order, and a pseudoscalar coupling to $F\tilde F$ is a total derivative. A viable version therefore requires a new species, such as a dark-sector plasma—a different model, not a variant of this one.

*Different source or observable.* A Lorentz-invariant scalar couples to the trace $T^\mu{}_{\mu}=-\rho+3p$; the pressure term is part of the same trace, not an independent knob. For a non-relativistic plasma $3p/\rho\simeq3T/m\le1$, and a relativistic gas has vanishing trace; hence $|T^\mu{}_{\mu}|\le nm$, maximal at $T=0$ and zero at $T=2m/3$. There is no pressure-driven amplification. Coupling to $T_{00}$ or to an anisotropic stress requires a preferred frame and is bounded by the same equivalence-principle data. A different observable—a drift of fundamental constants, a composition-dependent force—is bounded by atomic-clock data (§5.4); a much smaller $\kappa$ could keep the $\alpha_{\mathrm{em}}$ shift unobservable, at the cost of the signal. None of these is described by the action studied here.

### 6.3 Negative energy and the warp/wormhole route

The negative-energy channel lies outside this paper. A companion audit finds that the Casimir limit is $10^6$–$10^8$ J, while warp [8], wormhole, and antigravity requirements are $10^{26}$–$10^{44}$ J, a gap of 17–35 orders of magnitude. Quantum inequalities forbid storing negative energy for macroscopic times [7], and a parameter sweep over bubble radius, speed, and wall thickness finds no macroscopic corner. This closes the third channel for the same model class.

![](figs/fig5_negative_energy.png)

**Figure 5.** Negative-energy ledger: the optimistic Casimir limit ($4.3\times10^{8}$ J for a 1 m³ nanolaminate) versus the requirements of antigravity, warp, and wormhole configurations. The vertical axis is logarithmic; the gap is 17–35 orders of magnitude.

### 6.4 Parameter-space map

To go beyond the two representative points, we solved the $n=1$ Ratra–Peebles chameleon on a $321\times221$ grid over $\log_{10}(M_c/m_{\mathrm{Pl}})\in[-20,2]$ and $\log_{10}(\Lambda/{\mathrm{eV}})\in[-10,7]$, computing at each point the electrode thin-shell residual $a_{\mathrm{el}}$ and the plasma signal $a_{\mathrm{pl}}$, both with the Yukawa range factor. Figure 6 shows the two threshold contours $a_{\mathrm{el}}=10^{-15}$ m/s$^2$ (electrode hidden, blue) and $a_{\mathrm{pl}}=10^{-15}$ m/s$^2$ (plasma visible, orange), and the band where both hold (green dashed). Of the viable band, 97% lies inside the digitized quantum Casimir pressure exclusion region (pink); the remaining 3% is at the grid edges, outside the digitized range. At the candidate point ($M_c=0.1\,m_{\mathrm{Pl}}$, $\Lambda=10^{-6}$ eV) the two conditions are met ($a_{\mathrm{el}}=3.0\times10^{-16}$ m/s$^2$, $a_{\mathrm{pl}}=1.6\times10^{-14}$ m/s$^2$), but the point is Casimir-excluded. No region of the plane satisfies all three conditions simultaneously for this potential. The map is the template for testing a successor potential: the contours recompute from $V$ alone.

![](figs/fig6_parameter_space.png)

**Figure 6.** Parameter-space map for the $n=1$ chameleon. Blue: electrode hidden ($a_{\mathrm{el}}=10^{-15}$). Orange: plasma visible ($a_{\mathrm{pl}}=10^{-15}$). Green dashed: the band where both hold. Pink: the quantum Casimir pressure exclusion region digitized from Ref. [4]; 97% of the viable band lies inside it.

### 6.5 Limitations

The limitations affect the accuracy of specific claims, not the exclusions. The one-dimensional, isothermal, collisionless treatment omits sheath dynamics and can shift interface-adjacent fields. It cannot remove the MICROSCOPE exclusion, which depends on $\beta$ rather than on the profile. The copper interior is not solved, so the wall potential is a constant. The discretization is second order for fixed-radius field values and interface gradients (§3.3), so the remaining error is dominated by the physical approximations, not by the grid. The chameleon comparison uses the standard thin-shell approximation for the spherical electrode; the slab profile itself is solved nonlinearly (§4.4). The Casimir exclusion, however, is a parameter-space bound independent of the profile. The benchmark parameters are demonstration values, so a best-fit model would require its own parameter scan. Finally, the MICROSCOPE bound assumes an unscreened light scalar; screening would weaken it, which is why the density-screening check in §5.2 is essential. The scope is also limited: we study two representative parameter choices rather than a full scan over $\beta$, $\kappa$, $m_0$, $T_e/T_i$, and $n_e$. A full scan could identify other corners of the parameter space.

## 7. Conclusion

The scalar-field–plasma benchmark studied here passes numerical acceptance tests but fails existing experimental constraints. MICROSCOPE excludes the benchmark coupling by a factor $\sim4\times10^{6}$, the cosine-plus-exponential model does not screen in copper, and the chameleon window lies inside the quantum Casimir pressure exclusion region. Independently of the solver, the scaling relation $a_5/a_N=2\beta^2(1+mr)e^{-mr}$ shows that a plasma is the weakest scalar source per unit volume in the device, so an unscreened model is bounded by its own solid electrodes; screening is the only escape, and the surviving screened window is excluded by Casimir data. The electron–positron trace is not zero and changes sign at $T=2m_e/3$; in the coaxial geometry the total field changes sign at $T\approx3.46\,m_e$ through a wall offset that scales linearly with the wall density and vanishes with it. A $\kappa$-only coupling produces a field but no fifth force. The benchmark point and the chameleon window are not viable fifth-force candidates; excluding the full parameter space would require a dedicated scan. A viable successor must introduce screening, non-universal coupling, or a different mechanism, not a different parameter point.

## Appendix A. Numerical operators

The planar and coaxial operators are discretized in conservative form. The axis row uses the limit
$$\frac1r\frac{d}{dr}\left(r\frac{du}{dr}\right)\bigg|_{r=0}\simeq\frac{4(u_1-u_0)}{h^2}. $$
The Thomas algorithm solves the tridiagonal systems in $O(N)$.

## Appendix B. Convergence

See `results-convergence.md` for the full tables. The grid study at $R=40$ m gives $\Phi(1)=-1.32379535/-1.32379565/-1.32379572$ and $\max|d\Phi/dr|=0.2293728/0.2293744/0.2293748$ for $h=0.02/0.01/0.005$ m, with observed orders $2.00$ and $1.99$. The domain study gives $\Phi(1)$ within $1.5\%$ at $R=24$ m and $0.065\%$ at $R=40$ m relative to $R=60$ m; the gradient is within $0.05\%$ at $R=24$ m. The discrete Gauss residual is $\sim5\times10^{-10}$ absolute.

## Appendix C. Units and parameters

$M_{\mathrm{Pl}}=2.435\times10^{18}$ GeV; $m_e=1$, $m_i=1836$ in code units; $\beta=\kappa=10^{-4}$; $m_0=0.1$; $f=1$; $\rho_w=10$; $T_e=T_i=1$; $L=0.3$ m in the coaxial runs; $N_e=N_i=25$ (fixed $N$) or $n_0=1$ (fixed $\mu$).

## Appendix D. Reproducibility

```sh
node experiments/guf-plasma/solver.mjs --suite
node experiments/guf-plasma/radial.mjs --N 4001 --R 40
node experiments/guf-plasma/radial.mjs --N 4001 --R 40 --comp ee
node experiments/guf-plasma/ee-scan.mjs
node experiments/guf-plasma/param-scan.mjs
python experiments/guf-plasma/casimir_digitize.py Chameleonn=1.pdf
node experiments/guf-plasma/convergence.mjs
node experiments/guf-plasma/chameleon.mjs
node experiments/guf-plasma/zero-offset.mjs
node experiments/guf-plasma/parameter-space.mjs
```

## Acknowledgements

The author thanks the open-source scientific community for the tools used in this work (Node.js, Pandoc, and PyMuPDF), and acknowledges the public data and software cited in the text. This research received no external funding.

## Data availability

All scripts, tables, and figures are in this repository. The numerical results are generated by the commands in Appendix D; the figures by `paper/figures.mjs`. No proprietary data were used.

## References

[1] J. Khoury and A. Weltman, "Chameleon cosmology," *Phys. Rev. D* **69**, 044026 (2004); "Chameleon fields: Awaiting surprises for tests of gravity in space," *Phys. Rev. Lett.* **93**, 171104 (2004).

[2] C. Burrage and J. Sakstein, "Tests of chameleon gravity," *Living Rev. Rel.* **21**, 1 (2018), arXiv:1709.09071.

[3] C. Burrage and J. Sakstein, "A compendium of chameleon constraints," *JCAP* **11** (2016) 045, arXiv:1609.01192.

[4] H. Fischer, C. Käding, and M. Pitschmann, "Screened scalar fields in the laboratory and the solar system," arXiv:2405.14638 (2024).

[5] H. Lemmel *et al.*, "Neutron interferometry constrains dark energy chameleon fields," *Phys. Lett. B* **743**, 310 (2015).

[6] P. Hamilton *et al.*, "Atom-interferometry constraints on dark energy," *Science* **349**, 849 (2015).

[7] L. H. Ford and T. A. Roman, "Quantum field theory constrains traversable wormhole geometries," *Phys. Rev. D* **53**, 5496 (1996).

[8] M. Alcubierre, "The warp drive: hyper-fast travel within general relativity," *Class. Quantum Grav.* **11**, L73 (1994).

[9] P. Touboul *et al.* (MICROSCOPE), "MICROSCOPE mission: final results of the test of the equivalence principle," *Phys. Rev. Lett.* **129**, 121102 (2022).

[10] V. A. Dzuba, V. V. Flambaum, and A. J. Mansour, "Constraints on the variation of physical constants, equivalence principle violation, and a fifth force from atomic experiments," *Phys. Rev. D* **110**, 055022 (2024), arXiv:2402.09643.
