# A Quantitative Audit of the Searl Effect Generator: Force, Energy, and the Historical Record

**Working draft — v0.3**

## Abstract

The Searl Effect Generator (SEG) is claimed to be a self-sustaining magnetic generator that produces up to 15 kW of electrical power, cools below 4 K, and reduces its own weight by 35%. We reconstruct the device from the 1985 and 1987 Sandberg reports, the 2003 SISRC specification, and the 2022 description published by SEG Magnetics, and compute the force and energy budget of its central claims. The claimed 35% reduction of a 350 kg platform requires 1.2 kN. In the described geometry — 20 kV electrodes at a 12 mm gap with a realistic corona current of 10 mA — electrohydrodynamic thrust is 0.6 N, 0.05% of the requirement; electrostatic forces are 1.4 N. Producing 1.2 kN by ion wind would require 20 A at 20 kV, i.e. 400 kW. The stored magnetic energy of 225 kg of NdFeB is 9 kJ and the kinetic energy at 550 rpm is 5.4 kJ, together less than one second of the claimed output. Reaching 4 K is a cost, not a source: a commercial 4 K cryocooler delivers 1.7 W for 4.2 kW of input, so 15 kW of cooling would require roughly 37 MW. We also summarize the historical record, including the 1984 EDAX analysis of the only surviving magnet and the 1991 witness investigation, and propose a five-measurement falsification protocol. We conclude that no mechanism in the described device can produce the claimed effects, and that the only external force of the required magnitude is the magnetic attraction between the device and nearby steel.

## 1. Introduction

The Searl Effect Generator is a family of claims, not a single artifact. Its recurring elements are: (i) three concentric magnetized rings with rollers that orbit without contact; (ii) a self-sustaining rotation that begins at a critical speed; (iii) electrical output of up to 15 kW; (iv) cooling of the device, culminating in superconductivity at 4 K; and (v) a weight reduction of up to 35%, described as levitation or antigravity.

These claims have circulated for eight decades and are still repeated in popular media. The primary technical documents are public: two reports by S. Gunnar Sandberg (1985, 1987), a 2003 specification by the International Space Research Consortium (SISRC), and a description and FAQ published by SEG Magnetics in 2022. A single peer-reviewed paper reports an experimental result: Roshchin and Godin (2000), who claim a 35% weight reduction of a 350 kg platform.

This paper does not attempt to prove that antigravity is impossible. It audits the described device: given its geometry, materials and operating parameters, what forces and energies are available? The answer is quantitative and, within the stated assumptions, decisive.

The contributions are: (1) a reconstruction of the geometry from the primary sources; (2) a force budget for every proposed lift mechanism; (3) an energy budget, including the cost of reaching 4 K; (4) a time-domain simulation of the rotor and the vertical degree of freedom; (5) a provenance summary of the historical record; and (6) a falsification protocol that could settle the question with standard laboratory equipment.

### 1.1 Recent literature (2023–2026)

Three recent developments bound the claim. First, the energy argument is now standard. Higgins (2015) showed that any propulsive device with a thrust-to-power ratio above the photon-rocket value of 3.33 µN kW⁻¹ can be operated as a perpetual-motion machine of the first kind: the kinetic energy of the driven mass grows quadratically with time while the input grows linearly, so at some velocity the recoverable kinetic energy exceeds the input. A device claiming 1.2 kN from 15 kW has a thrust-to-power ratio of 80 N kW⁻¹, roughly four orders of magnitude above the photon rocket, and is excluded by the first law on this argument alone.

Second, the experimental record for related claims is null. Tajmar, Kößling and Neunzig (2024) searched for a coupling between gravity and electromagnetism with shielded capacitors, solenoids and tunnelling currents in high vacuum and found no anomalous force or torque above the nanonewton level, ruling out the relevant theoretical proposals by two to three orders of magnitude. Li and Li (2015) showed that Lorentz forces on the grounding leads of a torsion balance can reproduce the thrust signatures reported for microwave cavities, a measurement artifact of exactly the kind that a SEG experiment must exclude.

Third, a full-text search of arXiv in October 2026 returns no paper on the Searl Effect Generator. The only public 2025 demonstration reports approximately 9 V AC at low current for about 36 W of input, with visible table wobble — a magnetic coupling, not a 15 kW generator. Two further peer-reviewed data points frame the energy claim. Kezerashvili's 2026 review of propellantless space exploration lists gravity assists, solar, magnetic and electric sails, and the Casimir force as speculative; every listed method exchanges momentum with an external medium, and no reactionless magnetic device appears. The only laboratory-verified protocol for extracting energy from the quantum vacuum — quantum energy teleportation — was demonstrated on superconducting qubits in 2024; the authors are explicit that the energy comes from pre-existing entanglement, not from a net gain.

