// Interactive Zoomable Transient Waveform Simulator & Viewer for Commercial Sequential Cells

function simulateCellTransient(cell, pins) {
  const T_END = 20.0; // ns
  const T_RISE = 0.08; // 80 ps edge
  const T_CQ = 0.14;   // 140 ps prop delay
  const pinSet = new Set(pins.map(p => p.toUpperCase()));
  const isLatch = cell.group.toLowerCase().includes('latch');
  const isNeg = cell.name.startsWith('FDN') || cell.name.startsWith('FSDN') || cell.name.startsWith('LDN');
  const hasEN = pinSet.has('EN');
  const hasMux = pinSet.has('S') && pinSet.has('D0') && pinSet.has('D1');
  const hasScan = pinSet.has('SE') && pinSet.has('SI');
  const hasRD = pinSet.has('RD');
  const hasSD = pinSet.has('SD');
  const hasRS = pinSet.has('RS');
  const hasQ = pinSet.has('Q');
  const hasQN = pinSet.has('QN');

  // Helper: piecewise-linear signal from sorted [{t, v}] transitions (v in 0..1)
  function evalPwl(segs, t) {
    if (!segs.length) return 0;
    if (t <= segs[0].t) return segs[0].v;
    for (let i = 1; i < segs.length; i++) {
      const a = segs[i - 1], b = segs[i];
      if (t <= b.t) {
        if (a.v === b.v) return a.v;
        const dt = b.t - a.t;
        return dt > 0 ? a.v + ((t - a.t) / dt) * (b.v - a.v) : b.v;
      }
    }
    return segs[segs.length - 1].v;
  }

  function makeClock(period, offset) {
    const segs = [{ t: 0, v: 0 }];
    for (let t = offset; t < T_END; t += period / 2) {
      const nextV = segs[segs.length - 1].v === 0 ? 1 : 0;
      segs.push({ t: Math.max(0, t - T_RISE / 2), v: segs[segs.length - 1].v });
      segs.push({ t: Math.min(T_END, t + T_RISE / 2), v: nextV });
    }
    segs.push({ t: T_END, v: segs[segs.length - 1].v });
    return segs;
  }

  function makePulse(events, initV = 0) {
    const segs = [{ t: 0, v: initV }];
    let cur = initV;
    events.sort((a, b) => a[0] - b[0]).forEach(([t, v]) => {
      if (v === cur) return;
      segs.push({ t: Math.max(0, t - T_RISE / 2), v: cur });
      segs.push({ t: Math.min(T_END, t + T_RISE / 2), v: v });
      cur = v;
    });
    segs.push({ t: T_END, v: cur });
    return segs;
  }

  const clkPin = isLatch ? 'G' : 'CK';
  const clkSegs = makeClock(4.0, 2.0); // 4 ns period (250 MHz): edges at 2, 4, 6, 8, 10, 12, 14, 16, 18

  const inputs = [{ name: clkPin, color: '#0033cc', segs: clkSegs }];

  const dEvents = [[1.0, 1], [5.0, 0], [8.8, 1], [11.2, 0], [13.0, 1], [17.0, 0]];
  let d0Segs = null, d1Segs = null, dSegs = null;
  if (hasMux) {
    d0Segs = makePulse([[1.0, 1], [7.0, 0], [13.0, 1]], 0);
    d1Segs = makePulse([[3.0, 1], [9.0, 0], [15.0, 1]], 0);
    const sSegs = makePulse([[4.5, 1], [12.5, 0]], 0);
    inputs.push({ name: 'S', color: '#7f3fbf', segs: sSegs });
    inputs.push({ name: 'D0', color: '#0d9488', segs: d0Segs });
    inputs.push({ name: 'D1', color: '#0d9488', segs: d1Segs });
  } else {
    dSegs = makePulse(dEvents, 0);
    inputs.push({ name: 'D', color: '#0d9488', segs: dSegs });
  }

  let enSegs = null, seSegs = null, siSegs = null, rdSegs = null, sdSegs = null, rsSegs = null;
  if (hasEN) {
    enSegs = makePulse([[1.0, 1], [9.2, 0], [13.2, 1]], 0);
    inputs.push({ name: 'EN', color: '#e67300', segs: enSegs });
  }
  if (hasScan) {
    seSegs = makePulse([[12.8, 1], [17.2, 0]], 0);
    siSegs = makePulse([[12.0, 1], [15.0, 0]], 0);
    inputs.push({ name: 'SE', color: '#8275e8', segs: seSegs });
    inputs.push({ name: 'SI', color: '#8275e8', segs: siSegs });
  }
  if (hasRS) {
    rsSegs = makePulse([[8.5, 0], [11.5, 1]], 1);
    inputs.push({ name: 'RS', color: '#cc0000', segs: rsSegs });
  }
  if (hasRD) {
    rdSegs = makePulse([[6.8, 0], [7.6, 1]], 1);
    inputs.push({ name: 'RD', color: '#cc0000', segs: rdSegs });
  }
  if (hasSD) {
    sdSegs = makePulse([[14.6, 0], [15.4, 1]], 1);
    inputs.push({ name: 'SD', color: '#b45309', segs: sdSegs });
  }

  // Step-by-step behavioral transient simulation at dt = 0.02 ns
  const dt = 0.02;
  const nSteps = Math.round(T_END / dt) + 1;
  const qArr = new Array(nSteps).fill(0);
  let qState = 0;
  let prevClk = 0;

  function getSig(segs, t) { return evalPwl(segs, t) >= 0.5 ? 1 : 0; }

  for (let i = 0; i < nSteps; i++) {
    const t = i * dt;
    const tSample = Math.max(0, t - T_CQ);
    const clk = getSig(clkSegs, tSample);
    const rd = rdSegs ? getSig(rdSegs, tSample) : 1;
    const sd = sdSegs ? getSig(sdSegs, tSample) : 1;
    const rs = rsSegs ? getSig(rsSegs, tSample) : 1;
    const en = enSegs ? getSig(enSegs, tSample) : 1;
    const se = seSegs ? getSig(seSegs, tSample) : 0;
    const si = siSegs ? getSig(siSegs, tSample) : 0;

    let dVal = 0;
    if (hasMux) {
      const sVal = getSig(inputs.find(x => x.name === 'S').segs, tSample);
      dVal = sVal ? getSig(d1Segs, tSample) : getSig(d0Segs, tSample);
    } else {
      dVal = getSig(dSegs, tSample);
    }
    const din = se ? si : dVal;
    const dEff = hasRS ? (din & rs) : din;

    if (!rd) {
      qState = 0;
    } else if (!sd) {
      qState = 1;
    } else if (isLatch) {
      const transparent = isNeg ? (clk === 0) : (clk === 1);
      if (transparent) qState = dEff;
    } else {
      const edge = isNeg ? (prevClk === 1 && clk === 0) : (prevClk === 0 && clk === 1);
      if (edge && en) qState = dEff;
    }
    prevClk = clk;
    qArr[i] = qState;
  }

  // Convert qArr to smoothed PWL segments
  function arrToSegs(arr, invert = false) {
    const segs = [{ t: 0, v: invert ? 1 - arr[0] : arr[0] }];
    let cur = arr[0];
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] !== cur) {
        const t = i * dt;
        const v0 = invert ? 1 - cur : cur;
        const v1 = invert ? 1 - arr[i] : arr[i];
        segs.push({ t: Math.max(0, t - T_RISE / 2), v: v0 });
        segs.push({ t: Math.min(T_END, t + T_RISE / 2), v: v1 });
        cur = arr[i];
      }
    }
    segs.push({ t: T_END, v: invert ? 1 - cur : cur });
    return segs;
  }

  const outputs = [];
  if (hasQ) outputs.push({ name: 'Q', color: '#151b20', segs: arrToSegs(qArr, false) });
  if (hasQN) outputs.push({ name: 'QN', color: '#64748b', segs: arrToSegs(qArr, true) });
  if (!hasQ && !hasQN) outputs.push({ name: 'Q', color: '#151b20', segs: arrToSegs(qArr, false) });

  return { T_END, signals: [...inputs, ...outputs], evalPwl, isLatch, isNeg, clkPin };
}

