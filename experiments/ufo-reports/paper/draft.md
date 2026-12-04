# The negative-energy bottleneck: an audit of the 2026 UAP disclosures and the AAWSAP reference documents

**Draft v0.1**

**ANMUNING**  
*Independent Researcher*

## Abstract

In 2026 the US Department of War released eight tranches of unidentified anomalous phenomena (UAP) records under the PURSUE program, including 37 Defense Intelligence Reference Documents (DIRDs) commissioned by the Advanced Aerospace Weapon System Applications (AAWSAP) program. We audit these documents and the public kinematic data. We find that (i) the DIRDs are theoretical reviews, not reverse-engineered hardware; (ii) 8 of the 37 address exotic spacetime or negative-energy propulsion, 7 address advanced but conventional propulsion, and 22 address materials, sensing, communications, or human factors; (iii) every exotic concept is bottlenecked on macroscopic negative energy: the Casimir limit is $\sim10^{8}$ J for an optimistic one-cubic-metre nanolaminate, while warp, wormhole, and antigravity requirements are $10^{26}$–$10^{44}$ J, a gap of 17–35 orders of magnitude, and quantum inequalities forbid storing negative energy for macroscopic times; (iv) the strongest reported kinematics (Nimitz) imply $\sim1100$ GW and $\sim4\times10^{11}$ J, and Mach 60 flight implies $\sim2\times10^{5}$ K stagnation temperature and $\sim1000$ bar dynamic pressure, whose thermal, acoustic, and ionization signatures are not reported. We conclude that the public record supports a requirements list and a sensor protocol, not an engineering blueprint.

## 1. Introduction

The 2026 PURSUE releases have been widely described as "UAP disclosure." They are, factually, a large release of government records: videos, witness reports, historical files, and technical reference documents. The distinction that matters for this paper is between three claims that are often conflated:

1. **Some objects in the records are unidentified.** This is true by construction; "unidentified" is the definition of UAP.
2. **Some records describe anomalous kinematics.** This is a quantitative claim, testable against the data.
3. **The records contain evidence of non-human technology, or an engineering blueprint derived from it.** This is a much stronger claim, and it is not established by the release of documents.

The US All-domain Anomaly Resolution Office (AARO) maintains that it has found no evidence of extraterrestrial technology [1,2]. That statement does not resolve every case; it does mean that the public record does not contain a verified artifact or a validated engineering design. This paper asks what the public record *does* contain, and what it would take to turn it into an engineering program.

The paper is an audit, not a belief statement. Section 2 describes the 2026 releases and the evidence tiers. Section 3 classifies the 37 AAWSAP DIRDs and identifies the common bottleneck. Section 4 quantifies that bottleneck: negative energy. Section 5 audits the reported kinematics and the signatures that should accompany them. Section 6 states what would count as evidence. Section 7 concludes.

## 2. What was released

The PURSUE program (`war.gov/ufo`) released eight tranches between 8 May and 18 September 2026. The sixth tranche (18 September 2026) contains 71 files, including 55 PDFs, 15 videos, and one audio recording; 67 files came from the Department of Defense and 4 from local law enforcement [3]. The release includes historical Project Blue Book material, Apollo-era records, modern infrared videos, and 37 DIRDs produced under AAWSAP (2008–2012) [3,4].

The Pentagon's own annotation is important: the DIRDs are "reference and synthesis products rather than as original research" and "should not be read as implying current validation" [3]. They are literature reviews commissioned to assess whether various advanced concepts are physically plausible, not reports of recovered hardware.

We sort the material into three evidence tiers:

| Tier | Material | What it can support | What it cannot support |
|---|---|---|---|
| A | Multi-sensor, calibrated data (Nimitz radar/ATFLIR; AARO reports) | Kinematic lower bounds; signature limits | Origin; exotic propulsion |
| B | Single-sensor or multi-witness reports (JAL 1628, Bethune) | Order-of-magnitude cross-checks | Instrument systematics |
| C | Anonymous leaks, testimony, interviews, books | A requirements list or a narrative | An engineering design |

Tier C is where most "reverse-engineering" claims live. It is also the tier with no chain of custody, no reproducible measurement, and no falsifiable prediction. A useful audit must say this plainly: **a claim that cannot be reproduced is not a design input.**

## 3. The DIRD portfolio

The 37 DIRDs are listed in Appendix A. Their composition is revealing:

| Category | Count | Examples |
|---|---|---|
| Exotic spacetime / negative energy | **8** | 13 warp, 14 superconductors and gravity, 15 vacuum metric engineering, 18 wormholes, 19 antigravity, 24 vacuum energy, 29 negative mass, 36 negative-energy tomography |
| Advanced but conventional propulsion/energy | **7** | 08 positron, 09 IEC fusion, 11 nuclear, 30/37 aneutronic fusion, 32 ultracapacitors, 33 MHD |
| Materials, sensing, communications, human factors, strategy | **22** | metallic glasses, programmable matter, metamaterials, HFGW communications, hypersonic tracking, biosensors, Drake equation |

![Figure 1](figs/fig1_portfolio.svg)

**Figure 1.** Composition of the 37 AAWSAP DIRDs. Only 8 address the exotic spacetime/negative-energy channel; the majority are conventional aerospace research.

If the program had recovered a working non-human craft, one would expect the technical effort to concentrate on materials, power, and navigation of that craft. Instead, the portfolio is broad: metallic glasses, biosensors, quantum computing, cockpit design, and a statistical Drake equation. This is what a **technology-assessment program** looks like, not what a reverse-engineering program looks like. That inference is not proof — classified work could exist elsewhere — but it is the correct reading of the public set.

The exotic subset reduces to a single chain:

1. **Negative-energy source.** Casimir effect, squeezed light, moving mirrors.
2. **Storage.** Long duration, large volume, controllable.
3. **Field shaping.** A thin shell or throat with the required metric.
4. **Thrust/coupling.** The craft follows the bubble.
5. **Power and heat.** GW–TW levels, with waste heat.

Step 1 exists only at microscopic scales (Section 4). Step 2 has no proposal in any of the 37 documents. Steps 3–5 are metric solutions and concept drawings. The chain is only as strong as its weakest link, and the weakest link is the first.

## 4. The negative-energy bottleneck

### 4.1 What the laboratory can produce

The Casimir energy per unit area of two parallel plates at separation $d$ is

$$\frac{E}{A}=-\frac{\pi^2\hbar c}{720\,d^3}. \tag{1}$$

For $d=1$ nm, $E/A=-0.43$ J/m$^2$; a one-cubic-metre stack of $10^9$ layers would store $\sim4\times10^8$ J in the ideal case. The corresponding pressure is

$$P=-\frac{\pi^2\hbar c}{240\,d^4}\approx-1.3\ \text{GPa}, \tag{2}$$

above the yield strength of ordinary steel ($\sim0.5$ GPa): the stack would collapse. At $d=3$ nm the pressure is $\sim16$ MPa and the stack energy is $\sim5\times10^6$ J. The laboratory-scale budget is therefore $10^6$–$10^8$ J, and it is static boundary energy, not a freely extractable fuel.

Squeezed light produces transient negative energy at nJ–µJ levels; moving mirrors produce negative fluxes at even smaller totals. None of these is a macroscopic source.

### 4.2 What the concepts require

For an Alcubierre bubble of radius $R$ and speed $v$,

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

with $\tau$ the sampling time and $C\sim10^{-2}$ in natural units [5]. The bound makes negative energy inversely proportional to the fourth power of the duration: stronger pulses must be shorter, larger regions must be weaker. There is no known way to accumulate a macroscopic reservoir and then use it. This is why the Casimir stack is not a fuel tank: its negative energy is a boundary-condition effect, and any attempt to move or focus it costs positive energy.

## 5. Reported kinematics and the missing signatures

The strongest public kinematic analysis is that of Knuth, Powell, and Reali [6]. For the 2004 Nimitz encounter they estimate accelerations of 5370–5950 $g$ from radar, 150–550 $g$ from the pilot's visual report, and $75.9\pm0.2\,g$ from the ATFLIR video. For a 1000 kg craft at 5370 $g$, the peak power is $\sim1100$ GW and the total energy $\sim4.3\times10^{11}$ J; the craft reaches $\sim$Mach 60 during the descent [6].

These numbers are lower bounds, and the radar data are not public; the ATFLIR value (76 $g$) is high but not impossible for a missile. The point of the audit is not that the craft is alien; it is that the reported numbers have consequences:

- **Conventional propulsion** would produce a heat signature, an exhaust plume, and a sonic boom. None is reported.
- **Photon propulsion** would require $P=Fc\approx1.6\times10^{16}$ W for the same thrust, brighter than the conventional estimate by four orders of magnitude.
- **Mach 60 in the lower atmosphere** implies a stagnation temperature $T=T_0(1+\tfrac{\gamma-1}{2}M^2)\approx2\times10^{5}$ K and a dynamic pressure $q=\tfrac12\rho v^2\approx10^{8}$ Pa (1000 bar). The air would be ionized, leaving a plasma trail and a strong acoustic signature.
- **Metric engineering** would require the negative energy of Section 4.