## 2. Sources and reconstruction

| Source | Content | Status |
|---|---|---|
| Sandberg 1985 | Geometry, materials, magnetization | Sympathetic reconstruction from private communication |
| Sandberg 1987 | Extended reconstruction, 1946–1952 | Same; admits mechanism and energy source unknown |
| SISRC 2003 | 2,124 parts; 10/25/35 rollers; 15 kW | Organizational specification |
| SEGM 2022 | 12/22/32 rollers; 2,124 parts; 200 W/kg | Current company description |
| Roshchin & Godin 2000 | 1 m ring, 225 kg magnets, 350 kg platform, 35% loss | Peer-reviewed letter, unreplicated |
| Morningstar 2012 | Derivative device, 7.3% loss | Conference paper |

The reconstructed machine has three concentric stator rings, each a laminate of four materials: neodymium (electron reservoir), iron or nickel (magnetized layer), nylon 66 or Teflon (electron-flow regulator), and aluminium or copper (paramagnetic layer). Rollers orbit each ring: 12, 22 and 32 in the SEGM description, or 10, 25 and 35 in the SISRC description. Each roller is a stack of eight segments. The total part count is 2,124 = 12 parts for the three rings plus 66 roller sets of 32 parts.

The sources are internally inconsistent. Sandberg requires the plate diameter to be an integer multiple $N \ge 12$ of the roller diameter, and separately requires the circumferential gap between adjacent rollers to equal one roller diameter. With a gap equal to one diameter the pitch is $2d$, so the number of rollers is $\pi D/(2d) = \pi N/2 \approx 19$ for $N = 12$ — not 12. The two design rules cannot both hold for the stated roller count.

The magnetization is described as a superposition of a DC field (150–180 A) and an AC field (0.1–0.2 A at 1–3 MHz), with the magnetomotive force kept positive. The result is two tracks of alternating poles approximately 1 mm wide. Sandberg states explicitly that "exactly how this is achieved is not understood" and that "the source of energy is at present unknown."

## 3. Force budget

Take the Roshchin–Godin platform: $m = 350$ kg, so the weight is $W = mg = 3432$ N. A 35% reduction is $\Delta W = 1201$ N.

**Electrohydrodynamic (ion-wind) thrust.** The standard one-dimensional model gives $F = I d/\mu$, where $I$ is the corona current, $d$ the electrode gap and $\mu \approx 2\times10^{-4}$ m² V⁻¹ s⁻¹ the ion mobility in air. With $d = 12$ mm, $F/I = 60$ N A⁻¹. At 20 kV and a realistic 10 mA, $F = 0.6$ N. To reach 1201 N requires $I = 20$ A, i.e. $P = VI = 400$ kW at 20 kV. NASA's measurements place corona propulsion at 5–50 N kW⁻¹, consistent with this scaling and with the conclusion that it is impractical for flight.

**Electrostatic force.** At 20 kV across 10 mm the field is $2\times10^6$ V m⁻¹, giving a pressure $\frac{1}{2}\varepsilon_0 E^2 = 17.7$ Pa. Over the eight electrode faces (about 0.08 m²) the force is 1.4 N.

**Magnetic forces.** The forces between the rollers and the rings are internal to the device. By Newton's third law their vector sum is zero: a self-contained magnetic assembly cannot accelerate its own centre of mass. Only external forces — gravity, the support, air, and nearby matter — can move it.

**External magnetic attraction.** The device contains roughly 225 kg of NdFeB, with a magnetic moment of order $2.4\times10^4$ A m². A dipole estimate gives 0.16 kN at 0.3 m from 0.05 m² of steel and 1.3 kN at 0.1 m from 0.02 m². This is the only force in the budget of the same order as the claimed 1.2 kN. It points toward the steel — floor, ceiling rebar, frame — not upward, and it is modulated by the rotating pole pattern. It is therefore a plausible source of a spurious weight reading on a spring-mounted platform.

