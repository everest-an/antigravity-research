# Negative-energy constraints on exotic aerospace propulsion: an audit of the AAWSAP reference documents

**Draft v0.1**

**ANMUNING**  
*Independent Researcher*

## Abstract

A public corpus of 37 Defense Intelligence Reference Documents (DIRDs), commissioned by the US Defense Intelligence Agency's Advanced Aerospace Weapon System Applications (AAWSAP) program between 2008 and 2012, surveys a wide range of advanced aerospace concepts. We audit the corpus, classify the documents by propulsion concept, and quantify the negative-energy requirements of the exotic subset. We find that 8 of the 37 address spacetime or negative-energy propulsion, 7 address advanced but conventional propulsion, and 22 address materials, sensing, communications, or human factors. Every exotic concept is bottlenecked on macroscopic negative energy: the Casimir limit is $\sim10^{8}$ J for an optimistic one-cubic-metre nanolaminate, while warp, wormhole, and antigravity requirements are $10^{26}$–$10^{44}$ J, a gap of 17–35 orders of magnitude. Quantum inequalities forbid storing negative energy for macroscopic times, and a parameter sweep over bubble radius, speed, and wall thickness finds no macroscopic corner. The corpus is a set of theoretical reviews, not a validated design; it supports a requirements list, not an engineering blueprint.

## 1. Introduction

Advanced aerospace propulsion concepts frequently invoke physics beyond the standard rocket: spacetime metric engineering, negative mass, wormholes, and warp bubbles. A useful way to separate a concept from a design is to ask what the concept requires, and how far those requirements are from measured laboratory capability.

This paper audits a specific public corpus: the 37 Defense Intelligence Reference Documents (DIRDs) produced under the US Defense Intelligence Agency's Advanced Aerospace Weapon System Applications (AAWSAP) program between 2008 and 2012 [1,2]. The documents were released under freedom-of-information provisions and are available through the DIA FOIA reading room and public archives [1]. They are explicitly described by the releasing agency as "reference and synthesis products rather than as original research" and "should not be read as implying current validation" [2]. That description is the correct starting point for an audit.

The paper asks three questions:

1. What is in the corpus, and how much of it is actually about exotic propulsion?
2. What do the exotic concepts require, quantitatively?
3. Does the corpus contain a design, or a requirements list?

Section 2 describes the corpus and its provenance. Section 3 classifies the documents. Section 4 quantifies the negative-energy requirements. Section 5 explains why the corpus is not a design. Section 6 states what would change the conclusion. Section 7 concludes.

## 2. The corpus

The 37 DIRDs are numbered 01–37 and cover materials, power, propulsion, sensing, communications, human factors, and strategy. They were produced under AAWSAP and are dated 2010–2011. The full list is given in Appendix A. The documents are theoretical reviews and concept studies; none reports a laboratory demonstration of the exotic effects it discusses.

The corpus is broad. It includes metallic glasses, programmable matter, metamaterials, spintronics, positron propulsion, inertial electrostatic confinement, nuclear propulsion, aneutronic fusion, MHD air-breathing propulsion, high-power microwaves, laser weapons, quantum computing, biosensors, and a statistical Drake equation. This breadth matters for the audit: a program that had a working exotic device would be expected to concentrate on that device, not on metallic glasses and cockpit design. The breadth is consistent with a technology-assessment program.

## 3. Classification

| Category | Count | DIRD numbers |
|---|---|---|
| Exotic spacetime / negative energy | **8** | 13, 14, 15, 18, 19, 24, 29, 36 |
| Advanced but conventional propulsion/energy | **7** | 08, 09, 11, 30, 32, 33, 37 |
| Materials, sensing, communications, human factors, strategy | **22** | the remainder |

![Figure 1](figs/fig1_portfolio.svg)

**Figure 1.** Composition of the 37 AAWSAP DIRDs. Only 8 address the exotic spacetime/negative-energy channel; the majority are conventional aerospace research.

The exotic subset reduces to a single chain:

1. **Negative-energy source.** Casimir effect, squeezed light, moving mirrors.
2. **Storage.** Long duration, large volume, controllable.
3. **Field shaping.** A thin shell or throat with the required metric.
4. **Thrust/coupling.** The craft follows the bubble.
5. **Power and heat.** GW–TW levels, with waste heat.

Step 1 exists only at microscopic scales (Section 4). Step 2 has no proposal in any of the 37 documents. Steps 3–5 are metric solutions and concept drawings. The chain is only as strong as its weakest link, and the weakest link is the first.

## 4. The negative-energy requirements

### 4.1 What the laboratory can produce

