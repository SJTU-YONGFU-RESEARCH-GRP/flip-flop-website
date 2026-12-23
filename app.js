let DATA = null;
let PPA_DATA = [];
let commGroup = 'all';
let commSort = { key: 'id', asc: true };
let ppaGroup = 'all';
let ppaSort = { key: 'nt', asc: true };
let compareCells = ['LDPQ', 'FDPQ'];
let refFamily = 'all';
let refSort = { key: 'year', asc: false };

const ARCH_DETAILS = [
  {
    id: 'ms',
    badge: 'tag-teal',
    lineage: [
      {
        era: '1973 — C²MOS (Suzuki et al.)',
        text: 'Stacked series PMOS/NMOS clock switches (CP/CPbar) inside CMOS inverters: Type (a) placed switches outside the stack (avoiding clock/data crossings in metal-gate layout), while Type (b) placed them inside to eliminate charge-sharing (~3,300 elements, 6 V, ~1 mW @ 50 kHz).',
        links: [{ label: 'Suzuki1973', doi: '10.1109/JSSC.1973.1050440' }]
      },
      {
        era: '1983 — NORA (Goncalves & De Man)',
        text: 'Combined alternating n- and p-type dynamic CMOS logic trees with C²MOS output latches under even-inversion race-free composition theorems, tolerating up to 150 ns φ/φ̄ clock overlap/skew at 1 MHz in 5 µm CMOS.',
        links: [{ label: 'Goncalves1983', doi: '10.1109/JSSC.1983.1051937' }]
      },
      {
        era: '1999 — Fully-Static Differential CVSL (11T)',
        text: 'Added clocked NC1 to the Yuan–Svensson front-end and removed keeper inverters/N3–N4; P1/P2 reinforce weak-1 from pass gates N1–N2 on CK=0, cutting transistor count to 11T vs. 14T (Yuan) / 18T (CMOS).',
        links: [{ label: 'Yalcin1999', doi: '10.1109/ISCAS.1999.777870' }]
      },
      {
        era: '2004–2007 — GDI, Low-Clock-Load, & Half-Static MS',
        text: 'GDI DFF (18T) mapped two 4-terminal GDI D-latches + swing-restoring inverters; LCL-FF and half-static clock-gating DFFs reduced internal clocked-node capacitance for low-activity datapaths.',
        links: [
          { label: 'Morgenshtein2004', doi: '10.1109/ISCAS.2004.1329361' },
          { label: 'Hansson2004', doi: '10.1109/SOCC.2004.1362394' },
          { label: 'Tam2007', doi: '10.1109/EDSSC.2007.4450128' }
        ]
      },
      {
        era: '2013–2016 — Charge-Pumped & Direct-Path UDVS',
        text: '16T CPDFF shared dual charge pumps (CLKH > VDD, CLKL < GND) across 8 DFFs with anti-INWE sizing to operate down to 0.18 V (-50.8% EDP); C2DPFF/TGDPFF shortened master-slave logic depth via direct-path connections + adaptive beta-ratio body bias down to 60 mV / 24.7 pW in 130 nm silicon.',
        links: [
          { label: 'Wang2013', doi: '10.1109/ASSCC.2013.6690997' },
          { label: 'Hwang2016', doi: '10.1155/2016/8268917' }
        ]
      },
      {
        era: '2024–2026 — 22nm FDSOI DR-FF, ITG-FF, & 22T CF-MSFF',
        text: '22 nm FDSOI DR-FF (37T) paired an ADR Type II secondary latch with a 4T SLP-gated NMOS-header/VSS-PMOS-footer inverter and UHVth devices (12.2 pW sleep, 36.5 fJ/step @ 0.4 V); 2026 works added imperfect-TG near-threshold FFs and 22T FCFF pull-down-pruned MSFFs (-81.7% power vs. TGFF).',
        links: [
          { label: 'Ji2024', doi: '10.1109/TVLSI.2024.10684787' },
          { label: 'Bappy2026', doi: '10.1109/socc71045.2026.11773960' },
          { label: 'Lee2026', doi: '10.1109/ISCAS66217.2026.11562632' }
        ]
      }
    ],
    principle: 'Two complementary level-sensitive latches (Master & Slave) operate on opposite clock phases (CLK, CLKB) with static cross-coupled keepers.',
    pros: 'Highest PVT robustness, zero floating nodes, f_min = 0 Hz, near-zero hold time, and modular scan/async-reset composability (standard-cell TGFF backbone).',
    cons: 'High transistor count (20T–24T), 2-stage D-to-Q latency, and local CLK/CLKB clock-pin capacitance.'
  },
  {
    id: 'tspc',
    badge: 'tag-cyan',
    lineage: [
      {
        era: '1987–1990 — Classical Dynamic TSPC (Yuan & Svensson)',
        text: 'Cascaded three stages (P-C²MOS → C²MOS → N-C²MOS) clocked by a single non-inverted C wire, achieving non-transparency by shifting 1s/0s through the stack (200–230 MHz in 3 µm CMOS).',
        links: [
          { label: 'Yuan1987', doi: '10.1109/JSSC.1987.1052831' },
          { label: 'Yuan1989', doi: '10.1109/4.16303' }
        ]
      },
      {
        era: '1994 — Glitch-Free GHz TSPC (12T–16T)',
        text: 'Diagnosed slow discharge of precharged node C causing QB glitches when D=0, φ=0→1; added MN4 gated by inverted B (12T) and MN5/MP3 latching (16T) to reach 1.54 GHz (÷16) and 1.39 GHz (÷64/65) in 1.2 µm CMOS.',
        links: [{ label: 'Huang1994', doi: '10.1109/CICC.1994.409184' }]
      },
      {
        era: '2002–2007 — Extended TSPC & Half-VDD CRFF',
        text: 'E-TSPC introduced data-precharged PH/PL blocks for 2× I/O throughput; CRFF added P5/P6 to disconnect the latch from VDD during the transparency window (N1–N4), cutting contention and active power by 71% under half-VDD clocks in 90 nm Si.',
        links: [
          { label: 'Navarro2002', doi: '10.1109/TVLSI.2002.1043333' },
          { label: 'Levacq2007', doi: '10.1109/ESSCIRC.2007.4430277' }
        ]
      },
      {
        era: '2011 — Adaptive-Coupling (ACFF) & Split-Output SPC',
        text: 'Eliminated local clock buffers via an Adaptive-Coupling Element (ACE: parallel PMOS+NMOS gate-tied to D) that weakens retention coupling only when D ≠ Q so weak PMOS pass gates can switch (22T, 500k cells across 5 skew wafers in 40 nm, -77% idle energy).',
        links: [
          { label: 'Teh2011', doi: '10.1109/ISSCC.2011.5746344' },
          { label: 'Nakabayashi2011', doi: '10.1109/ISOCC.2011.6138673' }
        ]
      },
      {
        era: '2013 — Topologically Compressed 21T TCFF',
        text: 'Formulated an asymmetrical AND-NOR complex-gate MS topology and merged logically equivalent PMOS/NMOS devices across master and slave into 21T with only 3 clocked transistors (-75% power at α=0% in 40 nm Si).',
        links: [{ label: 'Kawai2013', doi: '10.1109/ASSCC.2013.6690996' }]
      },
      {
        era: '2015–2026 — Inter-Latch Sharing (ILSFF) & Retentive SPC',
        text: 'Drove 51 papers in 2015–2026: ILSFF deleted CKB devices from C²MOS and merged primary/secondary latch transistors to 20T (-35.2% PDAP, Vmin=0.3 V in 28 nm Si), paired with 18T dynamic-active/static-sleep retentive SPC.',
        links: [
          { label: 'Ko2026', doi: '10.1109/VLSITECHNOLOGYANDCIR65830.2026.11577647' },
          { label: 'Lee2026', doi: '10.1109/JSSC.2026.3753580' }
        ]
      }
    ],
    principle: 'Eliminates the local inverted clock (CLKB) using complementary NMOS/PMOS clocked devices or split-controlled feedback paths driven by a single CLK wire.',
    pros: 'Low clock-tree power (no local CLKB inverter switching every cycle), compact area (18T–20T in static SPC), and high speed in dynamic variants.',
    cons: 'Classic dynamic TSPC suffers from charge-sharing/leakage at low frequency; modern static SPC needs careful stacking to avoid contention at low VDD.'
  },
  {
    id: 'pff',
    badge: 'tag-purple',
    lineage: [
      {
        era: '1996 — Hybrid Latch-FF (HLFF) & Pulse-Register',
        text: 'Replaced the two-stage MS race with a brief one-shot transparency window (3-inverter delayed clock), giving negative setup time and latch-like soft-edge slack passing (340 ps latency in 0.35 µm; 100 MHz RISC / 200 MHz MAC with 630 ps pulse).',
        links: [
          { label: 'Partovi1996', doi: '10.1109/ISSCC.1996.488543' },
          { label: 'Kozu1996', doi: '10.1109/ISSCC.1996.488544' }
        ]
      },
      {
        era: '1998–1999 — Semi-Dynamic (SDFF) & Embedded Logic',
        text: 'Paired a dynamic front-end with a static backend and conditional shutoff to achieve zero/negative setup (~185 ps latency @ 0.25 µm), embedding Domino-style MUX2/AND/OR logic directly in the pull-down stack.',
        links: [{ label: 'Klass1998', doi: '10.1109/VLSIC.1998.688018' }]
      },
      {
        era: '2001–2002 — Reduced-Swing, NDKFF, & Static Explicit-Pulsed (SEPFF)',
        text: 'NDKFF used NAND-type keepers for reduced clock swing; SEPFF replaced the dynamic stage-1 of EPFF with a static latch to kill redundant X precharge when D=1 (-15.7% power, +7.9% speed), while STC-EPFF used a single clocked transistor.',
        links: [
          { label: 'Kim2001', doi: '10.1109/CICC.2001.922360' },
          { label: 'Tokumasu2002', doi: '10.1109/CICC.2002.1012782' },
          { label: 'Zhao2002', doi: '10.1109/MWSCAS.2002.1186902' }
        ]
      },
      {
        era: '2013 — Dual Dynamic Node Pulsed Hybrid (DDFF / DDFF-ELM)',
        text: 'Eliminated XCFF’s 4-inverter shutoff chain and SDFF’s single-node precharge by driving X2 directly from X1 (MP1) and conditionally discharging X2 through a single clocked NMOS (18T, -30%–37% power); DDFF-ELM embedded PDN logic cleanly.',
        links: [{ label: 'Absel2013', doi: '10.1109/TVLSI.2012.2213280' }]
      },
      {
        era: '2024–2025 — Automated Topology (SeGen) & 2 nm GAA',
        text: 'SeGen automated sequencing-element topology discovery; 2025 Samsung 2 nm GAA PTFF introduced a single-stage output latch cutting t_CQ by ~10% (2.5 ps @ 0.685 V) alongside triple-dynamic-node P-FFs.',
        links: [
          { label: 'Kang2024', doi: '10.1145/3676536.3676665' },
          { label: 'Oh2025', doi: '10.1109/SOCC66126.2025.11235329' }
        ]
      }
    ],
    principle: 'An explicit or implicit pulse generator creates a narrow transparency window on the rising clock edge, allowing a single latch stage to capture D.',
    pros: 'Near-zero or negative setup time (time borrowing), low D-to-Q latency, and easy embedded logic (MUX/AND/OR) in the first stage.',
    cons: 'Large positive hold time equal to pulse width; pulse-width sensitivity across PVT corners.'
  },
  {
    id: 'saff',
    badge: 'tag-yellow',
    lineage: [
      {
        era: '1999 — StrongARM / Nikolic SAFF',
        text: 'Adapted differential SRAM sense amps into a precharge-evaluate front-end + SR slave latch, then used Karnaugh-map synthesis to add NMOS keepers MN5/MN6 and decoupling inverters I3/I4, fixing floating-node leakage (190 ps t_CQ, -20 ps setup @ 0.18 µm).',
        links: [
          { label: 'Nikolić1999', doi: '10.1109/ISSCC.1999.759251' },
          { label: 'Nikolić1999', doi: '10.1109/ISCAS.1999.1471183' }
        ]
      },
      {
        era: '2000–2002 — Conditional-Capture (CCFF) & MTCMOS SAFF',
        text: 'CCFF gated precharge/evaluation using stored Q so internal nodes only switch when D ≠ Q (-61% power at α=0 vs. SAFF); 0.9 V MTCMOS SAFF combined reduced clock swing with sleep retention.',
        links: [
          { label: 'Kong2000', doi: '10.1109/ISSCC.2000.839785' },
          { label: 'Wang2002', doi: '10.1109/APASIC.2002.1031584' }
        ]
      },
      {
        era: '2006 — Balanced Rise/Fall Single-Ended SAFF',
        text: 'Inserted an Mn0 delay device on the falling path to equalize asymmetric NAND SR-latch rise/fall CLK-to-Q delays without a heavy symmetric slave redesign (23T, >25% power cut vs. PowerPC MSL).',
        links: [{ label: 'Ahmadi2006', doi: '10.1109/ICECS.2006.379718' }]
      },
      {
        era: '2018–2019 — Completion-Detection & Symmetric-Latch SAFF',
        text: 'SAFF-TCD generated a NAND transition-complete (TC) signal to gate the SA pull-down and slave latch, fixing low-VDD contention and dropping VDD,min from 735 mV to 162 mV in 22 nm FinFET.',
        links: [
          { label: 'Jeong2018', doi: '10.1109/TVLSI.2017.2777788' },
          { label: 'Pandey2019', doi: '10.1109/WITCONECE48374.2019.9092898' }
        ]
      },
      {
        era: '2023–2026 — Conditional-Bridging (CBFF) & Conditional-Precharge SAFF',
        text: 'CBFF-S/D added a conditional bridging device enabled only during transitions to keep the slave static with lower CK load (-56.2% power / -33.6% min DQ in 28 nm), followed by non-redundant-transition conditional-precharge SAFFs.',
        links: [{ label: 'Joo2023', doi: '10.1109/ACCESS.2023.3328563' }]
      }
    ],
    principle: 'Differential precharge-evaluate sense-amplifier front-end discharges one side on CLK=0→1 based on D/DB, driving an SR slave latch.',
    pros: 'Near-zero setup time, fast differential sensing, and natural compatibility with low-swing/differential buses.',
    cons: 'Classic cross-coupled NAND SR slave has asymmetric rise/fall t_CQ; unconditional precharge wastes idle power unless gated.'
  },
  {
    id: 'detff',
    badge: 'tag-coral',
    lineage: [
      {
        era: '1981 — Unger Formalization of DETFF',
        text: 'Derived DET D-FF and JK-FF specifications from primitive asynchronous flow tables via serial closed-partition decomposition (front machine Y1=C, second latch clocked by C ⊕ y1 edge pulse).',
        links: [{ label: 'Unger1981', doi: '10.1109/TC.1981.1675811' }]
      },
      {
        era: '1988–1993 — Parallel Latch-Mux CMOS DETFF',
        text: 'Placed two opposite-phase cross-coupled latches in parallel (Latch 1 enabled on CLK=1, Latch 2 on CLK=0) feeding a pass-transistor output mux (26T in 1990 vs. ~36T Unger gate decomposition).',
        links: [{ label: 'Lu1990', doi: '10.1109/4.58294' }]
      },
      {
        era: '2001–2002 — Static Differential & Conditional-Precharge DETFF',
        text: 'DE-CPFF created dual-edge transparency windows and evaluated internal node S conditionally from prior Q (skipping redundant precharge when D=Q=1), running 12% faster at 250 MHz DET vs. 500 MHz SET in 0.18 µm.',
        links: [
          { label: 'Moisiadis2001', doi: '10.1109/CICC.2001.922359' },
          { label: 'Nedovic2002', doi: '10.1109/LPE.2002.1029540' }
        ]
      },
      {
        era: '2013 — 9T Partial-TG XOR Dual-Edge Pulse DETFF',
        text: 'Replaced the 4T full-TG XOR clock-pulse generator with a 3T low-swing partial-TG XOR (M1 PMOS, M2/M3 NMOS) + skewed latch with selective low-Vt level restoration (9T total, 29.63 µm², 4.57 fJ/trans in 130 nm Multi-Vt).',
        links: [{ label: 'Muthukumar2013', doi: '10.1587/elex.10.20130639' }]
      },
      {
        era: '2019–2026 — Static Contention-Free SSPC/TSPC & 2 nm DETFF',
        text: 'SSPC DET-FF used NOR/NAND data-dependent CTP/CTN signals + PMOS keepers with zero pulse generator/CLKB (0.3 V in 28 nm); 8CTSPC-DET cut clock FETs to 8 (34T, 65 nm); 2026 2 nm DET architecture added XNOR CGC + DCM/DCA duty-cycle control.',
        links: [
          { label: 'Lee2019', doi: '10.1587/elex.16.20190528' },
          { label: 'Maheshwari2025', doi: '10.1109/CCECE64018.2025.11364454' },
          { label: 'Peng2026', doi: '10.1109/ISSCC49663.2026.11409316' }
        ]
      }
    ],
    principle: 'Samples D on both rising (0→1) and falling (1→0) clock edges via parallel opposite-phase latches or dual-edge pulse, halving clock frequency.',
    pros: 'Cuts clock-distribution dynamic power by up to ~50% for equal data throughput.',
    cons: 'Sensitive to clock duty-cycle distortion; pass-gate DETFFs suffer Vt drops at SS/FS corners in single-Vt processes.'
  },
  {
    id: 'custom',
    badge: 'tag-lime',
    lineage: [
      {
        era: '1995 — Half-Swing Clocking',
        text: 'Used stacked driver inverters + capacitive divider (CA/CB ≈ VDD/2) so NMOS clocks swing 0→VDD/2 and PMOS clocks swing VDD→VDD/2 while logic stays at full VDD (67% measured clocking power cut in 0.5 µm).',
        links: [{ label: 'Kojima1995', doi: '10.1109/4.375963' }]
      },
      {
        era: '1997–1998 — Individual Clock Gating & Data-Transition Look-Ahead',
        text: 'DL-DFF added a 7T XOR look-ahead comparing D vs. Q to gate a 0.6 ns local pulse clock (break-even α < ~60%, -29% power in 0.25 µm CMOS/SIMOX).',
        links: [{ label: 'Nogawa1998', doi: '10.1109/4.668984' }]
      },
      {
        era: '2003–2012 — Variable Sampling Window & LC-Resonant Clocking',
        text: 'LS-DCCFF combined reduced-swing inverter clock ports with conditional capture and a dual-mode FS/LS mux for 0.65 VDD sinusoidal LC-resonant clocks without a 2nd supply (90 nm Si MAC).',
        links: [{ label: 'Esmaeili2012', doi: '10.1109/TVLSI.2011.2158613' }]
      },
      {
        era: '2015–2026 — Absorption & Minimum Clock-Load (MCFF)',
        text: 'Started from CCMOS and applied Effective Transition Sensing (ETS) + Clock Merge and Replacement (CMR) to compress all clock loads to 1 pull-up + 1 pull-down (2 CK loads, 23T), reaching 0.22 fJ/cycle @ 0.35 V in 28 nm Si.',
        links: [{ label: 'Duan2026', doi: '10.1109/ESSERC71398.2026.11782032' }]
      }
    ],
    principle: 'Compares incoming D with stored Q (XOR/XNOR) or uses reduced-swing clocks to suppress internal switching whenever D == Q.',
    pros: 'Dramatic power savings at typical SoC data activities (5%–20%).',
    cons: 'Comparator area and setup overhead; higher power than TGFF when data activity exceeds ~50%.'
  },
  {
    id: 'dyn',
    badge: '',
    lineage: [
      {
        era: '1997 — CCSP High-Speed Dynamic MOS',
        text: 'Replaced split-output (SP) single-MOS pass gates with complementary TGs for rail-to-rail A/B nodes and precharged/predischarged on CLK=0 so evaluate charges only one gate (+15% Fmax, 1.25 GHz MUX/DEMUX in 0.35 µm).',
        links: [{ label: 'Kanno1997', doi: '10.1109/ESSCIRC.1997.1470925' }]
      },
      {
        era: '2006 — 14:1 Dynamic MUX+FF with Select-Activity Detection',
        text: 'Combined cascaded dynamic Actual (1stAD/2ndAD) and Replica paths for D[13:0]/E[13:0] with intentional NWELL-edge Vt shift on 1stRD, holding state on pipeline stalls without an external enable.',
        links: [{ label: 'Sumita2006', doi: '10.1109/ISSCC.2006.1696234' }]
      },
      {
        era: '2010–2015 — Overlap-Based Logic Cell & Dual-Dynamic Embedded Logic',
        text: 'Evaluated an embedded PDN/LUT only during intentional 1–1 clock overlap (single inverter overlap generator, 125.6 µm² in 0.18 µm), followed by 18T DDFF-ELM in a clock-gated 4-bit ring counter.',
        links: [
          { label: 'Sarbishei2010', doi: '10.1109/TVLSI.2008.2009453' },
          { label: 'Tirpude2015', doi: '10.1109/ICCSP.2015.7322788' }
        ]
      },
      {
        era: '2021 — Latch-Free Differential Dynamic',
        text: 'Removed the explicit output latching stage by using an internal pulsed PCK to collocate precharge and evaluation near the CLKB edge (-253 ps rising DQ, 77 ps falling DQ in 65 nm).',
        links: [{ label: 'Kim2021', doi: '10.1109/ICECS53924.2021.9665559' }]
      }
    ],
    principle: 'Stores state dynamically on precharged/evaluated internal node capacitances without an explicit static feedback loop.',
    pros: 'Minimal transistor count and highest raw switching speed.',
    cons: 'Minimum frequency limit (f_min > 0), charge-sharing/noise sensitivity, and unsuitability for clock-gated standby.'
  }
];

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