| Mechanism | Force | Fraction of 1201 N |
|---|---|---|
| Requirement (35% of 350 kg) | 1201 N | 100% |
| Ion wind, 20 kV, 10 mA | 0.6 N | 0.05% |
| Ion wind, 20 kV, 1 A | 60 N | 5% |
| Electrostatic, 20 kV | 1.4 N | 0.12% |
| Steel attraction at 0.3 m | ~160 N | 13% |
| Steel attraction at 0.1 m | ~1.3 kN | 106% |

## 4. Energy budget

The magnetic energy stored in 225 kg of NdFeB, with an energy product of about $3\times10^5$ J m⁻³ and a density of 7500 kg m⁻³, is 9 kJ. The kinetic energy of the rotor at 550 rpm, with $I \approx 3.24$ kg m², is 5.4 kJ. The total stored energy is 14.4 kJ, which is 0.96 s of the claimed 15 kW.

Reaching 4 K is not a source of energy. The Carnot coefficient of performance for refrigeration from 4 K to 300 K is $T_c/(T_h-T_c) = 4/296 = 0.0135$. A modern 4 K Gifford–McMahon cryocooler achieves about 2.8% of the Carnot value, delivering 1.7 W at 4.2 K for 4.2 kW of electrical input. Producing 15 kW of cooling at 4 K would therefore require roughly 37 MW.

Ambient-heat conversion is physically possible but bounded. A rotary thermomagnetic motor is modelled to deliver up to 88 W at 2.1% efficiency (Hey et al. 2022); a thermomagnetic generator reaches a relative efficiency of 0.14–0.18% with a peak power density of 4 mW cm⁻³ (Liu et al. 2023). These devices require a temperature gradient of tens of kelvin, which the SEG does not have.

## 5. Dynamics

We integrate the rotor and the vertical degree of freedom for 180 s with a 10 ms step. The rotor has $I = 3.24$ kg m², a drag torque of $0.02\omega + 4\times10^{-4}\omega^2$ N m (about 143 W at 550 rpm), and no drive in the self-sustaining scenario. The vertical forces are weight, ion-wind thrust, electrostatic force, and the claimed lift.

- Without drive the rotor falls to 245 rpm after 60 s and continues to decay.
- With a 10 mA corona the lift is 0.6 N and the platform remains on the ground.
- With the claimed 35% (1201 N) the net load is still 2231 N; the platform does not move.
- Hovering requires 3432 N, i.e. 57.2 A at 20 kV or 1.14 MW of corona power.
- Converting all stored energy into lift would raise the platform 4.2 m once, after which it falls.

### 5.1 Theorems and numerical certificate

Every quantitative claim above is an instantiation of seven elementary theorems, proved in `proofs/THEOREMS.md` and partly formalized in Lean 4 (`proofs/Searl.lean`): (T1) internal forces cannot accelerate the centre of mass; (T2) static magnetic forces are conservative; (T3) output is bounded by stored plus input energy; (T4) the Carnot bound; (T5) the electrohydrodynamic thrust and space-charge bounds; (T6) the magic-square ratios converge to 1/4; (T7) the Lense–Thirring scaling; (T8) Earnshaw's theorem; (T9) monotone spin-down without a drive.

The numerical certificate (`proofs/certify.mjs` → `proofs/certificate.md`) reproduces every number in this paper. It also enumerates all 7,040 four-by-four magic squares (880 up to rotation and reflection) and confirms that, for every square, every line and every entry, the deviation of the material ratio from 1/4 is at most 1.9×10⁻⁶ at level n = 10⁶. This turns the "Law of the Squares" claim from a rhetorical point into an exhaustive finite check.

One correction is worth recording. An earlier draft compared the frame-dragging precession of the rotor to Gravity Probe B by scaling only the angular momentum, obtaining a ratio of order 10⁻³². That is the same-radius comparison. The correct Lense–Thirring scaling is Ω ∝ J/r³; at the rotor surface (r = 0.12 m) the precession is 1.0×10⁻⁶ mas yr⁻¹, about 7.5 orders below the measured 37.2 mas yr⁻¹. The conclusion is unchanged, but the magnitude was wrong by 23 orders.

## 6. Historical record

The earliest documented work (1946–1948) is mundane. As a 14-year-old apprentice at the Midland Electricity Board, Searl measured a small radial voltage on rotating steel shafts and brass slip rings. Sandberg notes that whether this was due to electron inertia or the Earth's magnetic field "was never established." The magnetization coil was a decommissioned turbine-shaft degausser: about 200 turns, 180 A, a three-phase mercury rectifier, and manual switching. The distinctive DC-plus-AC magnetization came from adding a second winding driven by the laboratory's RF signal generator.