The absence of these signatures is itself a constraint. It does not prove misidentification; it means that the reported kinematics and the reported absence of signatures cannot both be explained by a conventional craft, and that an exotic explanation must pay the negative-energy bill.

## 6. What would count as evidence

The public record is not sufficient to settle the origin question. It is sufficient to specify what would. We propose three tiers of evidence, in increasing order of strength:

1. **Multi-sensor kinematic evidence.** Calibrated radar, multi-band infrared, optical, acoustic, seismic, magnetometer, gamma/neutron, and gravitational-wave data, with a common time base. A single video is not enough; a single witness is not enough.
2. **Material evidence.** A recovered sample with a documented chain of custody, measured isotope ratios inconsistent with terrestrial or meteoritic abundances, and a microstructure that can be reproduced or at least independently characterized. "Element 115" is not such evidence: the known moscovium isotopes have half-lives of milliseconds to seconds, and no stable isotope exists [7].
3. **A laboratory demonstration of the enabling physics.** Macroscopic negative energy, negative inertial mass, or a metric-engineering effect with a measured frame-dragging/lensing signature. This is the only tier that would turn a requirements list into an engineering program.

The first tier is achievable with existing instruments. The second requires an artifact. The third requires a new physics result. The public DIRDs provide none of the three.

## 7. Conclusion

The 2026 PURSUE releases are a substantial public archive, and they deserve careful reading. They do not contain an engineering blueprint. The 37 AAWSAP DIRDs are theoretical reviews; the exotic subset is bottlenecked on negative energy; the laboratory limit is $10^6$–$10^8$ J, while warp, wormhole, and antigravity require $10^{26}$–$10^{44}$ J; and the reported UAP kinematics imply GW–PW power and Mach-60 thermal loads whose signatures are not reported.

The public record supports two constructive conclusions. First, the phenomenology should be treated as a **sensor and signature problem**, not as a reverse-engineering problem. Second, the only engineering path that could change the conclusion is a laboratory demonstration of macroscopic negative energy (or an equivalent metric-engineering effect). Until then, "UAP engineering" is a requirements list, not a design.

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
- Warp: eq. (3), numerically integrated with $f(r)=\tfrac12[1-\tanh((r-R)/\delta)]$; see `results-warp-sweep.md`.
- Wormhole: eq. (4); $c^4/G=1.21\times10^{44}$ J/m.
- Antigravity: $\rho c^2V$ for $\rho=10^9$ (white dwarf) and $10^{17}$ kg/m$^3$ (neutron star), $V=1$ m$^3$.
- Mach 60: $T=T_0(1+0.2M^2)$ with $T_0=288$ K; $q=\tfrac12\rho v^2$ with $\rho=0.5$ kg/m$^3$ at 8.5 km.

## Appendix C. Reproducibility

```sh
node experiments/ufo-reports/negative-energy.mjs
node experiments/ufo-reports/warp-sweep.mjs
```

The DIRD texts were extracted from the public archive.org OCR of the 37 documents.

## Acknowledgements

The author thanks the open-source scientific community for the tools used in this work (Node.js, Pandoc, PyMuPDF). This research received no external funding.

## Data availability

All scripts, tables, and figures are in this repository; the DIRD texts are public. No proprietary data were used.

## References

[1] AARO, *Fiscal Year 2024 Consolidated Annual Report on UAP* (2024); *FY2025 Consolidated Annual Report* (2025); *Historical Record Report Vol. 1* (2024).

[2] AARO public homepage, statement that the Department has found no evidence of extraterrestrial technology (accessed 2026).

[3] CBS News, "Pentagon releases more UFO files, including documents on secretive government program," 18 September 2026.

[4] PURSUE release page, `https://www.war.gov/ufo/` (eight tranches, 8 May–18 September 2026).

[5] L. H. Ford and T. A. Roman, "Quantum field theory constrains traversable wormhole geometries," *Phys. Rev. D* **53**, 5496 (1996).

[6] K. H. Knuth, R. M. Powell, and P. A. Reali, "Estimating flight characteristics of anomalous unidentified aerial vehicles," *Entropy* **21**, 939 (2019).

[7] *The Skeptic*, "The Strange Case of Bob Lazar"; HowStuffWorks, "Bob Lazar, UFO Hoaxster." The known moscovium isotopes have half-lives of milliseconds to seconds.

[8] M. Alcubierre, "The warp drive: hyper-fast travel within general relativity," *Class. Quantum Grav.* **11**, L73 (1994).