const FUNC_LINEAGES = [
  {
    name: '1. Data Retention / Sleep / Power-Gated (24 Papers)',
    badge: 'tag-purple',
    steps: [
      {
        era: '1995–1997 — Mutoh Type I & Balloon Type IV MTCMOS Latches',
        text: 'Placed high-Vth retention latches alongside low-Vth active datapaths using dedicated sleep/restore switches (B1/B2) to cut standby leakage during power gating.',
        links: [{ label: 'Wang2002', doi: '10.1109/APASIC.2002.1031584' }]
      },
      {
        era: '2017–2019 — 0.4 V Retentive TSPC (18T / 65nm LP)',
        text: 'Demonstrated 0.08 fJ/cycle (28 nm FDSOI) and 0.5 fJ/cycle (65 nm LP) retentive TSPC topologies where CK-low holds static state without external balloon control.',
        links: [
          { label: 'Stas2017', doi: '10.1109/ISCAS.2017.8050999' },
          { label: 'Moreau2019', doi: '10.1109/ISCAS.2019.8702680' }
        ]
      },
      {
        era: '2024 — 22 nm FDSOI ADR DR-FF (37T, 12.2 pW)',
        text: 'Combined an ADR Type II secondary latch with a mixed-Vth SLP-gated NMOS-header/VSS-PMOS-footer inverter and UHVth devices (0.35 V) for 12.2 pW sleep leakage and 36.5 fJ/step at 0.4 V.',
        links: [{ label: 'Ji2024', doi: '10.1109/TVLSI.2024.10684787' }]
      },
      {
        era: '2026 — 18T Dynamic-Active Static-Sleep SPC',
        text: 'Paired a dynamic primary sampler with a static SPC secondary keeper in 28 nm FD-SOI (1.59 fJ/cycle @ 1.0 V, -58.7% DSP clock+reg power vs. TGFF, Vmin = 0.4 V).',
        links: [{ label: 'Lee2026', doi: '10.1109/JSSC.2026.3753580' }]
      }
    ],
    mechanism: 'Adds a high-Vth / UHVth always-on secondary retention loop or heterogeneous dynamic-active/static-sleep keeper so state survives power-gating and retentive clock-gating.',
    tradeoff: 'Delivers pW-class standby leakage with zero-cycle wakeup restore, at ~20%–40% area and SLP/RET routing overhead.'
  },
  {
    name: '2. Internal Data-Driven / Change-Sensing (50 Papers)',
    badge: 'tag-lime',
    steps: [
      {
        era: '1997–1998 — Data-Transition Look-Ahead DL-DFF',
        text: 'Inserted an XNOR comparator between D and Q to gate the internal clock pulse when D == Q, eliminating redundant clock transitions without external EN pins.',
        links: [{ label: 'Nogawa1998', doi: '10.1109/4.668984' }]
      },
      {
        era: '2000–2005 — Conditional-Capture (CCFF) & Conditional-Precharge',
        text: 'Integrated data-dependent discharge suppression directly into differential SAFF/P-FF evaluation stacks, cutting idle switching power by 30%–65% at low activity.',
        links: [{ label: 'Kong2000', doi: '10.1109/ISSCC.2000.839785' }]
      },
      {
        era: '2013 — Conditional-Clock Pulse-Triggered P-FF',
        text: 'Gated the local pulse generator with Q-feedback so internal dynamic nodes stay precharged when D does not toggle.',
        links: [{ label: 'Xiang2013', doi: '10.1109/ISCAS.2013.6571797' }]
      },
      {
        era: '2022–2026 — Dual Change-Sensing (24T DCSFF) & MCFF',
        text: 'Split the change-sensing node into DCS-1/DCS-2 in 65 nm CMOS to eliminate short-circuit glitches (-98% power at ~0% activity, -32% at 100%, 112.7 ps C-Q).',
        links: [{ label: 'Park2022', doi: '10.3390/electronics11060877' }]
      }
    ],
    mechanism: 'Embeds an internal XOR/XNOR or split change-sensing comparator between D and Q to block clock-pulse, precharge, or internal-node switching whenever D == Q.',
    tradeoff: '30%–98% power savings at typical α = 0%–20% without external EN; comparator energy slightly penalizes α ≥ 50%.'
  },
  {
    name: '3. Near- / Sub-Threshold & Ultra-Low-Voltage (26 Papers)',
    badge: 'tag-cyan',
    steps: [
      {
        era: '2009 — Subthreshold Contention-Free FF',
        text: 'Identified ratioed-keeper failures under 65 nm sub-Vt process mismatch and replaced weak pass-gates with full-CMOS contention-free paths.',
        links: [{ label: 'Fisher2009', doi: '10.1109/ISCAS.2009.5118070' }]
      },
      {
        era: '2013–2016 — 0.18 V CPDFF & 60 mV Direct-Path C2DPFF',
        text: '16T CPDFF shared dual clock charge pumps (CLKH > VDD, CLKL < GND) down to 0.18 V; C2DPFF used direct-path C²MOS + adaptive beta-ratio body bias down to 60 mV / 24.7 pW in 130 nm silicon.',
        links: [{ label: 'Hwang2016', doi: '10.1155/2016/8268917' }]
      },
      {
        era: '2018–2024 — 162 mV SAFF-TCD & 14nm FinFET 17T PSTSPC',
        text: 'Transition-completion detection (SAFF-TCD) enabled reliable sensing down to 162 mV, while 17T pseudo-static TSPC reached 1.22 fJ/cycle in 14 nm FinFET.',
        links: [
          { label: 'Jeong2018', doi: '10.1109/TVLSI.2017.2777788' },
          { label: 'Lee2024', doi: '10.1109/ESSERC62670.2024.10719564' }
        ]
      },
      {
        era: '2025 — Sub-50 mV Recursive-Stacking Body-Bias (ELVFF)',
        text: 'Rebuilt NAND-latch FF using 3RSBB-NANDs and 1RSBB-INVs in 180 nm DNW (588T), achieving 39 mV silicon retention (27 mV swing, 6.03 nW) for TEG energy harvesters.',
        links: [{ label: 'Sumi2025', doi: '10.1109/ISCAS56072.2025.11043919' }]
      }
    ],
    mechanism: 'Eliminates ratioed contention and pass-gate Vt drops using full-CMOS TGs, recursive body-biased stacking, charge-pumping, or completion detection.',
    tradeoff: 'Enables pW–nW operation down to 39–60 mV, trading off multi-ns delay and larger sizing for Ion/Ioff margin.'
  },
  {
    name: '4. Radiation-Hardened / Soft-Error Tolerant (18 Papers)',
    badge: 'tag-coral',
    steps: [
      {
        era: '1990s — Triple Modular Redundancy (TMR) & Guard-Gate Latches',
        text: 'Voted across three independent storage cells to mask single-event upsets (SEU) at >3× area and power cost.',
        links: []
      },
      {
        era: '2000s–2010s — DICE (Dual Interlocked Storage Cell) & QUATRO',
        text: 'Cross-coupled 4-node PMOS/NMOS interlocks so a charge-collection hit on any single internal node is restored by its two unaffected neighbors.',
        links: [{ label: 'Calin1996', doi: '10.1109/23.556880' }]
      },
      {
        era: '2020s — Low-Power/Area DICE & SET-Filtered TSPC/SAFF',
        text: 'Merged C-element SET pulse filtering with compact interleaved storage nodes for automotive ASIL-D and aerospace rad-hard SoCs.',
        links: [{ label: 'Lapshev2016', doi: '10.1109/TCSI.2016.2587282' }]
      }
    ],
    mechanism: 'Splits storage across redundant interleaved nodes (DICE/QUATRO) or C-element filters so a single-event upset/transient (SEU/SET) is self-restored.',
    tradeoff: 'Essential for space/automotive reliability; incurs 1.5×–3× transistor count and higher node capacitance.'
  },
  {
    name: '5. Async/Sync Control, Toggle (TFF), & Counters (39 Papers)',
    badge: 'tag-teal',
    steps: [
      {
        era: '1973–1989 — C²MOS Ring Counters & TSPC GHz Dividers',
        text: 'Wired QN → D in C²MOS and Yuan–Svensson TSPC stages to push divide-by-2/4 prescalers past 230 MHz in 3 µm CMOS.',
        links: [{ label: 'Yuan1989', doi: '10.1109/4.16303' }]
      },
      {
        era: '1994 — Glitch-Free 1.54 GHz ÷16 / ÷64/65 TSPC Prescalers',
        text: 'Added MN4/MP3 glitch suppression in 1.2 µm CMOS TSPC to reach 1.54 GHz (÷16) and 1.39 GHz (÷64/65) dual-modulus prescalers.',
        links: [{ label: 'Huang1994', doi: '10.1109/CICC.1994.409184' }]
      },
      {
        era: '2018–2023 — Preset-able TSPC & Compact Clock-Gated 16STFF',
        text: 'Merged high-speed local clock generation with compact 16-state toggle flip-flops (16STFF) for synchronous up/down counters.',
        links: [
          { label: 'Shaikh2018', doi: '10.1109/ISDCS.2018.8379677' },
          { label: 'Lee2023', doi: '10.1109/TCSI.2023.3307611' }
        ]
      }
    ],
    mechanism: 'Hardwires QN → D (Q <= ~Q) or embeds XOR/clock-gating directly into compact prescaler/counter stages.',
    tradeoff: 'Maximizes toggle f_max in PLL dividers and counters; specialized for divide/count datapaths rather than general RTL D-FFs.'
  },
  {
    name: '6. Level-Shifting / Reduced-Swing Clocking (11 Papers)',
    badge: 'tag-yellow',
    steps: [
      {
        era: '1995–1998 — Half-Swing Clocking & RCSFF',
        text: 'Halved clock-tree swing to VDD/2 (75% clock power savings) and introduced Reduced Clock-Swing FF (RCSFF, 63% power reduction) via body-biased high-Vth receivers.',
        links: [
          { label: 'Kojima1995', doi: '10.1109/4.375963' },
          { label: 'Kawaguchi1998', doi: '10.1109/4.668997' }
        ]
      },
      {
        era: '2001–2007 — Reduced-Swing Single-Clock & Half-VDD CRFF',
        text: 'CRFF disconnected the latch pull-up from VDD during transparency (P5/P6) to eliminate static contention under half-VDD clocks (-60% to -71% power in 90 nm Si).',
        links: [
          { label: 'Kim2001', doi: '10.1109/CICC.2001.922360' },
          { label: 'Levacq2007', doi: '10.1109/ESSCIRC.2007.4430277' }
        ]
      },
      {
        era: '2012–2020s — Low-Swing LC Resonant & VDDL→VDDH LSFF',
        text: 'Adapted differential conditional-capturing FFs for 0.65 VDD LC-resonant clock grids and embedded VDDL→VDDH level shifting at DVFS domain boundaries.',
        links: [{ label: 'Esmaeili2012', doi: '10.1109/TVLSI.2011.2158613' }]
      }
    ],
    mechanism: 'Integrates voltage-level conversion or reduced-swing clock receivers directly inside the Master latch or differential sense-amp front-end.',
    tradeoff: 'Cuts clock-distribution CV²f power by 50%–75% and removes standalone level-shifter delay; requires dual VDDL/VDDH rails or resonant clocks.'
  },
  {
    name: '7. Non-Volatile & Emerging Devices (10 Papers)',
    badge: '',
    steps: [
      {
        era: '2013–2017 — FRAM / ReRAM Non-Volatile FFs',
        text: 'Paired CMOS latches with resistive/ferroelectric elements for zero-leakage power-off state backup.',
        links: []
      },
      {
        era: '2018–2024 — STT-MTJ, 22 nm FinFET, & 14 nm FinFET PSTSPC',
        text: 'Combined STT-MTJ shadow storage with FinFET-friendly contention-free topologies (14 nm FinFET 17T PSTSPC at 1.22 fJ/cycle).',
        links: [
          { label: 'Jeong2018', doi: '10.1109/TVLSI.2017.2777788' },
          { label: 'Lee2024', doi: '10.1109/ESSERC62670.2024.10719564' }
        ]
      },
      {
        era: '2025 — Samsung 2 nm GAA Nanosheet Output-Latch PTFF',
        text: 'Redesigned pulse-triggered FF with a single-stage output latch in Samsung 2 nm GAA, cutting C-Q delay by ~2.5 ps (~10%) at sspg / 0.685 V / 125°C.',
        links: [{ label: 'Oh2025', doi: '10.1109/SOCC66126.2025.11235329' }]
      }
    ],
    mechanism: 'Shadows CMOS state into MTJ/FeFET/ReRAM elements for zero-power shutdown, or co-optimizes transistor stacks for FinFET/GAA width quantization.',
    tradeoff: 'Enables normally-off instant-on computing and 2 nm GAA speed gains, subject to NV write energy/endurance or higher PTFF active power.'
  },
  {
    name: '8. Timing-Error Resilient (Razor) & Multi-Bit (MBFF) (12 Papers)',
    badge: 'tag-cyan',
    steps: [
      {
        era: '1996 — Hybrid-Latch Flip-Flop (HLFF) Soft-Edge Slack Passing',
        text: 'Used a brief 1-0-1 pulse window in a hybrid latch to absorb clock skew and pass timing slack across pipeline boundaries.',
        links: [{ label: 'Kozu1996', doi: '10.1109/ISSCC.1996.488544' }]
      },
      {
        era: '2000s–2011 — Razor Shadow-Latch Error Detection & 40nm ACFF',
        text: 'Paired main FFs with delayed shadow latches + XOR error comparators for in-situ DVFS margin elimination, alongside 40 nm ACFF (-77% idle energy across 500k cells).',
        links: [
          { label: 'Ernst2003', doi: '10.1109/MICRO.2003.1253179' },
          { label: 'Teh2011', doi: '10.1109/ISSCC.2011.5746344' }
        ]
      },
      {
        era: '2010s–2020s — Multi-Bit Shared-Clock MBFFs (2-bit / 4-bit / 8-bit)',
        text: 'Amortized one CK/CKB clock-inverter pair across 2–8 flip-flop bits in standard FinFET/GAA cell libraries.',
        links: [{ label: 'Lee2026', doi: '10.1109/ISCAS66217.2026.11562632' }]
      }
    ],
    mechanism: 'Razor detects late-arriving data via a delayed shadow latch for dynamic voltage scaling; MBFF shares local clock inverters across N bits.',
    tradeoff: 'Razor eliminates worst-case PVT guardbands; MBFF cuts clock-pin power and cell area by 15%–30% at tighter P&R clustering constraints.'
  }
];