By 1948–1952 the ring-and-roller generators produced more than 30 kV when driven by a motor, with a magnet yield of about 30%. The low-voltage output through C-shaped coils was of order 100 W. The 3-foot three-ring machine is described in report SEG-001 (October 1982); it is said to have risen to about 50 feet and then departed. Searl's last working unit was reportedly confiscated in 1982, and all documentation was said to have been destroyed by fire in 1983.

The only surviving magnet was analysed at the University of Sussex on 16 April 1984 by energy-dispersive X-ray analysis. It contained Al, Si, S, Ti, Nd and Fe, weighed 67.6 g, had a density of 4.79 g cm⁻³, and produced 0.05 T at 2 mm from the pole face. The report also states that the claimed "recorded" pole pattern could not be confirmed with the available Hall probe.

In December 1990 Anders Heerfordt attended a lecture and asked Gunnar Sandberg about the claimed demonstration. Sandberg had seen the magnets and rollers but no anomalous effect. In June 1991 Heerfordt visited Searl's former village: three neighbours did not recall a fire; one recalled an arrest for attempting to topple a high-tension pylon; and none had seen a disc levitate, although Searl had advertised paid demonstrations and attributed failures to the weather. Searl's son had seen discs suspended from wires so that they could be photographed.

The modern record is equally constrained. SEG Magnetics states in its FAQ that it does not claim to have a prototype and does not claim that the SEG is an over-unity device. A 2025 public demonstration used 12 rollers at 885 rpm and produced about 9 V AC at low current while consuming about 36 W, with visible table wobble.

## 7. Falsification protocol

The claims can be settled with five measurements:

1. **Shielded gravimetry.** A load cell inside a mu-metal and aluminium enclosure, at least 10 m from structural steel, with the device on a non-magnetic stand.
2. **Vacuum control.** Repeat in a chamber below $10^{-3}$ mbar to remove ion wind and buoyancy.
3. **Torque and power.** A torque meter on the shaft and a power analyser on every electrical input, including the high-voltage supply.
4. **Calorimetry.** Measure the heat leaving the enclosure; a device that claims to cool while delivering power must account for the energy.
5. **Double-blind rotation and independent replication.** Reverse the rotation direction and repeat at a second laboratory.

If the effect survives all five, it is a discovery. If it does not, the 1982–2025 record is explained by measurement artifacts — most plausibly the magnetic interaction with the building.

## 8. Discussion

Why do the claims persist? Three reasons are visible in the sources. First, the device contains real physics: magnetic bearings, Faraday induction, corona discharge and ozone are all genuine, and a working high-voltage machine is impressive. Second, the reported anomalies are exactly those that a spring-mounted platform in a steel building would produce. Third, the "Law of the Squares" supplies an appearance of mathematical necessity without providing a constraint: it specifies no units, permits any order and any level, and as $n$ grows the four material ratios converge to 25:25:25:25 regardless of the square used (rwgrayprojects 2006).

The limits of this audit are explicit. We analyse the device as described; we do not claim to have tested every possible configuration, and we do not rule out new physics in general. We do show that the described device, built from the stated materials, cannot produce the stated forces: the shortfall is two to three orders of magnitude for the lift and more than an order of magnitude for the energy.

## 9. Conclusion

The Searl Effect Generator, as described in its own primary sources, is a high-voltage magnetic machine whose real components are unremarkable and whose anomalous claims are not supported by its own geometry. The claimed 35% weight reduction requires 1.2 kN; the described device can supply 0.6 N of ion wind, 1.4 N of electrostatic force, and a finite 14.4 kJ of stored energy. The only force of the required magnitude is magnetic attraction to nearby steel, which points at the floor and is modulated by rotation. The historical record contains no verified demonstration, and the only surviving magnet is an ordinary bonded Fe–Ti magnet with no confirmed pole pattern. A five-measurement protocol would settle the question definitively.

## Reproducibility

```sh
node sim.mjs    # force and energy budget
node dyn.mjs    # 180 s time-domain simulation
```

All numbers in this paper are produced by these two scripts from `model.mjs`.

## References

