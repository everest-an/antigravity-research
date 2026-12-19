# A numerical audit of a scalar-field–plasma fifth force: benchmark solver and constraints from existing experiments

**Draft v0.7. Claims separated into benchmark and chameleon branch; e⁺e⁻ temperature scan, β-screening scan, and digitized Casimir boundary added; fixed-$N$ normalization and interface derivatives corrected so the coaxial solver is second-order. All numbers are reproducible from the scripts listed in Appendix D.**

**ANMUNING**  
*Everest Holdings Group Co., Limited*

## Abstract

Light scalars coupled to a plasma have been proposed as sources of anomalous forces. We test this proposal with one-dimensional planar and coaxial solvers that keep the fixed-particle-number and fixed-chemical-potential ensembles separate, and validate them against analytic Bessel, discrete-Gauss, second-order grid, and boundary tests. We then confront two representative parameter choices with existing constraints. At the benchmark coupling $\beta=\kappa=10^{-4}$, MICROSCOPE excludes the unscreened fifth force by a factor $\sim4\times10^{6}$. The cosine-plus-exponential model shows no density screening: the copper density term is 28 orders of magnitude below the bare mass. Screening would require $\beta\approx7.7\times10^{9}$, 17 orders above the MICROSCOPE bound. For the chameleon branch at $\beta=10$ ($M_c=0.1\,M_{\rm Pl}$), the only window that a plasma source can reach ($\Lambda\sim10^{-6}$ eV) lies inside the quantum Casimir pressure exclusion region. Charge symmetry does not cancel the scalar source: the electron–positron trace is mass-weighted and changes sign at $T=2m_e/3$. In the coaxial geometry the total field changes sign at $T\approx3.46\,m_e$, because the copper wall adds a positive offset. A purely electromagnetic coupling produces a field but no fifth force. These results exclude the benchmark point and the chameleon window, and define the conditions for a screened successor.

## 1. Introduction

Light scalar fields are generic in modified gravity and dark-energy models. A scalar coupled to matter with strength $\beta/M_{\rm Pl}$ produces a fifth force, which existing experiments constrain unless the field is screened in dense environments [1,2]. The chameleon mechanism is the canonical example: the scalar mass increases with ambient density, so laboratory tests (torsion balances, atom interferometry, neutron experiments, and Casimir-force measurements) have excluded much of the parameter space [2–6].

A separate proposal, often called the global unified field (GUF), couples such a scalar to a plasma and suggests that plasma-based devices could produce anomalous forces or control the field. Three channels are claimed: a matter coupling $\beta$, an electromagnetic coupling $\kappa$, and a negative-energy or metric-engineering channel. The first two are ordinary scalar-tensor physics and can be tested with existing data. The third requires macroscopic negative energy, which quantum inequalities tightly constrain [7]. The open question is whether the plasma provides a source or a screening environment that evades the existing bounds.

Here we answer that question for the two ordinary channels. We build one-dimensional planar and coaxial solvers with fixed-$N$ and fixed-$\mu$ ensembles, validate them against analytic and discrete identities, and confront two representative parameter choices with existing constraints: a benchmark point ($\beta=\kappa=10^{-4}$, $m_0=0.1$) and a chameleon branch ($\beta=10$, $M_c=0.1\,M_{\rm Pl}$). We do not test the negative-energy channel; it lies outside the model studied here.

The paper is organized as follows. Section 2 specifies the model. Section 3 describes the solver and its validation. Section 4 presents the results. Section 5 compares with MICROSCOPE, atomic-clock, and Casimir constraints. Section 6 discusses the implications and limits. Section 7 concludes.

## 2. Model

### 2.1 Action and field equations

We use natural units $c=\hbar=k_B=1$ and metric signature $(-,+,+,+)$. The action is

$$S=\int d^4x\sqrt{-g}\left[\frac{M_{\rm Pl}^2}{2}R-\frac12(\partial\Phi)^2-V(\Phi)-\frac14 B_F(\Phi)F_{\mu\nu}F^{\mu\nu}\right]+S_{\rm m}, \tag{1}$$

with

$$S_{\rm m}=-\sum_s\int m_{s,0}A_s(\Phi)\,ds+\sum_s q_s\int A_\mu dx^\mu, \tag{2}$$

$$m_s(\Phi)=m_{s,0}A_s(\Phi),\qquad \alpha_s(\Phi)=\frac{d\ln A_s}{d\Phi}. \tag{3}$$

Variation gives

$$\Box\Phi=V_{,\Phi}+\frac14 B_{F,\Phi}F_{\mu\nu}F^{\mu\nu}-\sum_s\alpha_sT_s, \tag{4}$$