function renderFuncCards() {
  const box = document.getElementById('func-cards');
  if (!box) return;
  box.innerHTML = FUNC_LINEAGES.map(f => {
    const stepsHtml = f.steps.map(step => {
      const linksHtml = (step.links || []).map(l =>
        `<a class="design-link" href="https://doi.org/${encodeURIComponent(l.doi)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(l.label)}]</a>`
      ).join(' ');
      return `<li style="margin-bottom:8px;"><strong>${escapeHtml(step.era)}:</strong> ${escapeHtml(step.text)} ${linksHtml}</li>`;
    }).join('');
    return `
      <div class="arch-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0;">${escapeHtml(f.name)}</h3>
          <span class="tag ${f.badge}">Functional Lineage</span>
        </div>
        <div style="font-size:0.82rem; margin:8px 0;">
          <strong>Historical Evolution:</strong>
          <ol style="margin:6px 0 8px 18px; padding:0;">${stepsHtml}</ol>
        </div>
        <p style="font-size:0.82rem; margin:6px 0;"><strong>Mechanism:</strong> ${escapeHtml(f.mechanism)}</p>
        <p style="font-size:0.82rem; margin:6px 0; color:#334155;"><strong>Trade-offs:</strong> ${escapeHtml(f.tradeoff)}</p>
      </div>
    `;
  }).join('');
}