1. S. G. Sandberg, *Searl-Effect Generator: Design & Manufacture Procedure*, University of Sussex, June 1985. <http://rexresearch.com/searl/searl.htm>
2. S. G. Sandberg, *The Searl Effect & The Searl-Effect Generator*, 17 June 1987. <http://rexresearch.com/searl/searl2.htm>
3. A. Heerfordt, *John Searl and his flying disks*, 1991. <http://www.newphysics.se/archives/keelynet/gravity/searle1.txt>
4. V. V. Roshchin and S. M. Godin, "An experimental investigation of the physical effects in a dynamic magnetic system," *Technical Physics Letters* 26(12), 1105–1107 (2000). <https://doi.org/10.1134/1.1337268>
5. P. Murad et al., "The Morningstar Energy Box," AIAA 2012-998. <https://doi.org/10.2514/6.2012-998>
6. SISRC, "Searl Effect Generator description," *New Energy Technologies* 10(1), 47 (2003).
7. SEG Magnetics, FAQ, 2022. <https://segmagnetics.com/faq/>
8. J. Wilson, H. D. Perkins and W. K. Thompson, *An Investigation of Ionic Wind Propulsion*, NASA/TM-2009-215822. <https://ntrs.nasa.gov/api/citations/20100000021/downloads/20100000021.pdf>
9. K. Atallah and D. Howe, "A novel high-performance magnetic gear," *IEEE Transactions on Magnetics* 37(4), 2844–2846 (2001). <https://doi.org/10.1109/20.951324>
10. SKF, *Active Magnetic Bearings* (technical data). <https://www.skf.com/group/products/magnetic-bearings-and-systems>
11. C. W. F. Everitt et al., "Gravity Probe B: final results of a space experiment to test general relativity," *Physical Review Letters* 106, 221101 (2011). <https://doi.org/10.1103/PhysRevLett.106.221101>
12. M. Tajmar, M. Kößling and O. Neunzig, "In-depth experimental search for a coupling between gravity and electromagnetism with steady fields," *Scientific Reports* 14, 70286 (2024). <https://doi.org/10.1038/s41598-024-70286-w>
13. J. H. G. Hey et al., "Design optimization of a rotary thermomagnetic motor," *Energies* 15, 6334 (2022). <https://doi.org/10.3390/en15176334>
14. X.-L. Liu et al., "High-performance thermomagnetic generator controlled by a magnetocaloric switch," *Nature Communications* 14 (2023). <https://doi.org/10.1038/s41467-023-40634-x>
15. S. Masuyama et al., "A new approach for low input and high capacity 4 K Gifford–McMahon cryocooler," *IOP Conference Series: Materials Science and Engineering* 1344, 012104 (2026).
16. R. W. Gray, "Why I don't believe Searl's Law of Squares," 2006. <https://rwgrayprojects.com/energy/MagicSquares/MS01.html>
17. A. J. Higgins, "Reconciling a reactionless propulsive drive with the first law of thermodynamics," arXiv:1506.00494 (2015).
18. A. Y. Li and S. A. Li, "An experiment about parallel circuit and the Lorentz forces on wires," arXiv:1510.07752 (2015).
19. Alt Propulsion Engineering Conference, "Searl Effect Generator demo 2025," 2025. <https://www.altpropulsion.com/searl-effect-generator-demo-2025/>
20. R. Ya. Kezerashvili, "Propellantless space exploration," *Acta Astronautica* 242, 17–31 (2026). <https://doi.org/10.1016/j.actaastro.2026.01.024>
21. S. Xie, M. Sajjan and S. Kais, "Extracting and storing energy from a quasi-vacuum on a quantum computer," arXiv:2409.03973 (2024).

## 中文摘要

本文按 Sandberg 1985/1987、SISRC 2003 与 SEGM 2022 的公开描述重建 Searl 效应发电机，并计算其力与能量预算。350 kg 台架 35% 失重需要 1201 N；在所述几何下（20 kV、12 mm 间隙、10 mA 电晕），离子风仅 0.6 N（0.05%），静电力 1.4 N；用离子风凑出 1201 N 需要 20 A（400 kW）。225 kg 钕铁硼的磁能 9 kJ 加转子动能 5.4 kJ，合计只够 15 kW 运行 1 秒；4 K 不是能源而是成本（商用 4 K 制冷机 4.2 kW 换 1.7 W，15 kW 冷量约需 37 MW）。史料部分给出 1984 年唯一存世磁体的 EDAX 结果、1991 年走访与 2022/2025 的现状。结论：所述装置无法产生所述效应；唯一同量级的力是磁体对建筑钢构的吸引，方向朝下。文末给出五项测量即可定案的证伪协议。
