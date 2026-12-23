// SPICE Netlist & Transistor Sizing Inspector for Flip-Flop Lab
let SPICE_CACHE = null;

async function loadSpiceData() {
  if (SPICE_CACHE) return SPICE_CACHE;
  const res = await fetch('spice.json');
  SPICE_CACHE = await res.json();
  return SPICE_CACHE;
}

function renderSpiceInspector(container, slug, entry) {
  if (!entry) {
    container.innerHTML = '<p class="mono">No SPICE netlist available for this entry.</p>';
    return;
  }
  const devRows = (entry.devices || []).map(d => `
    <tr>
      <td class="mono">${escapeHtml(d.name)}</td>
      <td><span class="tag ${d.type === 'PMOS' ? 'tag-coral' : 'tag-cyan'}">${d.type}</span></td>
      <td class="num">${d.w_nm !== null ? d.w_nm : '—'}</td>
      <td class="num">${d.l_nm !== null ? d.l_nm : '—'}</td>
      <td class="num">${d.m}</td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; margin-bottom:12px;">
      <div>
        <span class="tag tag-yellow">N_T = ${entry.nt}</span>
        <span class="tag tag-cyan">&Sigma;W = ${entry.w_um} &mu;m</span>
        <span class="tag tag-lime">&Sigma;(W&times;L) = ${entry.wl_um2} &mu;m&sup2;</span>
      </div>
      <button class="btn-neo btn-yellow" id="copy-spice-btn">Copy SPICE Netlist</button>
    </div>
    <pre class="spice-pre" id="spice-raw-code">${escapeHtml(entry.netlist || '')}</pre>
    <h3>Parsed MOSFET Inventory (${(entry.devices || []).length} instances)</h3>
    <div class="table-wrap" style="max-height:300px; overflow-y:auto;">
      <table>
        <thead>
          <tr><th>Instance</th><th>Type</th><th class="num">W (nm)</th><th class="num">L (nm)</th><th class="num">Mult (m)</th></tr>
        </thead>
        <tbody>${devRows}</tbody>
      </table>
    </div>
  `;

  const btn = container.querySelector('#copy-spice-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(entry.netlist || '');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy SPICE Netlist'; }, 1500);
    });
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