async function init() {
  const [res, ppaRes] = await Promise.all([fetch('data.json'), fetch('ppa_38.json')]);
  DATA = await res.json();
  PPA_DATA = await ppaRes.json();

  renderArchCards();
  renderFuncCards();
  renderHistoryChart();
  renderRefFilters();
  renderRefTable();
  renderCommercialTable();
  renderPpaTable();
  fetchGitHubStars();

  const hash = window.location.hash.replace('#', '');
  if (['taxonomy', 'fundamentals'].includes(hash)) {
    switchTab(hash);
  }
}

async function fetchGitHubStars() {
  try {
    const res = await fetch('https://api.github.com/repos/SJTU-YONGFU-RESEARCH-GRP/flip-flop-website');
    if (!res.ok) return;
    const info = await res.json();
    const el = document.getElementById('github-star-count');
    if (el && typeof info.stargazers_count === 'number') el.textContent = String(info.stargazers_count);
  } catch (_) { }
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    switchTab(btn.dataset.tab);
    history.replaceState(null, '', `#${btn.dataset.tab}`);
  });
});

// KPI strip removed

function renderArchCards() {
  const famMap = Object.fromEntries(DATA.families.map(f => [f.id, f]));
  document.getElementById('arch-cards').innerHTML = ARCH_DETAILS.map(a => {
    const f = famMap[a.id] || {};
    const stepsHtml = a.lineage.map(step => {
      const linksHtml = (step.links || []).map(l =>
        `<a class="design-link" href="https://doi.org/${encodeURIComponent(l.doi)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(l.label)}]</a>`
      ).join(' ');
      return `<li style="margin-bottom:8px;"><strong>${escapeHtml(step.era)}:</strong> ${escapeHtml(step.text)} ${linksHtml}</li>`;
    }).join('');
    const figHtml = a.id === 'ms'
      ? `<div style="margin:8px 0 12px; background:var(--cream); border:var(--border-ink-sm); border-radius:var(--radius-sm); padding:6px;"><img src="figures/lineage_arch_ms.gif" alt="${escapeHtml(f.name || a.id)} Schematic Evolution GIF" style="width:100%; height:auto; display:block;"></div>`
      : '';
    return `
      <div class="arch-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0;">${escapeHtml(f.name || a.id)}</h3>
          <button type="button" class="tag ${a.badge} ff-fam-jump" data-jump-fam="${escapeHtml(a.id)}" title="Filter 223-paper table to ${escapeHtml(f.short || a.id)}">${f.paper_count || 0} Papers &rarr;</button>
        </div>
        ${figHtml}
        <div style="font-size:0.82rem; margin:8px 0;">
          <strong>Historical Lineage:</strong>
          <ol style="margin:6px 0 8px 18px; padding:0;">${stepsHtml}</ol>
        </div>
        <p style="font-size:0.82rem; margin:6px 0;"><strong>Working Principle:</strong> ${escapeHtml(a.principle)}</p>
        <p style="font-size:0.82rem; margin:6px 0; color:#065f46;"><strong>Pros:</strong> ${escapeHtml(a.pros)}</p>
        <p style="font-size:0.82rem; margin:6px 0; color:#991b1b;"><strong>Cons:</strong> ${escapeHtml(a.cons)}</p>
      </div>
    `;
  }).join('');
  document.querySelectorAll('#arch-cards [data-jump-fam]').forEach(btn => {
    btn.addEventListener('click', () => jumpToRefFamily(btn.dataset.jumpFam));
  });
}