$$\nabla_\mu\left(B_FF^{\mu\nu}\right)=J^\nu. \tag{5}$$

For the benchmark we take the dilaton-like (D) branch,

$$A_s(\Phi)=e^{\beta_s\Phi/M_{\rm Pl}},\qquad B_F(\Phi)=e^{\kappa\Phi/M_{\rm Pl}},\qquad V(\Phi)=m_0^2f^2\left[1-\cos(\Phi/f)\right], \tag{6}$$

with $\beta_s=\beta$ for all species, and $\kappa$ independent. The pNGB (P) branch replaces the exponential by a periodic coupling; the two branches are not mixed. In this paper the D branch is used for the benchmark; the cosine potential supplies the scalar mass.

### 2.2 Thermodynamics: fixed $N$ versus fixed $\mu$

For a non-relativistic ideal gas,

$$n_s=g_s\left(\frac{m_sT_s}{2\pi}\right)^{3/2}\exp\left[\frac{\mu_s-m_s-q_s\varphi}{T_s}\right]. \tag{7}$$

Two ensembles must be distinguished:

- **Fixed $\mu$ (open):** $\mu_s$ is held fixed; the plasma can exchange particles with a reservoir. This is the appropriate ensemble for a biased electrode.
- **Fixed $N$ (closed):** $N_s=\int n_s\,dV$ is held fixed, and $\mu_s$ is eliminated in favour of $N_s$. The solver uses a reference density $n_{s0}$,
$$n_s=n_{s0}\left(\frac{m_s}{m_{s,0}}\right)^{3/2}\exp\left[-\frac{m_s-m_{s,0}}{T_s}-\frac{q_s\varphi}{T_s}\right],\qquad n_{s0}=\frac{N_s}{\int S_s\,dV}, \tag{8}$$
which avoids the exponential of $\mu_s/T_s$ and enforces $N_s$ exactly. Here $S_s$ is the normalized shape factor (the exponential in eq. (7) evaluated at the reference mass), so that $\int n_s\,dV=N_s$.

The two ensembles are not interchangeable. In the coaxial runs we report both; at $R=40$ m the difference in $\max|\Phi|$ is 2.1%.

### 2.3 Trace and the e–i / e⁺e⁻ distinction

For a non-relativistic ideal gas the trace is

$$T_s=-n_s\left(m_s-\tfrac32T_s\right). \tag{9}$$

The scalar source is $-\alpha_sT_s=+\alpha_sn_s(m_s-\tfrac32T_s)$. For an electron–ion plasma at $T\ll m_i$, the ion term $\sim n_im_i$ dominates. For an electron–positron plasma, both species have $m_s=m_e$, and the trace is

$$T_{\rm pl}=-2n\left(m_e-\tfrac32T_e\right). \tag{10}$$

This vanishes at $T_e=\tfrac23m_e$, is negative for $T_e>\tfrac23m_e$, and positive for $T_e<\tfrac23m_e$. **Charge symmetry does not imply a vanishing scalar source.** The sign flip is a testable feature of the e⁺e⁻ case.

### 2.4 One-dimensional equations

For the planar case, with $z$ the coordinate and $\varphi$ the electric potential,

$$-\frac{d}{dz}\left[B_F(\Phi)\frac{d\varphi}{dz}\right]=\rho_q,\qquad \rho_q=\sum_sq_sn_s, \tag{11}$$

$$\Phi''=V_{,\Phi}-\frac12B_{F,\Phi}\varphi'^2+\sum_s\alpha_sn_s\left(m_s-\tfrac32T_s\right). \tag{12}$$

For the coaxial case, with cylindrical radius $r$,

$$\frac1r\frac{d}{dr}\left(rB_F\frac{d\varphi}{dr}\right)=-\rho_q, \tag{13}$$

$$\frac1r\frac{d}{dr}\left(r\frac{d\Phi}{dr}\right)=V_{,\Phi}-\frac12B_{F,\Phi}\varphi'^2+\sum_s\alpha_sn_s\left(m_s-\tfrac32T_s\right). \tag{14}$$

![](figs/fig1_geometry.svg)

**Figure 1.** Coaxial geometry (regions I–IV) and the scalar profile $\Phi(r)$ for the electron–ion benchmark at $R=40$ m. The profile is drawn from the sample values in the JSON output of `radial.mjs`.

## 3. Numerical method and validation

### 3.1 Planar solver

The planar solver uses a uniform grid, central differences, and a tridiagonal Thomas algorithm. The nonlinear system is solved by Picard iteration with under-relaxation ($\omega=0.2$). The electric potential is solved on the plasma region with Dirichlet boundary conditions at the electrodes; the scalar field is solved on the full domain with the material source in the walls and the plasma source in the gap.