function renderInteractiveWaveform(container, cell, pins) {
  const sim = simulateCellTransient(cell, pins);
  let tMin = 0, tMax = sim.T_END;
  let dragging = false, dragStartX = 0, dragStartMin = 0, dragStartMax = 0;

  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; margin-bottom:10px;">
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button class="btn-neo btn-yellow" id="wf-zoom-in">+ Zoom In</button>
        <button class="btn-neo btn-yellow" id="wf-zoom-out">&minus; Zoom Out</button>
        <button class="btn-neo" id="wf-reset">Reset View</button>
        <span class="mono" id="wf-range-lbl" style="font-size:0.8rem; font-weight:700;">0.00 – 20.00 ns</span>
      </div>
      <span class="mono" id="wf-cursor-lbl" style="font-size:0.78rem; color:#334155;">Hover or drag to pan · Scroll to zoom</span>
    </div>
    <div id="wf-svg-wrap" class="chart-box" style="user-select:none; cursor:grab;"></div>
  `;

  const wrap = container.querySelector('#wf-svg-wrap');
  const rangeLbl = container.querySelector('#wf-range-lbl');
  const cursorLbl = container.querySelector('#wf-cursor-lbl');

  function draw() {
    const W = 920, rowH = 54, padL = 70, padR = 24, padT = 24, padB = 34;
    const nSig = sim.signals.length;
    const H = padT + nSig * rowH + padB;
    const span = tMax - tMin;
    const sx = t => padL + ((t - tMin) / span) * (W - padL - padR);

    rangeLbl.textContent = `${tMin.toFixed(2)} – ${tMax.toFixed(2)} ns (${(sim.T_END / span).toFixed(1)}×)`;

    // Time grid
    const nTicks = 8;
    let grid = '';
    for (let i = 0; i <= nTicks; i++) {
      const t = tMin + (i / nTicks) * span;
      const x = sx(t);
      grid += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${H - padB}" stroke="#e2e8f0" stroke-dasharray="3,3"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono">${t.toFixed(2)} ns</text>`;
    }

    // Signals
    let tracks = '';
    sim.signals.forEach((sig, idx) => {
      const yTop = padT + idx * rowH + 8;
      const yBot = padT + (idx + 1) * rowH - 10;
      const sy = v => yBot - v * (yBot - yTop);

      // Build clipped polyline across visible window
      const pts = [];
      const steps = 320;
      for (let i = 0; i <= steps; i++) {
        const t = tMin + (i / steps) * span;
        pts.push(`${sx(t).toFixed(1)},${sy(sim.evalPwl(sig.segs, t)).toFixed(1)}`);
      }
      const isOut = sig.name === 'Q' || sig.name === 'QN';
      tracks += `
        <rect x="${padL}" y="${padT + idx * rowH}" width="${W - padL - padR}" height="${rowH}" fill="${isOut ? '#fefce8' : '#ffffff'}" fill-opacity="0.6" stroke="#cbd5e1" stroke-width="0.6"/>
        <text x="${padL - 10}" y="${(yTop + yBot) / 2 + 4}" text-anchor="end" font-size="12" font-weight="800" font-family="JetBrains Mono" fill="${sig.color}">${sig.name}</text>
        <polyline points="${pts.join(' ')}" fill="none" stroke="${sig.color}" stroke-width="2.6" stroke-linejoin="round"/>
      `;
    });

    wrap.innerHTML = `
      <svg id="wf-svg" viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
        ${grid}
        ${tracks}
        <rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${nSig * rowH}" fill="none" stroke="#151b20" stroke-width="2"/>
        <line id="wf-crosshair" x1="0" y1="${padT}" x2="0" y2="${H - padB}" stroke="#cc0000" stroke-width="1.5" stroke-dasharray="4,3" visibility="hidden"/>
      </svg>
    `;

    const svg = wrap.querySelector('#wf-svg');
    const cross = wrap.querySelector('#wf-crosshair');

    svg.addEventListener('mousemove', e => {
      const rect = svg.getBoundingClientRect();
      const xSvg = ((e.clientX - rect.left) / rect.width) * W;
      if (dragging) {
        const dxFrac = (e.clientX - dragStartX) / rect.width;
        const dtShift = dxFrac * (dragStartMax - dragStartMin) * (W / (W - padL - padR));
        let nMin = dragStartMin - dtShift;
        let nMax = dragStartMax - dtShift;
        if (nMin < 0) { nMax -= nMin; nMin = 0; }
        if (nMax > sim.T_END) { nMin -= (nMax - sim.T_END); nMax = sim.T_END; }
        tMin = Math.max(0, nMin);
        tMax = Math.min(sim.T_END, nMax);
        draw();
        return;
      }
      if (xSvg >= padL && xSvg <= W - padR) {
        const t = tMin + ((xSvg - padL) / (W - padL - padR)) * span;
        cross.setAttribute('x1', xSvg.toFixed(1));
        cross.setAttribute('x2', xSvg.toFixed(1));
        cross.setAttribute('visibility', 'visible');
        const vals = sim.signals.map(s => `${s.name}=${sim.evalPwl(s.segs, t) >= 0.5 ? '1' : '0'}`).join(' · ');
        cursorLbl.textContent = `t = ${t.toFixed(2)} ns | ${vals}`;
      } else {
        cross.setAttribute('visibility', 'hidden');
      }
    });

    svg.addEventListener('mouseleave', () => {
      cross.setAttribute('visibility', 'hidden');
      dragging = false;
      wrap.style.cursor = 'grab';
    });

    svg.addEventListener('mousedown', e => {
      dragging = true;
      dragStartX = e.clientX;
      dragStartMin = tMin;
      dragStartMax = tMax;
      wrap.style.cursor = 'grabbing';
    });
  }

  window.addEventListener('mouseup', () => {
    if (dragging) { dragging = false; wrap.style.cursor = 'grab'; }
  });

  function zoomBy(factor, centerFrac = 0.5) {
    const span = tMax - tMin;
    const newSpan = Math.max(0.8, Math.min(sim.T_END, span * factor));
    const tCenter = tMin + centerFrac * span;
    let nMin = tCenter - centerFrac * newSpan;
    let nMax = nMin + newSpan;
    if (nMin < 0) { nMax -= nMin; nMin = 0; }
    if (nMax > sim.T_END) { nMin -= (nMax - sim.T_END); nMax = sim.T_END; }
    tMin = Math.max(0, nMin);
    tMax = Math.min(sim.T_END, nMax);
    draw();
  }

  wrap.addEventListener('wheel', e => {
    e.preventDefault();
    const rect = wrap.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    zoomBy(e.deltaY < 0 ? 0.75 : 1.33, frac);
  }, { passive: false });

  container.querySelector('#wf-zoom-in').addEventListener('click', () => zoomBy(0.65));
  container.querySelector('#wf-zoom-out').addEventListener('click', () => zoomBy(1.5));
  container.querySelector('#wf-reset').addEventListener('click', () => { tMin = 0; tMax = sim.T_END; draw(); });

  draw();
}