function jumpToRefFamily(famId) {
  refFamily = famId || 'all';
  document.querySelectorAll('#ref-family-filters .filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.fam === refFamily);
  });
  renderRefTable();
  const refTbl = document.getElementById('ref-table');
  if (refTbl) refTbl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderHistoryChart() {
  const bins = {};
  DATA.papers.forEach(p => {
    const b = `${Math.floor(p.year / 5) * 5}`;
    bins[b] = bins[b] || {};
    bins[b][p.family] = (bins[b][p.family] || 0) + 1;
  });
  const keys = Object.keys(bins).sort();
  const rawMax = Math.max(...keys.map(k => Object.values(bins[k]).reduce((a, b) => a + b, 0)), 1);
  const yStep = rawMax > 40 ? 10 : 5;
  const maxY = Math.ceil((rawMax * 1.12) / yStep) * yStep;

  const W = 940, H = 340, pad = { l: 58, r: 22, t: 28, b: 58 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const step = plotW / keys.length;
  const bw = step * 0.68;

  let grid = '';
  for (let val = 0; val <= maxY; val += yStep) {
    const y = pad.t + plotH - (val / maxY) * plotH;
    grid += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="#151b20" stroke-opacity="${val === 0 ? '0.5' : '0.16'}" stroke-width="1" ${val > 0 ? 'stroke-dasharray="4 4"' : ''}/>`;
    grid += `<text x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#151b20" font-family="JetBrains Mono, monospace">${val}</text>`;
  }

  let bars = '';
  keys.forEach((k, i) => {
    let yCur = pad.t + plotH;
    const x = pad.l + i * step + (step - bw) / 2;
    let total = 0;
    DATA.families.forEach(f => {
      const cnt = bins[k][f.id] || 0;
      if (!cnt) return;
      total += cnt;
      const h = (cnt / maxY) * plotH;
      yCur -= h;
      bars += `<rect class="ff-fam-jump" data-jump-fam="${escapeHtml(f.id)}" x="${x.toFixed(1)}" y="${yCur.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${f.color}" stroke="#151b20" stroke-width="1.2"><title>${k}–${Number(k)+4} ${f.short}: ${cnt} (click to filter)</title></rect>`;
    });
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(yCur - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#151b20" font-family="JetBrains Mono, monospace">${total}</text>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - pad.b + 18}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#151b20" font-family="JetBrains Mono, monospace">${k}–${String(Number(k)+4).slice(-2)}</text>`;
  });

  document.getElementById('history-chart').innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%; max-width:960px; height:auto; display:block; margin:0 auto;">
      <rect x="${pad.l}" y="${pad.t}" width="${plotW}" height="${plotH}" fill="#fffaf0" stroke="#151b20" stroke-width="2"/>
      ${grid}
      ${bars}
      <text x="${pad.l + plotW / 2}" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="800" fill="#151b20">5-Year Publication Window</text>
      <text x="16" y="${pad.t + plotH / 2}" text-anchor="middle" font-size="12" font-weight="800" fill="#151b20" transform="rotate(-90 16 ${pad.t + plotH / 2})">Papers per Bin</text>
    </svg>
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; justify-content:center;">
      ${DATA.families.map(f => `
        <button type="button" class="tag ff-fam-jump" data-jump-fam="${escapeHtml(f.id)}" style="background:#fffaf0; display:inline-flex; align-items:center; gap:6px; padding:4px 10px;" title="Filter 223-paper table to ${escapeHtml(f.short)}">
          <span style="width:11px; height:11px; border-radius:3px; background:${f.color}; border:1.5px solid #151b20; display:inline-block;"></span>
          <span>${escapeHtml(f.short)} (${f.paper_count})</span>
        </button>
      `).join('')}
    </div>
  `;
  document.querySelectorAll('#history-chart [data-jump-fam]').forEach(el => {
    el.addEventListener('click', () => jumpToRefFamily(el.dataset.jumpFam));
  });
}

// --- REFERENCES TABLE ---
function renderRefFilters() {
  const box = document.getElementById('ref-family-filters');
  const btns = [`<button class="filter-btn active" data-fam="all">All (${DATA.papers.length})</button>`]
    .concat(DATA.families.map(f => `<button class="filter-btn" data-fam="${f.id}">${escapeHtml(f.short)} (${f.paper_count})</button>`));
  box.innerHTML = btns.join('');
  box.querySelectorAll('.filter-btn').forEach(b => b.addEventListener('click', () => {
    refFamily = b.dataset.fam;
    box.querySelectorAll('.filter-btn').forEach(x => x.classList.toggle('active', x === b));
    renderRefTable();
  }));
}

function renderRefTable() {
  const q = (document.getElementById('ref-search').value || '').toLowerCase();
  const famMap = Object.fromEntries(DATA.families.map(f => [f.id, f]));
  let rows = DATA.papers.filter(p => {
    if (refFamily !== 'all' && p.family !== refFamily) return false;
    if (q && !(`${p.year} ${p.title} ${p.authors} ${p.venue} ${p.doi}`.toLowerCase().includes(q))) return false;
    return true;
  });
  rows.sort((a, b) => {
    const va = a[refSort.key] || '', vb = b[refSort.key] || '';
    if (va < vb) return refSort.asc ? -1 : 1;
    if (va > vb) return refSort.asc ? 1 : -1;
    return 0;
  });
  document.querySelector('#ref-table tbody').innerHTML = rows.map(p => {
    const f = famMap[p.family] || { short: p.family, color: '#cbd5e1' };
    const doiHtml = p.doi ? `<a class="design-link mono" style="font-size:0.76rem;" href="https://doi.org/${encodeURIComponent(p.doi)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.doi)}</a>` : '—';
    return `
      <tr>
        <td class="num">${p.year}</td>
        <td style="font-weight:700;">${escapeHtml(p.title)}</td>
        <td style="font-size:0.8rem; color:#334155;">${escapeHtml(p.authors || '—')}</td>
        <td style="font-size:0.8rem;">${escapeHtml(p.venue || '—')}</td>
        <td><span class="tag" style="background:${f.color}33;">${escapeHtml(f.short)}</span></td>
        <td>${doiHtml}</td>
      </tr>
    `;
  }).join('');
}

