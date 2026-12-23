# Flip-Flop Lab — Open Sequential Circuit Benchmark & Taxonomy Platform

Interactive benchmark explorer for [SJTU-YONGFU-RESEARCH-GRP/flip-flop-lab](https://github.com/SJTU-YONGFU-RESEARCH-GRP/flip-flop-lab), comparing **167** FreePDK45 `50 nm` SPICE flip-flop implementations, **222+** analyzed research papers, and **38** commercial standard-cell sequential cells (`standard-cells-netlist`).

## Features
- **Commercial & Classic**: `38` `standard-cells-netlist` sequential cells (`LD*`, `FDP*`, `FSDP*`) + canonical baseline architectures.
- **Research & SPICE DB**: `167` FreePDK45 `50 nm` SPICE projects with live multi-objective weight sliders (`Speed`, `Power`, `Area`, `PVT/MC Robustness`).
- **Pareto Analysis**: Interactive SVG scatter/bubble chart (`t_CQ` vs. `Power` / `ΣWL Area` / `PDP`), Pareto frontier highlight, and cross-family distributions.
- **Architecture & Silicon**: 7 architectural families, historical lineage, `TGFF` commercial dominance analysis, and silicon test-chip methodologies.
- **Side-by-Side Compare & SPICE Viewer**: Compare up to 3 flip-flops or inspect verbatim `dut.sp` netlists and 5-corner PVT tables in `design.html`.