### 3.2 Coaxial solver

The coaxial geometry has four regions: inner copper electrode ($0<r<a$), plasma and sheath ($a<r<b$), outer copper wall ($b<r<c$), and vacuum ($c<r<R$). The radial operator is discretized in conservative form,

$$\frac1r\frac{d}{dr}\left(rB_F\frac{d\varphi}{dr}\right)\simeq\frac{1}{r_i}\frac{r_{i+1/2}B_{i+1/2}(\varphi_{i+1}-\varphi_i)-r_{i-1/2}B_{i-1/2}(\varphi_i-\varphi_{i-1})}{h^2}, \tag{15}$$

with the axis row replaced by $4/h^2$. The discrete Gauss law is checked independently:

$$\int\rho_q\,2\pi r\,dr=2\pi\left(r_aB_F\varphi'_a-r_bB_F\varphi'_b\right). \tag{16}$$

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

![](figs/fig2_ei_ee.svg)

**Figure 2.** Electron–ion versus electron–positron: $\max|\Phi|$ and $\max|a_\Phi|$ on a logarithmic scale. The e⁺e⁻ field is 262 times smaller but not zero.

The temperature dependence separates the plasma trace from the device field. At fixed geometry and particle number, we varied $T_e=T_i=T$ from $0.1$ to $6\,m_e$. The plasma trace $T_{\rm pl}=-2n(m-\tfrac32T)$ changes sign at $T=\tfrac23m_e$, but the total field $\Phi(0)$ crosses zero only at $T=3.456\,m_e$ (linear interpolation between the last negative and first positive points in the table below). The copper wall contributes a positive source, so the device field is offset from the plasma trace. The field magnitude reaches a minimum near the crossing.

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

### 4.2 Matter versus electromagnetic coupling

The planar suite separates $\beta$ (matter) from $\kappa$ (EM):

| Case | $\beta$ | $\kappa$ | $\max\vert\Phi\vert$ | $\max\vert a_\Phi\vert$ |
|---|---|---|---|---|
| Baseline | 0 | 0 | 0 | 0 |
| A ($\kappa$ only) | 0 | $10^{-4}$ | $8.66\times10^{-7}$ | **0** |
| B ($\beta$ only) | $10^{-4}$ | 0 | $2.08\times10^{-1}$ | $8.99\times10^{-6}$ |
| C ($\beta+\kappa$) | $10^{-4}$ | $10^{-4}$ | $2.08\times10^{-1}$ | $8.99\times10^{-6}$ |

The $\kappa$-only case produces a scalar field but **no fifth force**, because $a_\Phi=-\beta\nabla\Phi/M_{\rm Pl}$ is proportional to $\beta$. A purely electromagnetic coupling changes the effective fine-structure constant, not the force on matter. This is a clean no-go for "EM-only" GUF variants.

![](figs/fig3_beta_kappa.svg)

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

### 4.4 Chameleon linearized check

For the exponential chameleon $V=M^4e^{M/\phi}$ with $M=10^{-15}$ GeV, $\beta=10$, and $L=0.3$ m, the linearized outer solution gives $m_{\rm eff}=2.18\times10^{-15}$ GeV, range $9.05$ cm, and a midpoint field $\chi_{\rm mid}=0.648$ (in units of the plasma minimum). The copper wall pulls the field below its plasma minimum; the plasma is not "free". The wall gradient in the linearized solution is $a_\Phi=4.58\times10^{-32}$ GeV before the thin-shell suppression; the thin-shell factor is $2.9\times10^{-10}$. A full nonlinear solution requires resolving a $\sim10^{-10}$ m boundary layer and is left for future work.

## 5. Constraints

### 5.1 MICROSCOPE

For an unscreened light scalar, the fifth force relative to Newton is

$$\frac{F_5}{F_N}=2\beta^2. \tag{17}$$

For $\beta=10^{-4}$, $F_5/F_N=2\times10^{-8}$. MICROSCOPE 2022 gives $|\eta|\lesssim5\times10^{-15}$ [9], so the benchmark is excluded by

$$\frac{2\times10^{-8}}{5\times10^{-15}}\approx4\times10^{6}. \tag{18}$$

A viable unscreened model requires $\beta\lesssim5\times10^{-8}$.

### 5.2 Density screening

For the cosine potential with exponential coupling,

$$m_{\rm eff}^2=m_0^2\cos(\Phi/f)+\frac{\beta^2\rho}{M_{\rm Pl}^2}A(\Phi). \tag{19}$$