document.getElementById('ref-search').addEventListener('input', renderRefTable);
document.querySelectorAll('#ref-table th[data-sort]').forEach(th => {
  th.addEventListener('click', () => {
    const k = th.dataset.sort;
    refSort = { key: k, asc: refSort.key === k ? !refSort.asc : (k !== 'year') };
    renderRefTable();
  });
});

// --- TAB 2: FUNDAMENTALS ---
function renderCommercialTable() {
  const q = (document.getElementById('comm-search').value || '').toLowerCase();
  let rows = DATA.commercial.filter(c => {
    if (commGroup !== 'all' && c.group !== commGroup) return false;
    if (q && !(`${c.name} ${c.group} ${c.description} ${c.verilog}`.toLowerCase().includes(q))) return false;
    return true;
  });
  rows.sort((a, b) => {
    const va = a[commSort.key], vb = b[commSort.key];
    if (va < vb) return commSort.asc ? -1 : 1;
    if (va > vb) return commSort.asc ? 1 : -1;
    return 0;
  });
  document.querySelector('#comm-table tbody').innerHTML = rows.map(c => `
    <tr>
      <td class="num">${c.id}</td>
      <td><a class="design-link" href="cell.html?name=${encodeURIComponent(c.name)}"><code>${escapeHtml(c.name)}</code></a></td>
      <td><span class="tag tag-cyan">${escapeHtml(c.group)}</span></td>
      <td style="font-size:0.8rem;">${escapeHtml(c.architecture)}</td>
      <td style="font-size:0.82rem;">${escapeHtml(c.description)}</td>
      <td><code style="font-size:0.76rem;">${escapeHtml(c.verilog)}</code></td>
    </tr>
  `).join('');
}