The Casimir energy per unit area of two parallel plates at separation $d$ is

$$\frac{E}{A}=-\frac{\pi^2\hbar c}{720\,d^3}. \tag{1}$$

For $d=1$ nm, $E/A=-0.43$ J/m$^2$; a one-cubic-metre stack of $10^9$ layers would store $\sim4\times10^8$ J in the ideal case. The corresponding pressure is

$$P=-\frac{\pi^2\hbar c}{240\,d^4}\approx-1.3\ \text{GPa}, \tag{2}$$

above the yield strength of ordinary steel ($\sim0.5$ GPa): the stack would collapse. At $d=3$ nm the pressure is $\sim16$ MPa and the stack energy is $\sim5\times10^6$ J. The laboratory-scale budget is therefore $10^6$–$10^8$ J, and it is static boundary energy, not a freely extractable fuel.

Squeezed light produces transient negative energy at nJ–µJ levels; moving mirrors produce negative fluxes at even smaller totals. None of these is a macroscopic source.

### 4.2 What the concepts require

For an Alcubierre bubble of radius $R$ and speed $v$ [3],

$$E_{\rm warp}\sim-\frac{v^2}{c^2}\frac{c^4}{G}R. \tag{3}$$

A numerical integration with a $\tanh$ wall profile gives $1.5\times10^{36}$ J for $R=10$ m, $v=20$ km/s, wall thickness $\delta=1$ m; $3.4\times10^{42}$ J at $0.1c$. A traversable wormhole of throat radius $b$ requires

$$E_{\rm wormhole}\sim-\frac{c^4}{G}b\approx-1.2\times10^{44}\left(\frac{b}{1\ \text{m}}\right)\ \text{J}, \tag{4}$$

about the rest energy of Jupiter for $b=1$ m. Antigravity at white-dwarf or neutron-star density requires $9\times10^{25}$ or $9\times10^{33}$ J per cubic metre.

![Figure 2](figs/fig2_negative_energy.svg)

**Figure 2.** Negative-energy ledger. The optimistic Casimir limit is $4.3\times10^8$ J; the targets span $10^{26}$–$10^{44}$ J. The vertical axis is logarithmic.

The gap is 17–35 orders of magnitude. A parameter sweep over $R\in[10^{-3},10^{2}]$ m, $v\in[1,2\times10^4]$ m/s, and $\delta/R\in[0.01,1]$ finds no macroscopic corner: even a 1 mm bubble at 1 m/s is $10^{14}$ times above the Casimir bound. To reach $10^8$ J, the bubble radius must be $\sim10^{-17}$ m, a subnuclear scale where the classical metric description fails.

### 4.3 Why the gap cannot be "stored"

The Ford–Roman quantum inequality bounds the sampled negative energy density by

$$\int\rho(t)f(t)\,dt\gtrsim-\frac{C}{\tau^4}, \tag{5}$$

with $\tau$ the sampling time and $C\sim10^{-2}$ in natural units [4]. The bound makes negative energy inversely proportional to the fourth power of the duration: stronger pulses must be shorter, larger regions must be weaker. There is no known way to accumulate a macroscopic reservoir and then use it. The Casimir stack is not a fuel tank: its negative energy is a boundary-condition effect, and any attempt to move or focus it costs positive energy.

## 5. Why the corpus is not a design

The documents themselves are explicit about the gap. Three examples:

- DIRD 19 (antigravity): mechanical embodiments require "kilometer-sized apparatus, astronomical-sized masses and densities, or extreme mass velocities and accelerations"; negative-energy antigravity requires "astronomical amounts" of negative energy.
- DIRD 18 (wormholes): "we already make small amounts of negative energy in the lab, but we do not yet know if we can access larger amounts for extended periods of time over extended spatial [regions]."
- DIRD 13 (warp): "engineering a warp drive bubble is quite daunting given these results"; all warp spacetimes violate the energy conditions.

These are not the words of a validated design. They are the words of a literature review that has identified the missing ingredient. The corpus is therefore best read as a **requirements list**: it tells us what a device would need, and it tells us that the first requirement is not met.

## 6. What would change the conclusion

Three developments would turn the requirements list into a research program:

1. **A laboratory demonstration of macroscopic negative energy.** Not a transient Casimir effect, but a source that can be stored, shaped, and used over macroscopic volumes and times.
2. **A negative-mass or negative-inertial-mass material.** A material with the required stress-energy, with a reproducible measurement.
3. **A metric-engineering effect with an independent signature.** A measured frame-dragging, lensing, or tidal anomaly that cannot be attributed to known matter.

Until one of these exists, the engineering question is not "which configuration?" but "where is the negative energy?" The 37 documents do not answer that question.