For copper, $\rho_{\rm Cu}=8.96$ g/cm$^3=3.9\times10^{-17}$ GeV$^4$, $M_{\rm Pl}=2.435\times10^{18}$ GeV, $\beta=10^{-4}$, $m_0=0.1$ m$^{-1}$:

$$\frac{\beta^2\rho_{\rm Cu}/M_{\rm Pl}^2}{m_0^2}\approx1.7\times10^{-28}. \tag{20}$$

The density term is 28 orders of magnitude below the bare mass. **The cosine-plus-exponential model does not screen in copper at the benchmark.** Varying $\beta$ does not help: the ratio scales as $\beta^2$, so $R=1$ requires $\beta\approx7.7\times10^{9}$, while MICROSCOPE requires $\beta\lesssim5\times10^{-8}$. The two conditions are separated by 17 orders of magnitude, so no $\beta$ satisfies both. A chameleon interpretation therefore requires a runaway potential or a non-universal coupling, not a different $\beta$.

### 5.3 Chameleon mapping and Casimir

Mapping to the Ratra–Peebles $n=1$ chameleon $V=\Lambda^5/\phi$ with coupling $A=e^{\phi/M_c}$ ($\beta=M_{\rm Pl}/M_c$), the dark-energy-scale point $\Lambda=2.4$ meV is electrode-dominated: $\Delta R/R=5.7\%$ and the electrode residual is $8.4\times10^{-8}$ m/s$^2$, six orders above the plasma signal. The only surviving window is ultralight, $\Lambda\sim10^{-15}$ GeV ($10^{-6}$ eV), where the electrode is screened to $\sim3\times10^{-10}$ and the plasma signal can reach $8.8\times10^{-15}$ m/s$^2$ at 5 cm. However, we digitized the boundary of the **Quantum Casimir pressure** region from the published vector figure (Fig. 1b of Ref. [4]): at $M_c/m_{\rm pl}=0.1$ the top of the region is $\log_{10}(\Lambda/{\rm eV})\approx-3.82$ ($\Lambda\approx1.5\times10^{-4}$ eV). The candidate point $\Lambda=10^{-6}$ eV lies 2.2 orders of magnitude inside the region. The window is therefore excluded at the stated confidence level; the digitized boundary and the script are in the repository.

### 5.4 Atomic clocks and the $\kappa$ channel

The electromagnetic coupling shifts the fine-structure constant:

$$\frac{\Delta\alpha_{\rm em}}{\alpha_{\rm em}}=-\frac{\kappa}{M_{\rm Pl}}\Delta\Phi. \tag{21}$$

For $\kappa=10^{-4}$ and $\Delta\Phi/M_{\rm Pl}\sim1$ (the benchmark unit choice), $\Delta\alpha/\alpha\sim10^{-4}$, many orders above atomic-clock sensitivities ($\sim10^{-18}$) [10]. The bound is unit-dependent; a quantitative comparison requires the physical normalization of $\Phi$, which the benchmark does not fix. We state this as an order-of-magnitude constraint, not a precise exclusion.

![](figs/fig4_constraints.svg)

**Figure 4.** Exclusion factors at the benchmark point. MICROSCOPE and the atomic-clock estimate are direct; the density-screening factor shows that the copper term is negligible. The Casimir exclusion of §5.3 is a separate, parameter-space constraint and is not shown as a factor.

## 6. Discussion

Taken together, the results exclude the benchmark point and the chameleon window studied here. The solver is validated, but the model fails at three independent points: the benchmark coupling is excluded by MICROSCOPE, the cosine-plus-exponential model does not screen in copper, and the chameleon window lies inside the Casimir exclusion. Each failure would be sufficient; together they leave no adjustable parameter at these two parameter choices.

### 6.1 Why plasma is a weak scalar source

The reason is structural: the trace coupling makes mass density the source. A plasma at $n_e=10^{18}$ m$^{-3}$ is 11–13 orders of magnitude less dense than solid copper. A hot plasma also has a smaller trace than a cold one, vanishing at $T=2m/3$. Plasma is therefore a controllable source, not a strong one. The e⁺e⁻ result makes the same point from the other side: charge symmetry does not cancel the mass-weighted trace, which changes sign at $T=2m_e/3$. In the coaxial geometry the total field crosses zero at $T\approx3.46\,m_e$, because the copper wall adds a positive offset; the trace zero and the device-field zero are therefore distinct. The $\beta$ scaling points the same way: density screening needs $\beta\approx7.7\times10^{9}$, while MICROSCOPE requires $\beta\lesssim5\times10^{-8}$, so no single $\beta$ satisfies both.