document.getElementById('comm-search').addEventListener('input', renderCommercialTable);
document.querySelectorAll('#comm-group-filters .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    commGroup = btn.dataset.group;
    document.querySelectorAll('#comm-group-filters .filter-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderCommercialTable();
  });
});
document.querySelectorAll('#comm-table th[data-sort]').forEach(th => {
  th.addEventListener('click', () => {
    const k = th.dataset.sort;
    commSort = { key: k, asc: commSort.key === k ? !commSort.asc : true };
    renderCommercialTable();
  });
});

function updateCompareBadge() {
  const el = document.getElementById('ppa-compare-count');
  if (el) el.textContent = `${compareCells.length}/4`;
}

function renderCompareModal() {
  const body = document.getElementById('ff-compare-body');
  if (!body) return;
  if (!compareCells.length) {
    body.innerHTML = '<p style="margin:8px 0; font-size:0.9rem;">Select 2–4 cells using the <strong>Cmp</strong> checkboxes in the FreePDK45 PPA table.</p>';
    return;
  }
  const alpha = Number(document.getElementById('ppa-alpha')?.value ?? 10) / 100;
  const freq = Number(document.getElementById('ppa-freq')?.value ?? 500e6);
  const picked = compareCells.map(n => PPA_DATA.find(r => r.name === n)).filter(Boolean);
  const cols = picked.map(r => {
    const ptot = (alpha * r.e_sw_fj * 1e-15 * freq + r.p_leak_nw * 1e-9) * 1e6;
    return `
      <td style="vertical-align:top; min-width:210px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <a class="design-link" href="cell.html?name=${encodeURIComponent(r.name)}"><strong><code>${escapeHtml(r.name)}</code></strong></a>
          <span class="tag tag-yellow">${r.nt}T</span>
        </div>
        <div style="background:#fff; border:1.5px solid var(--ink); border-radius:6px; padding:6px; margin-bottom:8px;">
          <img src="figures/${r.name.toLowerCase()}_schematic.svg" alt="${escapeHtml(r.name)}" style="width:100%; height:auto; display:block;">
        </div>
        <div style="font-size:0.78rem; line-height:1.55;">
          <div><strong>Group:</strong> ${escapeHtml(r.group)}</div>
          <div><strong>Pins:</strong> <code>${escapeHtml(r.pins.join(', '))}</code></div>
          <div><strong>Area:</strong> ${r.area_um2.toFixed(4)} &mu;m<sup>2</sup></div>
          <div><strong>t<sub>CQ</sub>:</strong> ${r.tcq_ps.toFixed(2)} ps</div>
          <div><strong>E<sub>sw</sub>:</strong> ${r.e_sw_fj.toFixed(2)} fJ</div>
          <div><strong>P<sub>leak</sub>:</strong> ${r.p_leak_nw.toFixed(2)} nW</div>
          <div><strong>P<sub>total</sub>:</strong> <strong>${ptot.toFixed(3)} &mu;W</strong></div>
          <div><strong>EDP:</strong> ${r.edp_fj_ns.toFixed(3)} fJ&middot;ns</div>
          <div><strong>ATP:</strong> ${r.atp_um2_ps.toFixed(2)} &mu;m<sup>2</sup>&middot;ps</div>
        </div>
      </td>
    `;
  }).join('');
  body.innerHTML = `<table><tbody><tr>${cols}</tr></tbody></table>`;
}

