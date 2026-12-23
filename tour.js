/* Interactive Site Tour for FLIP-FLOP LAB (SCORE Warm Paper & Ink) */
(function () {
  const TOUR_KEY = 'ff_lab_tour_seen_v1';

  const STEPS = [
    {
      tab: 'fundamentals',
      selector: '.tabs-bar',
      title: 'Welcome to FLIP-FLOP LAB',
      body: 'Use these two tabs to switch between <strong>Fundamentals</strong> (latch/FF theory, 38 standard cells, FreePDK45 PPA) and <strong>Architecture &amp; Lineage</strong> (223-paper taxonomy &amp; references).'
    },
    {
      tab: 'fundamentals',
      selector: '#tab-fundamentals .section-card:nth-of-type(2)',
      title: 'First-Principles & Schematics',
      body: 'Compare level-sensitive latches (<code>12T LDNQ</code>) vs. Master-Slave flip-flops (<code>22T–40T TGFF</code>), setup/hold timing windows, static retention, and modular pin composition.'
    },
    {
      tab: 'fundamentals',
      selector: '#comm-table',
      title: '38 Standard-Cell Explorer',
      body: 'Filter or search all <strong>38</strong> cells from <code>standard-cells-netlist</code>. <strong>Click any cell name</strong> to inspect its gate-level schematic, zoomable transient waveform, and CDL MOSFET netlist.'
    },
    {
      tab: 'fundamentals',
      selector: '#ppa-table',
      title: 'FreePDK45 PPA & FoM Benchmark',
      body: 'Explore real FreePDK45 <code>ngspice</code> PPA trade-offs across all 38 cells: click any column header to sort by <code>t_CQ</code>, <code>E_sw</code>, <code>P_leak</code>, <code>EDP</code>, or <code>ATP</code>.'
    },
    {
      tab: 'taxonomy',
      selector: '#arch-cards',
      title: '7 Architectural & 8 Functional Lineages',
      body: 'Chronological evolution from 1973 <code>C²MOS</code> to 2026 <code>ILSFF</code> and 2nm GAA, with standardized <code>[LastNameYear]</code> clickable DOI links across 223 papers.'
    },
    {
      tab: 'fundamentals',
      selector: '.ff-float-btns',
      title: 'Reading Progress & Quick TOC',
      body: 'Track your reading progress at the top and click <strong>Contents</strong> (or press <code>T</code>) anytime to jump to any section on the active tab.'
    }
  ];

  let idx = 0;
  let active = false;
  let spotlightEl = null;
  let cardEl = null;

  function ensureDom() {
    if (spotlightEl) return;
    spotlightEl = document.createElement('div');
    spotlightEl.className = 'ff-tour-spotlight';
    spotlightEl.style.display = 'none';

    cardEl = document.createElement('div');
    cardEl.className = 'ff-tour-card';
    cardEl.style.display = 'none';
    cardEl.setAttribute('role', 'dialog');
    cardEl.setAttribute('aria-modal', 'true');

    document.body.appendChild(spotlightEl);
    document.body.appendChild(cardEl);

    window.addEventListener('resize', () => { if (active) positionStep(); });
    window.addEventListener('scroll', () => { if (active) positionSpotlightOnly(); }, { passive: true });
    document.addEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (!active) return;
    if (e.key === 'Escape') closeTour();
    else if (e.key === 'ArrowRight' || e.key === 'Enter') nextStep();
    else if (e.key === 'ArrowLeft') prevStep();
  }

  function switchTabIfNeeded(tabName) {
    const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
    if (btn && !btn.classList.contains('active')) {
      btn.click();
    }
  }

  function getTarget(step) {
    return document.querySelector(step.selector);
  }

  function positionSpotlightOnly() {
    const target = getTarget(STEPS[idx]);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const pad = 6;
    const top = Math.max(4, rect.top - pad);
    const left = Math.max(4, rect.left - pad);
    const width = Math.min(window.innerWidth - 8, rect.width + pad * 2);
    const height = Math.min(window.innerHeight - 8, rect.height + pad * 2);
    spotlightEl.style.top = `${top}px`;
    spotlightEl.style.left = `${left}px`;
    spotlightEl.style.width = `${Math.max(40, width)}px`;
    spotlightEl.style.height = `${Math.max(32, height)}px`;
  }

  function positionStep() {
    const step = STEPS[idx];
    switchTabIfNeeded(step.tab);
    const target = getTarget(step);
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });

    setTimeout(() => {
      if (!active) return;
      positionSpotlightOnly();
      const rect = target.getBoundingClientRect();
      const cw = Math.min(360, window.innerWidth - 24);
      cardEl.style.width = `${cw}px`;

      if (window.innerWidth < 640) {
        cardEl.style.left = '12px';
        cardEl.style.right = '12px';
        cardEl.style.width = 'auto';
        if (rect.top > window.innerHeight * 0.48) {
          cardEl.style.top = '16px';
          cardEl.style.bottom = 'auto';
        } else {
          cardEl.style.top = 'auto';
          cardEl.style.bottom = '16px';
        }
      } else {
        cardEl.style.right = 'auto';
        cardEl.style.bottom = 'auto';
        let left = Math.min(window.innerWidth - cw - 16, Math.max(16, rect.left));
        let top = rect.bottom + 14;
        if (top + 220 > window.innerHeight) {
          top = Math.max(16, rect.top - 210);
        }
        cardEl.style.left = `${left}px`;
        cardEl.style.top = `${top}px`;
      }
    }, 260);
  }

  function renderCard() {
    const step = STEPS[idx];
    const isFirst = idx === 0;
    const isLast = idx === STEPS.length - 1;
    cardEl.innerHTML = `
      <div class="ff-tour-head">
        <span class="tag tag-yellow">Step ${idx + 1} / ${STEPS.length}</span>
        <button class="ff-tour-close" aria-label="Close tour" title="Close (Esc)">&times;</button>
      </div>
      <h3 class="ff-tour-title">${step.title}</h3>
      <p class="ff-tour-body">${step.body}</p>
      <div class="ff-tour-actions">
        <button class="btn-neo" id="ff-tour-skip" style="padding:5px 10px; font-size:0.78rem;">Skip</button>
        <div style="display:flex; gap:8px;">
          ${isFirst ? '' : '<button class="btn-neo" id="ff-tour-prev" style="padding:5px 12px; font-size:0.78rem;">&larr; Back</button>'}
          <button class="btn-neo btn-cyan" id="ff-tour-next" style="padding:5px 14px; font-size:0.78rem;">${isLast ? 'Finish &#10003;' : 'Next &rarr;'}</button>
        </div>
      </div>
    `;
    cardEl.querySelector('.ff-tour-close').addEventListener('click', closeTour);
    cardEl.querySelector('#ff-tour-skip').addEventListener('click', closeTour);
    cardEl.querySelector('#ff-tour-prev')?.addEventListener('click', prevStep);
    cardEl.querySelector('#ff-tour-next').addEventListener('click', nextStep);
  }

  function startTour(startIndex = 0) {
    ensureDom();
    idx = startIndex;
    active = true;
    spotlightEl.style.display = 'block';
    cardEl.style.display = 'block';
    renderCard();
    positionStep();
  }

  function nextStep() {
    if (idx < STEPS.length - 1) {
      idx++;
      renderCard();
      positionStep();
    } else {
      closeTour();
    }
  }

  function prevStep() {
    if (idx > 0) {
      idx--;
      renderCard();
      positionStep();
    }
  }

  function closeTour() {
    active = false;
    try { localStorage.setItem(TOUR_KEY, '1'); } catch (_) {}
    if (spotlightEl) spotlightEl.style.display = 'none';
    if (cardEl) cardEl.style.display = 'none';
  }

  document.getElementById('ff-tour-btn')?.addEventListener('click', () => startTour(0));

  // Auto-launch once on very first visit (can be skipped anytime)
  try {
    if (!localStorage.getItem(TOUR_KEY)) {
      setTimeout(() => {
        if (!active && !window.location.hash) startTour(0);
      }, 900);
    }
  } catch (_) {}
})();
