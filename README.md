# FLIP-FLOP LAB — Interactive Architecture, Lineage & PPA Explorer

[![Live Website](https://img.shields.io/badge/Website-Live%20GitHub%20Pages-22bfd7?style=flat-square)](https://sjtu-yongfu-research-grp.github.io/flip-flop-website/)
[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-ffc83e?style=flat-square)](https://creativecommons.org/licenses/by/4.0/)
[![Literature Corpus](https://img.shields.io/badge/Papers-227%20(1973--2026)-0d9488?style=flat-square)](data.json)
[![Standard Cells](https://img.shields.io/badge/Standard%20Cells-38%20(12T--40T)-8275e8?style=flat-square)](cdl.json)
[![FreePDK45 PPA](https://img.shields.io/badge/FreePDK45-ngspice%20PPA-f38469?style=flat-square)](ppa_38.json)

Interactive static web application for **[SJTU-YONGFU-RESEARCH-GRP/flip-flop-lab](https://github.com/SJTU-YONGFU-RESEARCH-GRP/flip-flop-lab)**, providing first-principles sequential fundamentals, **38** gate-level standard-cell schematics and zoomable waveforms, uniform **FreePDK45 `ngspice` PPA/FoM benchmarks**, and a **227-paper** architectural and functional lineage explorer (1973–2026).

- **Live Website:** https://sjtu-yongfu-research-grp.github.io/flip-flop-website/
- **Parent Research Repository:** https://github.com/SJTU-YONGFU-RESEARCH-GRP/flip-flop-lab
- **Upstream Standard-Cell Netlists:** https://github.com/SJTU-YONGFU-RESEARCH-GRP/standard-cells-netlist
- **License:** CC BY 4.0 (see [LICENSE](LICENSE))

---

## Table of Contents

- [Features & Sections](#features--sections)
- [FreePDK45 PPA & FoM Benchmark](#freepdk45-ppa--fom-benchmark)
- [Repository Structure](#repository-structure)
- [Data Schemas](#data-schemas)
- [Local Preview](#local-preview)
- [License](#license)

---

## Features & Sections

### 1. Fundamentals & First-Principles Guide (`index.html#fundamentals`)
- **Classical State-Storage Functions:** Truth tables and next-state equations for `SR`, `JK`, `D`, and `T` flip-flops.
- **Latch vs. Master-Slave Flip-Flop:** Top-down, mobile-friendly walkthrough comparing level-sensitive latches (`LD*`, `12T`) against edge-triggered static transmission-gate flip-flops (`TGFF`, `22T–40T`), timing apertures (`t_setup`, `t_hold`, `t_CQ`), contention-free series-TG static retention (`f_min = 0 Hz`), and modular pin composition (`12T → 22T → 28T → 34T → 40T`).
- **Why `TG` / `TGFF` Dominates Standard-Cell Libraries:** Signoff comparison across PVT/mismatch robustness, zero-`f_min` retention, STA hold closure, and modular scan/mux/async-reset composability.

### 2. 38 Standard-Cell Interactive Explorer (`cell.html`)
Every cell in `standard-cells-netlist` (`6` latches + `32` flip-flops) has a dedicated detail view (`cell.html?name=<CELL>`) containing:
- **Gate-Level Schematic (`figures/<cell>_schematic.svg`):** Compact `schemdraw` vector schematic matching the cell's exact pinout, clock/gate polarity, input muxes (`EN`, `S`, `SE`), sync-clear (`RS`), and async reset/set (`RD`, `SD`) drivers.
- **Interactive Transient Waveform (`waveform-viewer.js`):** Zoomable and pannable behavioral waveform showing setup/hold transitions, active edge/gate capture, and async overrides.
- **CDL Netlist & MOSFET Breakdown (`spice-viewer.js`, `cdl.json`):** Parsed transistor count (`N_T`), total width (`W_total`), active `W × L` area, and per-device MOSFET table.

### 3. Architecture & Historical Lineage (`index.html#taxonomy`)
- **7 Architectural Families (`227` Papers, 1973–2026):** `MS Static`, `TSPC / SPC`, `Pulse-Triggered (P-FF)`, `SAFF`, `DETFF`, `Custom LP`, and `Dynamic` — each with chronological milestones, working principles, pros/cons, and standardized `[LastNameYear]` DOI links.
- **8 Functional Extension Lineages:** Cross-architectural evolution for Data Retention/Sleep, Internal Change-Sensing, Near-/Sub-Threshold & ULV, Rad-Hard (DICE/QUATRO), TFF/Counters, Level-Shifting/Half-Swing, Non-Volatile/Emerging Devices (2nm GAA, MTJ), and Razor/Multi-Bit FFs (MBFF).
- **Historical Distribution & Literature Table:** Stacked 5-year publication bin chart (`1970–2026`) and searchable/sortable 227-paper reference table.

### 4. Interactive Site Tour & Navigation (`tour.js`)
- **Guided 6-Step Tour:** Launchable anytime via the **Tour** button in the header (`localStorage`-backed first-visit memory, keyboard `←` / `→` / `Esc` support).
- **Reading Progress & Floating TOC:** Top scroll-progress bar and floating **Contents** drawer (`T` shortcut).

---

## FreePDK45 PPA & FoM Benchmark

All **38** standard cells were characterized in **FreePDK45** (`45nm TT, 1.1V, 25°C, L=50nm, W_p/W_n=180nm/90nm, C_load=5fF`) using `ngspice` with contention-free series-TG keepers (`ppa_38.json`).

| Benchmark Plot | Description |
| :--- | :--- |
| [figures/ppa_38_pareto.svg](figures/ppa_38_pareto.svg) | Energy–Delay (`E_sw` vs. `t_CQ`/`t_DQ`) Pareto scatter with `EDP` iso-contours (`0.8`, `1.2`, `1.6 fJ·ns`) |
| [figures/ppa_38_func_overhead.svg](figures/ppa_38_func_overhead.svg) | Normalized `t_CQ`, `E_sw`, `P_leak`, and `EDP` overhead relative to canonical `FDPQ` (`22T = 1.0×`) |
| [figures/ppa_38_area_leakage.svg](figures/ppa_38_area_leakage.svg) | Dual-panel `E_sw` and `P_leak` scaling across all 38 cells ordered by transistor count (`12T → 40T`) |

![FreePDK45 Energy-Delay Pareto Trade-Off](figures/ppa_38_pareto.svg)

---

## Repository Structure

```text
flip-flop-website/
├── .nojekyll                 # Disable Jekyll processing on GitHub Pages
├── LICENSE                   # CC BY 4.0 License
├── README.md                 # Project documentation
├── index.html                # Main two-tab explorer (Fundamentals & Architecture/Lineage)
├── cell.html                 # Per-cell schematic, zoomable waveform & CDL inspector
├── styles.css                # SCORE Warm Paper & Ink neo-brutalist theme
├── app.js                    # Data loading, lineage rendering, tables & 5-year chart
├── tour.js                   # 6-step interactive spotlight site tour
├── waveform-viewer.js        # Interactive zoom/pan transient waveform canvas
├── spice-viewer.js           # CDL netlist parser & MOSFET breakdown renderer
├── data.json                 # 223 papers, 7 architectural families, 38 cell metadata entries
├── cdl.json                  # Parsed *_x1.cdl netlists for all 38 standard cells
├── ppa_38.json               # FreePDK45 ngspice PPA & FoM results for all 38 cells
└── figures/
    ├── *_schematic.svg       # 38 gate-level schemdraw schematics (12T–40T)
    ├── timing_window_diagram.svg
    ├── ppa_38_pareto.svg
    ├── ppa_38_func_overhead.svg
    └── ppa_38_area_leakage.svg
```

---

## Data Schemas

- **`data.json`**: `{ families: [...], papers: [...], commercial: [...] }` — architectural family metadata, 227 paper records (`year`, `title`, `authors`, `venue`, `family`, `doi`), and 38 cell behavioral descriptions.
- **`cdl.json`**: Keyed by cell name (`LDNQ`, `FDPQ`, `FSDPHCBQ`, ...) with `cdl_file`, `pins`, `nt`, `w_um`, `wl_um2`, `devices`, and raw `netlist`.
- **`ppa_38.json`**: Array of 38 objects with `name`, `group`, `nt`, `area_um2`, `tcq_r_ps`, `tcq_f_ps`, `tcq_ps`, `e_sw_fj`, `p_leak_nw`, `edp_fj_ns`, and `atp_um2_ps`.

---

## Local Preview

Because the frontend fetches `data.json`, `cdl.json`, and `ppa_38.json` over HTTP, serve the directory with any static HTTP server:

```bash
python3 -m http.server 8765 --directory .
```

Then open http://localhost:8765/ in your browser.

---

## License

Released under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license — see [LICENSE](LICENSE) and https://creativecommons.org/licenses/by/4.0/ for details.