### 6.2 What would survive

Three routes could change the conclusion, and each requires a different model rather than a different parameter point. A screened potential with a thin shell in the electrodes could suppress the electrode background while leaving the plasma unscreened. A non-universal coupling could evade the Casimir constraint if the scalar couples only to the plasma and not to the walls. A much smaller $\kappa$ could keep the $\alpha_{\rm em}$ shift unobservable, at the cost of the signal. None of these is described by the action studied here.

### 6.3 Negative energy and the warp/wormhole route

The negative-energy channel lies outside this paper. A companion audit finds that the Casimir limit is $10^6$–$10^8$ J, while warp [8], wormhole, and antigravity requirements are $10^{26}$–$10^{44}$ J, a gap of 17–35 orders of magnitude. Quantum inequalities forbid storing negative energy for macroscopic times [7], and a parameter sweep over bubble radius, speed, and wall thickness finds no macroscopic corner. This closes the third channel for the same model class.

![](figs/fig5_negative_energy.svg)

**Figure 5.** Negative-energy ledger: the optimistic Casimir limit ($4.3\times10^{8}$ J for a 1 m³ nanolaminate) versus the requirements of antigravity, warp, and wormhole configurations. The vertical axis is logarithmic; the gap is 17–35 orders of magnitude.

### 6.4 Limitations

The limitations affect the accuracy of specific claims, not the exclusions. The one-dimensional, isothermal, collisionless treatment omits sheath dynamics and can shift interface-adjacent fields. It cannot remove the MICROSCOPE exclusion, which depends on $\beta$ rather than on the profile. The copper interior is not solved, so the wall potential is a constant. The discretization is second order for fixed-radius field values and interface gradients (§3.3), so the remaining error is dominated by the physical approximations, not by the grid. The chameleon comparison uses the thin-shell and linearized approximations. A full nonlinear solution requires adaptive mesh refinement, but the Casimir exclusion is a parameter-space bound independent of that solution. The benchmark parameters are demonstration values, so a best-fit model would require its own parameter scan. Finally, the MICROSCOPE bound assumes an unscreened light scalar; screening would weaken it, which is why the density-screening check in §5.2 is essential. The scope is also limited: we study two representative parameter choices rather than a full scan over $\beta$, $\kappa$, $m_0$, $T_e/T_i$, and $n_e$. A full scan could identify other corners of the parameter space.

## 7. Conclusion

The scalar-field–plasma benchmark studied here passes numerical acceptance tests but fails existing experimental constraints. MICROSCOPE excludes the benchmark coupling by a factor $\sim4\times10^{6}$, the cosine-plus-exponential model does not screen in copper, and the chameleon window lies inside the quantum Casimir pressure exclusion region. The electron–positron trace is not zero and changes sign at $T=2m_e/3$; in the coaxial geometry the total field changes sign at $T\approx3.46\,m_e$. A $\kappa$-only coupling produces a field but no fifth force. The benchmark point and the chameleon window are not viable fifth-force candidates; excluding the full parameter space would require a dedicated scan. A viable successor must introduce screening, non-universal coupling, or a different mechanism, not a different parameter point.

## Appendix A. Numerical operators

The planar and coaxial operators are discretized in conservative form. The axis row uses the limit
$$\frac1r\frac{d}{dr}\left(r\frac{du}{dr}\right)\bigg|_{r=0}\simeq\frac{4(u_1-u_0)}{h^2}. \tag{A1}$$
The Thomas algorithm solves the tridiagonal systems in $O(N)$.

## Appendix B. Convergence

See `results-convergence.md` for the full tables. The grid study at $R=40$ m gives $\Phi(1)=-1.32379535/-1.32379565/-1.32379572$ and $\max|d\Phi/dr|=0.2293728/0.2293744/0.2293748$ for $h=0.02/0.01/0.005$ m, with observed orders $2.00$ and $1.99$. The domain study gives $\Phi(1)$ within $1.5\%$ at $R=24$ m and $0.065\%$ at $R=40$ m relative to $R=60$ m; the gradient is within $0.05\%$ at $R=24$ m. The discrete Gauss residual is $\sim5\times10^{-10}$ absolute.

## Appendix C. Units and parameters

$M_{\rm Pl}=2.435\times10^{18}$ GeV; $m_e=1$, $m_i=1836$ in code units; $\beta=\kappa=10^{-4}$; $m_0=0.1$; $f=1$; $\rho_w=10$; $T_e=T_i=1$; $L=0.3$ m in the coaxial runs; $N_e=N_i=25$ (fixed $N$) or $n_0=1$ (fixed $\mu$).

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