## 7. Conclusion

The 37 AAWSAP DIRDs are a broad technology-assessment corpus. Eight of them address exotic spacetime/negative-energy propulsion; all eight are bottlenecked on macroscopic negative energy. The laboratory limit is $10^6$–$10^8$ J, while warp, wormhole, and antigravity requirements are $10^{26}$–$10^{44}$ J; the gap is 17–35 orders of magnitude, and quantum inequalities forbid storing negative energy for macroscopic times. The corpus is a requirements list, not a design. A serious program would begin with the negative-energy source; no such source is described in the corpus.

## Appendix A. The 37 DIRDs

| # | Title (abbreviated) | Category |
|---|---|---|
| 01 | Metallic glasses | materials |
| 02 | Programmable matter | materials |
| 03 | Pulsed high-power microwave sources | power/DEW |
| 04 | Biomaterials | bio |
| 05 | Materials for advanced platforms | materials |
| 06 | Space access | strategy |
| 07 | Invisibility cloaking | EM/optics |
| 08 | Positron propulsion | propulsion |
| 09 | IEC fusion | fusion |
| 10 | Metallic spintronics | materials |
| 11 | Advanced nuclear propulsion | nuclear |
| 12 | Controlling external devices | control |
| 13 | Warp drive / extra dimensions | **exotic** |
| 14 | Superconductors and gravity | **exotic** |
| 15 | Vacuum metric engineering | **exotic** |
| 16 | Quantum entanglement communication | quantum |
| 17 | Maverick versus corporate inventor | strategy |
| 18 | Wormholes / negative energy | **exotic** |
| 19 | Antigravity | **exotic** |
| 20 | Biosensors / BioMEMS | bio |
| 21 | HFGW communications | comms |
| 22 | Metamaterials | materials |
| 23 | High-energy laser weapons | DEW |
| 24 | Quantum vacuum energy | **exotic** |
| 25 | Statistical Drake equation | astrobiology |
| 26 | Anomalous field effects on tissue | bio |
| 27 | Laser lightcraft | propulsion |
| 28 | Cockpits | human factors |
| 29 | Negative mass propulsion | **exotic** |
| 30 | Aneutronic fusion | fusion |
| 31 | Hypersonic tracking | sensing |
| 32 | Ultracapacitors | energy storage |
| 33 | MHD air-breathing propulsion | propulsion |
| 34 | Cognitive limits on multi-UAV control | human factors |
| 35 | Quantum computing / organic molecules | quantum |
| 36 | Negative-energy tomography | **exotic** |
| 37 | Aneutronic fusion II | fusion |

## Appendix B. Calculations

- Casimir: eqs. (1)–(2); stack energy $E_{\rm stack}=E_A H/d$ for height $H=1$ m and area 1 m$^2$.
- Warp: eq. (3), numerically integrated with $f(r)=\tfrac12[1-\tanh((r-R)/\delta)]$; see `experiments/advanced-propulsion/results-warp-sweep.md`.
- Wormhole: eq. (4); $c^4/G=1.21\times10^{44}$ J/m.
- Antigravity: $\rho c^2V$ for $\rho=10^9$ (white dwarf) and $10^{17}$ kg/m$^3$ (neutron star), $V=1$ m$^3$.

## Appendix C. Reproducibility

```sh
node experiments/advanced-propulsion/negative-energy.mjs
node experiments/advanced-propulsion/warp-sweep.mjs
```

The DIRD texts were extracted from the public archive.org OCR of the 37 documents.

## Acknowledgements

The author thanks the open-source scientific community for the tools used in this work (Node.js, Pandoc, PyMuPDF). This research received no external funding.

## Data availability

All scripts, tables, and figures are in this repository; the DIRD texts are public. No proprietary data were used.

## References

[1] Defense Intelligence Agency, FOIA Electronic Reading Room, AAWSAP DIRD collection; public archive at `https://archive.org/details/defence-intelligence-reference-documents_DIRDs`.

[2] US Department of War, release annotation for the DIRD tranche (2026): "reference and synthesis products rather than as original research"; "should not be read as implying current validation."

[3] M. Alcubierre, "The warp drive: hyper-fast travel within general relativity," *Class. Quantum Grav.* **11**, L73 (1994).

[4] L. H. Ford and T. A. Roman, "Quantum field theory constrains traversable wormhole geometries," *Phys. Rev. D* **53**, 5496 (1996).

[5] H. B. G. Casimir, "On the attraction between two perfectly conducting plates," *Proc. K. Ned. Akad. Wet.* **51**, 793 (1948).