function renderPpaTable() {
  const tbody = document.querySelector('#ppa-table tbody');
  if (!tbody || !PPA_DATA.length) return;
  const alphaPct = Number(document.getElementById('ppa-alpha')?.value ?? 10);
  const alpha = alphaPct / 100;
  const freq = Number(document.getElementById('ppa-freq')?.value ?? 500e6);
  const alphaValEl = document.getElementById('ppa-alpha-val');
  if (alphaValEl) alphaValEl.textContent = `${alphaPct}%`;

  const q = (document.getElementById('ppa-search')?.value || '').toLowerCase();
  let rows = PPA_DATA.map(r => ({
    ...r,
    p_total_uw: (alpha * r.e_sw_fj * 1e-15 * freq + r.p_leak_nw * 1e-9) * 1e6
  })).filter(r => {
    if (ppaGroup !== 'all') {
      if (ppaGroup === 'LD latch' && !r.group.startsWith('LD')) return false;
      if (ppaGroup === 'F flop' && !r.group.startsWith('F flop')) return false;
      if (ppaGroup === 'F scan' && !r.group.startsWith('F scan')) return false;
      if (ppaGroup === 'Sync clear' && r.group !== 'Sync clear') return false;
    }
    if (q && !(`${r.name} ${r.group} ${r.nt}t`.toLowerCase().includes(q))) return false;
    return true;
  });
  rows.sort((a, b) => {
    const va = a[ppaSort.key], vb = b[ppaSort.key];
    if (va < vb) return ppaSort.asc ? -1 : 1;
    if (va > vb) return ppaSort.asc ? 1 : -1;
    return 0;
  });
  tbody.innerHTML = rows.map(r => {
    const checked = compareCells.includes(r.name) ? 'checked' : '';
    return `
      <tr>
        <td style="text-align:center;"><input type="checkbox" class="ppa-cmp-cb" data-cell="${escapeHtml(r.name)}" ${checked} aria-label="Compare ${escapeHtml(r.name)}"></td>
        <td><a class="design-link" href="cell.html?name=${encodeURIComponent(r.name)}"><code>${escapeHtml(r.name)}</code></a></td>
        <td><span class="tag tag-cyan">${escapeHtml(r.group)}</span></td>
        <td class="num">${r.nt}T</td>
        <td class="num">${r.area_um2.toFixed(4)}</td>
        <td class="num">${r.tcq_ps.toFixed(2)}</td>
        <td class="num">${r.e_sw_fj.toFixed(2)}</td>
        <td class="num">${r.p_leak_nw.toFixed(2)}</td>
        <td class="num"><strong>${r.p_total_uw.toFixed(3)}</strong></td>
        <td class="num"><strong>${r.edp_fj_ns.toFixed(3)}</strong></td>
        <td class="num">${r.atp_um2_ps.toFixed(2)}</td>
      </tr>
    `;
  }).join('');
  updateCompareBadge();
  tbody.querySelectorAll('.ppa-cmp-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      const name = cb.dataset.cell;
      if (cb.checked) {
        if (compareCells.length >= 4) {
          cb.checked = false;
          return;
        }
        if (!compareCells.includes(name)) compareCells.push(name);
      } else {
        compareCells = compareCells.filter(x => x !== name);
      }
      updateCompareBadge();
    });
  });
}

document.getElementById('ppa-alpha')?.addEventListener('input', renderPpaTable);
document.getElementById('ppa-freq')?.addEventListener('change', renderPpaTable);
document.getElementById('ppa-compare-open')?.addEventListener('click', () => {
  renderCompareModal();
  const modal = document.getElementById('ff-compare-modal');
  if (modal) modal.style.display = 'flex';
});
document.getElementById('ff-compare-close')?.addEventListener('click', () => {
  const modal = document.getElementById('ff-compare-modal');
  if (modal) modal.style.display = 'none';
});
document.getElementById('ff-compare-clear')?.addEventListener('click', () => {
  compareCells = [];
  renderPpaTable();
  renderCompareModal();
});
document.getElementById('ff-compare-modal')?.addEventListener('click', e => {
  if (e.target.id === 'ff-compare-modal') e.target.style.display = 'none';
});

document.getElementById('ppa-search')?.addEventListener('input', renderPpaTable);
document.querySelectorAll('#ppa-group-filters .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    ppaGroup = btn.dataset.group;
    document.querySelectorAll('#ppa-group-filters .filter-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderPpaTable();
  });
});
document.querySelectorAll('#ppa-table th[data-sort]').forEach(th => {
  th.addEventListener('click', () => {
    const k = th.dataset.sort;
    ppaSort = { key: k, asc: ppaSort.key === k ? !ppaSort.asc : true };
    renderPpaTable();
  });
});

init();

// --- FLOATING PROGRESS BAR, TOC & BACK-TO-TOP ---
let tocPinned = false;

function buildDynamicToc() {
  const activePanel = document.querySelector('.tab-panel.active');
  const list = document.getElementById('ff-toc-list');
  if (!activePanel || !list) return;
  const headings = [...activePanel.querySelectorAll('h2, .arch-card h3')];
  headings.forEach((h, idx) => {
    if (!h.id) h.id = `sec-h-${idx}`;
  });
  list.innerHTML = headings.map(h => {
    const isSub = h.tagName === 'H3';
    return `<li><a class="ff-toc-link" style="${isSub ? 'padding-left:18px; font-weight:600; font-size:0.76rem;' : ''}" href="#${h.id}" data-target="${h.id}">${escapeHtml(h.textContent)}</a></li>`;
  }).join('');

  list.querySelectorAll('.ff-toc-link').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(a.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!tocPinned) toggleToc(false);
    });
  });
  updateScrollProgress();
}

function toggleToc(forceState) {
  const panel = document.getElementById('ff-toc-panel');
  const arrow = document.getElementById('ff-toc-arrow');
  if (!panel) return;
  const next = typeof forceState === 'boolean' ? forceState : !panel.classList.contains('open');
  panel.classList.toggle('open', next);
  if (arrow) arrow.textContent = next ? '▴' : '▾';
}

function updateScrollProgress() {
  const doc = document.documentElement;
  const scrollTop = window.scrollY || doc.scrollTop;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)));

  const bar = document.getElementById('ff-progress-bar');
  const pctEl = document.getElementById('ff-toc-active-pct');
  const btt = document.getElementById('ff-back-to-top');
  if (bar) bar.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (btt) btt.style.display = scrollTop > 260 ? 'inline-flex' : 'none';

  // Active section highlight
  const activePanel = document.querySelector('.tab-panel.active');
  if (!activePanel) return;
  const headings = [...activePanel.querySelectorAll('h2, .arch-card h3')];
  let current = headings[0];
  for (const h of headings) {
    if (h.getBoundingClientRect().top <= 140) current = h;
  }
  const lbl = document.getElementById('ff-toc-active-label');
  if (lbl && current) {
    const shortTxt = current.textContent.split(':')[0].slice(0, 22);
    lbl.textContent = shortTxt;
  }
  document.querySelectorAll('.ff-toc-link').forEach(a => {
    a.classList.toggle('active', current && a.dataset.target === current.id);
  });
}

document.getElementById('ff-toc-trigger')?.addEventListener('click', () => toggleToc());
document.getElementById('ff-toc-pin')?.addEventListener('click', e => {
  tocPinned = !tocPinned;
  e.target.classList.toggle('active', tocPinned);
  e.target.textContent = tocPinned ? 'Pinned' : 'Pin';
  if (tocPinned) toggleToc(true);
});
document.getElementById('ff-back-to-top')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 't' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    toggleToc();
  }
});
window.addEventListener('scroll', updateScrollProgress, { passive: true });

// Rebuild TOC on tab switch and after initial render
const _origSwitchTab = switchTab;
switchTab = function(tabName) {
  _origSwitchTab(tabName);
  setTimeout(buildDynamicToc, 20);
};
setTimeout(buildDynamicToc, 250);
