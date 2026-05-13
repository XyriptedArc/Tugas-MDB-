/* ================================================
   WMS — app.js
   CRUD Logic + Charts + Filters + Pagination
   MongoDB Atlas Ready Architecture
   ================================================ */

const DB_KEY     = 'wms_shipments';
const CFG_KEY    = 'wms_atlas_config';

// ================================================
// ATLAS CONFIG MANAGEMENT
// ================================================

const DEFAULT_CFG = {
  enabled:    false,
  appId:      '',
  apiKey:     '',
  database:   'warehouse_db',
  collection: 'shipments',
  cluster:    'Cluster0'
};

let ATLAS_CFG = loadCfg();

function loadCfg() {
  try { return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; }
  catch { return { ...DEFAULT_CFG }; }
}

function saveCfg(cfg) {
  localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  ATLAS_CFG = cfg;
}

function isAtlasMode() {
  return ATLAS_CFG.enabled && ATLAS_CFG.appId.trim() && ATLAS_CFG.apiKey.trim();
}

function atlasUrl(action) {
  return `https://data.mongodb-api.com/app/${ATLAS_CFG.appId.trim()}/endpoint/data/v1/action/${action}`;
}

function atlasHeaders() {
  return { 'Content-Type': 'application/json', 'api-key': ATLAS_CFG.apiKey.trim() };
}

function atlasBody(extra = {}) {
  return JSON.stringify({
    dataSource: ATLAS_CFG.cluster || 'Cluster0',
    database:   ATLAS_CFG.database,
    collection: ATLAS_CFG.collection,
    ...extra
  });
}

// ---- Initial CSV Data ----
const INITIAL_DATA = [
  { id: 1,  warehouseBlock: 'D', modeOfShipment: 'Flight', costOfProduct: 177, weightGms: 1233, reachedOnTime: 1 },
  { id: 2,  warehouseBlock: 'F', modeOfShipment: 'Flight', costOfProduct: 216, weightGms: 3088, reachedOnTime: 1 },
  { id: 3,  warehouseBlock: 'A', modeOfShipment: 'Flight', costOfProduct: 183, weightGms: 3374, reachedOnTime: 1 },
  { id: 4,  warehouseBlock: 'B', modeOfShipment: 'Flight', costOfProduct: 176, weightGms: 1177, reachedOnTime: 1 },
  { id: 5,  warehouseBlock: 'C', modeOfShipment: 'Flight', costOfProduct: 184, weightGms: 2484, reachedOnTime: 1 },
  { id: 6,  warehouseBlock: 'F', modeOfShipment: 'Flight', costOfProduct: 162, weightGms: 1417, reachedOnTime: 1 },
  { id: 7,  warehouseBlock: 'D', modeOfShipment: 'Flight', costOfProduct: 250, weightGms: 2371, reachedOnTime: 1 },
  { id: 8,  warehouseBlock: 'F', modeOfShipment: 'Flight', costOfProduct: 233, weightGms: 2804, reachedOnTime: 1 },
  { id: 9,  warehouseBlock: 'A', modeOfShipment: 'Flight', costOfProduct: 150, weightGms: 1861, reachedOnTime: 1 },
  { id: 10, warehouseBlock: 'B', modeOfShipment: 'Flight', costOfProduct: 164, weightGms: 1187, reachedOnTime: 1 },
  { id: 11, warehouseBlock: 'C', modeOfShipment: 'Flight', costOfProduct: 189, weightGms: 2888, reachedOnTime: 1 },
  { id: 12, warehouseBlock: 'F', modeOfShipment: 'Flight', costOfProduct: 232, weightGms: 3253, reachedOnTime: 1 },
  { id: 13, warehouseBlock: 'D', modeOfShipment: 'Flight', costOfProduct: 198, weightGms: 3667, reachedOnTime: 1 },
  { id: 14, warehouseBlock: 'F', modeOfShipment: 'Flight', costOfProduct: 275, weightGms: 2603, reachedOnTime: 1 },
  { id: 15, warehouseBlock: 'A', modeOfShipment: 'Flight', costOfProduct: 152, weightGms: 1009, reachedOnTime: 1 },
  { id: 16, warehouseBlock: 'B', modeOfShipment: 'Flight', costOfProduct: 227, weightGms: 2107, reachedOnTime: 1 },
  { id: 17, warehouseBlock: 'C', modeOfShipment: 'Flight', costOfProduct: 143, weightGms: 1021, reachedOnTime: 1 },
  { id: 18, warehouseBlock: 'F', modeOfShipment: 'Ship',   costOfProduct: 227, weightGms: 2307, reachedOnTime: 1 },
  { id: 19, warehouseBlock: 'D', modeOfShipment: 'Ship',   costOfProduct: 239, weightGms: 2495, reachedOnTime: 1 },
  { id: 20, warehouseBlock: 'F', modeOfShipment: 'Ship',   costOfProduct: 145, weightGms: 1059, reachedOnTime: 1 },
  { id: 21, warehouseBlock: 'A', modeOfShipment: 'Ship',   costOfProduct: 161, weightGms: 1521, reachedOnTime: 1 },
  { id: 22, warehouseBlock: 'B', modeOfShipment: 'Ship',   costOfProduct: 232, weightGms: 3112, reachedOnTime: 1 },
  { id: 23, warehouseBlock: 'C', modeOfShipment: 'Ship',   costOfProduct: 156, weightGms: 1750, reachedOnTime: 1 },
  { id: 24, warehouseBlock: 'F', modeOfShipment: 'Ship',   costOfProduct: 211, weightGms: 3922, reachedOnTime: 1 },
  { id: 25, warehouseBlock: 'D', modeOfShipment: 'Ship',   costOfProduct: 251, weightGms: 3226, reachedOnTime: 1 },
  { id: 26, warehouseBlock: 'F', modeOfShipment: 'Ship',   costOfProduct: 225, weightGms: 3496, reachedOnTime: 1 },
  { id: 27, warehouseBlock: 'A', modeOfShipment: 'Ship',   costOfProduct: 172, weightGms: 1066, reachedOnTime: 1 },
  { id: 28, warehouseBlock: 'B', modeOfShipment: 'Ship',   costOfProduct: 155, weightGms: 1435, reachedOnTime: 1 },
  { id: 29, warehouseBlock: 'C', modeOfShipment: 'Ship',   costOfProduct: 232, weightGms: 1240, reachedOnTime: 1 },
  { id: 30, warehouseBlock: 'F', modeOfShipment: 'Ship',   costOfProduct: 245, weightGms: 1123, reachedOnTime: 1 },
];

// ================================================
// DATA LAYER  (swap these functions → MongoDB Atlas)
// ================================================

function dbLoad() {
  return fetch('http://localhost:5050/api/shipments').then(res => res.json()).catch(e => []);
}

function dbSave(data) {
  // Not needed, handled by backend
}

function dbNextId(data) {
  // Not needed
}

function dbCreate(record) {
  return fetch('http://localhost:5050/api/shipments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record)
  });
}

function dbUpdate(id, updates) {
  return fetch(`http://localhost:5050/api/shipments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
}

function dbDelete(id) {
  return fetch(`http://localhost:5050/api/shipments/${id}`, { method: 'DELETE' });
}

// ================================================
// APP STATE
// ================================================

const state = {
  all: [],
  filtered: [],
  page: 1,
  perPage: 10,
  search: '',
  fBlock: '',
  fMode: '',
  fStatus: '',
  fMinCost: '',
  fMaxCost: '',
  sortCol: 'id',
  sortDir: 'asc',
  editingId: null,
  deleteId: null,
  charts: {}
};

// ================================================
// INIT
// ================================================

async function init() {
  let data = await dbLoad();
  if (!data || !Array.isArray(data) || data.length === 0) {
    state.all = [];
  } else {
    state.all = data;
    applyFilters();
    renderStats();
    renderCharts();
    renderRecentTable();
  }
  
  bindEvents();
  updateClock();
  setInterval(updateClock, 1000);
  
  // Update sidebar count
  const el = document.getElementById('sbCount');
  if (el && data) el.textContent = data.length;
}

// ================================================
// CLOCK
// ================================================

function updateClock() {
  const now = new Date();
  document.getElementById('liveTime').textContent =
    now.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

// ================================================
// STATS
// ================================================

function renderStats() {
  const d = state.all;
  const total   = d.length;
  const onTime  = d.filter(x => x.reachedOnTime === 1).length;
  const avgCost = total ? Math.round(d.reduce((s, x) => s + x.costOfProduct, 0) / total) : 0;
  const avgWt   = total ? Math.round(d.reduce((s, x) => s + x.weightGms,    0) / total) : 0;
  const pct     = total ? Math.round((onTime / total) * 100) : 0;

  animateValue('sTotal',     0, total,   600);
  animateValue('sAvgCost',   0, avgCost, 600, '$');
  animateValue('sAvgWeight', 0, avgWt,   600, '', 'g');
  document.getElementById('sOnTime').textContent = pct + '%';
}

function animateValue(id, from, to, dur, prefix = '', suffix = '') {
  const el = document.getElementById(id);
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const val = Math.round(from + (to - from) * p);
    el.textContent = prefix + val.toLocaleString() + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ================================================
// CHARTS
// ================================================

function renderCharts() {
  const d = state.all;

  // Block chart
  const blocks = ['A', 'B', 'C', 'D', 'F'];
  const blockCounts = blocks.map(b => d.filter(x => x.warehouseBlock === b).length);

  if (state.charts.block) state.charts.block.destroy();
  state.charts.block = new Chart(document.getElementById('blockChart'), {
    type: 'bar',
    data: {
      labels: blocks.map(b => 'Block ' + b),
      datasets: [{
        label: 'Shipments',
        data: blockCounts,
        backgroundColor: [
          'rgba(167,139,250,.7)', 'rgba(34,211,238,.7)',
          'rgba(52,211,153,.7)',  'rgba(251,146,60,.7)',
          'rgba(248,113,113,.7)'
        ],
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(0,0,0,.05)' }, ticks: { color: '#64748b' } },
        y: { grid: { color: 'rgba(0,0,0,.05)' }, ticks: { color: '#64748b', stepSize: 1 } }
      }
    }
  });

  // Mode chart
  const modes = ['Flight', 'Ship', 'Road'];
  const modeCounts = modes.map(m => d.filter(x => x.modeOfShipment === m).length);

  if (state.charts.mode) state.charts.mode.destroy();
  state.charts.mode = new Chart(document.getElementById('modeChart'), {
    type: 'doughnut',
    data: {
      labels: modes,
      datasets: [{
        data: modeCounts,
        backgroundColor: ['rgba(34,211,238,.8)', 'rgba(167,139,250,.8)', 'rgba(251,146,60,.8)'],
        borderColor: ['#22d3ee', '#a78bfa', '#fb923c'],
        borderWidth: 2,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#64748b', padding: 16, usePointStyle: true }
        }
      }
    }
  });
  // On-time per block chart
  const onTimeData = blocks.map(b => {
    const blockData = d.filter(x => x.warehouseBlock === b);
    const onTime = blockData.filter(x => x.reachedOnTime === 1).length;
    return blockData.length ? Math.round((onTime / blockData.length) * 100) : 0;
  });

  if (state.charts.onTime) state.charts.onTime.destroy();
  state.charts.onTime = new Chart(document.getElementById('onTimeChart'), {
    type: 'bar',
    data: {
      labels: blocks.map(b => 'Block ' + b),
      datasets: [{
        label: '% On Time',
        data: onTimeData,
        backgroundColor: 'rgba(52,211,153,.8)',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(0,0,0,.05)' }, ticks: { color: '#64748b' } },
        y: { grid: { color: 'rgba(0,0,0,.05)' }, ticks: { color: '#64748b' }, max: 100 }
      }
    }
  });
}

// ================================================
// RECENT TABLE (Dashboard quick view)
// ================================================
function renderRecentTable() {
  const recent = [...state.all].slice(-5).reverse();
  const tbody = document.getElementById('recentBody');
  if (!tbody) return;
  // Update bulk delete info
  const selectedCount = document.querySelectorAll('.row-cb:checked').length;
  const bulkBtn = document.getElementById('bulkDelBtn');
  if (bulkBtn) {
    bulkBtn.style.display = selectedCount > 0 ? 'flex' : 'none';
    document.getElementById('bulkCount').textContent = selectedCount;
  }
  const selectAll = document.getElementById('selectAll');
  if (selectAll) {
    selectAll.checked = selectedCount > 0 && selectedCount === tbody.querySelectorAll('tr').length;
  }
  tbody.innerHTML = recent.map(d => `
    <tr>
      <td class="id-cell">#${d.id}</td>
      <td><span class="block-badge block-${d.warehouseBlock}">${d.warehouseBlock}</span></td>
      <td><span class="mode-badge mode-${d.modeOfShipment}"><i class="fas fa-${modeIcon(d.modeOfShipment)}"></i> ${d.modeOfShipment}</span></td>
      <td>$${d.costOfProduct.toLocaleString()}</td>
      <td>${d.weightGms.toLocaleString()} g</td>
      <td><span class="status-badge status-${d.reachedOnTime}"><i class="fas fa-${d.reachedOnTime ? 'circle-check' : 'circle-xmark'}"></i> ${d.reachedOnTime ? 'On Time' : 'Late'}</span></td>
    </tr>
  `).join('');
}

// ================================================
// PAGE NAVIGATION
// ================================================
function switchPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.sb-item[id^="nav-"]').forEach(i => i.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.remove('hidden');
  const navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');
  const labels = { dashboard: 'Dashboard', shipments: 'All Shipments' };
  const bcEl = document.getElementById('bcActive');
  if (bcEl) bcEl.textContent = labels[page] || page;
}

// ================================================
// FILTER & SORT
// ================================================

function applyFilters() {
  let result = [...state.all];

  if (state.search) {
    const q = state.search.toLowerCase();
    result = result.filter(d =>
      String(d.id).includes(q) ||
      d.warehouseBlock.toLowerCase().includes(q) ||
      d.modeOfShipment.toLowerCase().includes(q)
    );
  }
  if (state.fBlock)  result = result.filter(d => d.warehouseBlock === state.fBlock);
  if (state.fMode)   result = result.filter(d => d.modeOfShipment === state.fMode);
  if (state.fStatus !== '') result = result.filter(d => String(d.reachedOnTime) === state.fStatus);
  if (state.fMinCost) result = result.filter(d => d.costOfProduct >= state.fMinCost);
  if (state.fMaxCost) result = result.filter(d => d.costOfProduct <= state.fMaxCost);

  // Sort
  result.sort((a, b) => {
    let va = a[state.sortCol], vb = b[state.sortCol];
    if (typeof va === 'string') va = va.toLowerCase(), vb = vb.toLowerCase();
    if (va < vb) return state.sortDir === 'asc' ? -1 : 1;
    if (va > vb) return state.sortDir === 'asc' ? 1  : -1;
    return 0;
  });

  state.filtered = result;
  state.page = 1;
  renderTable();
}

// ================================================
// TABLE RENDER
// ================================================

function renderTable() {
  const { filtered, page, perPage } = state;
  const start = (page - 1) * perPage;
  const slice = filtered.slice(start, start + perPage);

  const tbody = document.getElementById('tBody');
  const empty = document.getElementById('emptyState');

  document.getElementById('recCount').textContent = filtered.length + ' records';
  document.getElementById('pageInfo').textContent =
    filtered.length
      ? `Showing ${start + 1}–${Math.min(start + perPage, filtered.length)} of ${filtered.length}`
      : 'No records';

  if (!filtered.length) {
    tbody.innerHTML = '';
    empty.classList.add('show');
    renderPagination();
    return;
  }
  empty.classList.remove('show');

  tbody.innerHTML = renderTableRows(slice);

  renderPagination();
  // Update bulk delete info
  const selectedCount = document.querySelectorAll('.row-cb:checked').length;
  const bulkBtn = document.getElementById('bulkDelBtn');
  if (bulkBtn) {
    bulkBtn.style.display = selectedCount > 0 ? 'flex' : 'none';
    document.getElementById('bulkCount').textContent = selectedCount;
  }
  const selectAll = document.getElementById('selectAll');
  if (selectAll) {
    selectAll.checked = selectedCount > 0 && selectedCount === slice.length;
  }
}

function renderTableRows(data) {
  return data.map(d => `
    <tr>
      <td><input type="checkbox" class="row-cb" value="${d.id}"></td>
      <td class="id-cell">#${d.id}</td>
      <td><span class="block-badge block-${d.warehouseBlock}">${d.warehouseBlock}</span></td>
      <td>
        <span class="mode-badge mode-${d.modeOfShipment}">
          <i class="fas fa-${modeIcon(d.modeOfShipment)}"></i> ${d.modeOfShipment}
        </span>
      </td>
      <td>$${d.costOfProduct.toLocaleString()}</td>
      <td>${d.weightGms.toLocaleString()} g</td>
      <td>
        <span class="status-badge status-${d.reachedOnTime}">
          <i class="fas fa-${d.reachedOnTime ? 'circle-check' : 'circle-xmark'}"></i>
          ${d.reachedOnTime ? 'On Time' : 'Late'}
        </span>
      </td>
      <td>
        <div class="actions">
          <button class="action-btn edit" onclick="viewDetail(${d.id})" title="View Detail"><i class="fas fa-eye"></i></button>
          <button class="action-btn edit" onclick="openForm(${d.id})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="action-btn del"  onclick="openDelete(${d.id})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

function modeIcon(m) {
  return m === 'Flight' ? 'plane' : m === 'Ship' ? 'ship' : 'truck';
}

// ================================================
// PAGINATION
// ================================================

function renderPagination() {
  const { filtered, page, perPage } = state;
  const total = Math.ceil(filtered.length / perPage);
  const ctrl  = document.getElementById('pageControls');

  if (total <= 1) { ctrl.innerHTML = ''; return; }

  let pages = '';
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - page) <= 1) {
      pages += `<button class="page-btn${i === page ? ' active' : ''}" onclick="goPage(${i})">${i}</button>`;
    } else if (Math.abs(i - page) === 2) {
      pages += `<button class="page-btn" disabled>…</button>`;
    }
  }
  ctrl.innerHTML =
    `<button class="page-btn" onclick="goPage(${page - 1})" ${page === 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i></button>` +
    pages +
    `<button class="page-btn" onclick="goPage(${page + 1})" ${page === total ? 'disabled' : ''}><i class="fas fa-chevron-right"></i></button>`;
}

function goPage(p) {
  const total = Math.ceil(state.filtered.length / state.perPage);
  state.page = Math.max(1, Math.min(p, total));
  renderTable();
}

// ================================================
// DETAIL VIEW MODAL
// ================================================

let viewingId = null;

function viewDetail(id) {
  viewingId = id;
  const item = state.all.find(d => d.id === id);
  if (!item) return;
  document.getElementById('detailTitle').textContent = `Shipment #${item.id}`;
  document.getElementById('detailBody').innerHTML = `
    <div class="detail-row">
      <span class="detail-key">Block</span>
      <span class="detail-val"><span class="block-badge block-${item.warehouseBlock}">${item.warehouseBlock}</span></span>
    </div>
    <div class="detail-row">
      <span class="detail-key">Mode of Shipment</span>
      <span class="detail-val"><span class="mode-badge mode-${item.modeOfShipment}"><i class="fas fa-${modeIcon(item.modeOfShipment)}"></i> ${item.modeOfShipment}</span></span>
    </div>
    <div class="detail-row">
      <span class="detail-key">Cost of Product</span>
      <span class="detail-val">$${item.costOfProduct.toLocaleString()}</span>
    </div>
    <div class="detail-row">
      <span class="detail-key">Weight</span>
      <span class="detail-val">${item.weightGms.toLocaleString()} gms</span>
    </div>
    <div class="detail-row full">
      <span class="detail-key">Status</span>
      <span class="detail-val"><span class="status-badge status-${item.reachedOnTime}"><i class="fas fa-${item.reachedOnTime ? 'circle-check' : 'circle-xmark'}"></i> ${item.reachedOnTime ? 'On Time' : 'Late'}</span></span>
    </div>
  `;
  document.getElementById('detailOverlay').classList.add('active');
}

function closeDetail() {
  document.getElementById('detailOverlay').classList.remove('active');
  viewingId = null;
}

// ================================================
// CRUD — CREATE & UPDATE
// ================================================

function openAdd() {
  state.editingId = null;
  document.getElementById('mTitle').textContent = 'Add Shipment';
  document.getElementById('mIco').innerHTML = '<i class="fas fa-plus"></i>';
  document.getElementById('submitLabel').textContent = 'Save Shipment';
  clearForm();
  document.getElementById('formOverlay').classList.add('active');
}

function openForm(id = null) {
  if (id) {
    const rec = state.all.find(d => d.id === id);
    if (!rec) return;
    state.editingId = id;
    document.getElementById('mTitle').textContent = 'Edit Shipment #' + id;
    document.getElementById('mIco').innerHTML = '<i class="fas fa-pen"></i>';
    document.getElementById('submitLabel').textContent = 'Update Shipment';
    document.getElementById('fBlock2').value  = rec.warehouseBlock;
    document.getElementById('fMode2').value   = rec.modeOfShipment;
    document.getElementById('fCost').value    = rec.costOfProduct;
    document.getElementById('fWeight').value  = rec.weightGms;
    document.querySelectorAll('input[name="status"]').forEach(r => {
      r.checked = r.value === String(rec.reachedOnTime);
    });
  } else {
    state.editingId = null;
    document.getElementById('mTitle').textContent = 'Add Shipment';
    document.getElementById('mIco').innerHTML = '<i class="fas fa-plus"></i>';
    document.getElementById('submitLabel').textContent = 'Save Shipment';
    clearForm();
  }
  clearErrors();
  document.getElementById('formOverlay').classList.add('active');
}

async function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const record = {
    id: state.editingId ? state.editingId : Date.now(), // Generate numerical ID if backend doesn't handle it
    warehouseBlock:  document.getElementById('fBlock2').value,
    modeOfShipment:  document.getElementById('fMode2').value,
    costOfProduct:   Number(document.getElementById('fCost').value),
    weightGms:       Number(document.getElementById('fWeight').value),
    reachedOnTime:   Number(document.querySelector('input[name="status"]:checked').value),
  };

  if (state.editingId) {
    await dbUpdate(state.editingId, record);
    showToast('Shipment updated successfully!');
  } else {
    await dbCreate(record);
    showToast('Shipment added successfully!');
  }

  closeForm();
  await refresh();
}

// ================================================
// CRUD — DELETE
// ================================================

function openDelete(id) {
  state.deleteId = id;
  document.getElementById('delTarget').textContent = `Shipment #${id}`;
  document.getElementById('delOverlay').classList.add('active');
}

async function confirmDelete() {
  if (!state.deleteId) return;
  await dbDelete(state.deleteId);
  showToast('Shipment deleted.', true);
  closeDelete();
  state.deleteId = null;
  await refresh();
}

function closeDelete() {
  document.getElementById('delOverlay').classList.remove('active');
  state.deleteId = null;
}

// ================================================
// BULK DELETE
// ================================================
document.getElementById('bulkDelBtn').addEventListener('click', () => {
  const selectedCount = document.querySelectorAll('.row-cb:checked').length;
  if (selectedCount === 0) return;
  document.getElementById('bulkDelCount').textContent = selectedCount;
  document.getElementById('bulkDelOverlay').classList.add('active');
});

document.getElementById('closeBulkDel').addEventListener('click', closeBulkDel);
document.getElementById('cancelBulkDel').addEventListener('click', closeBulkDel);

document.getElementById('confirmBulkDel').addEventListener('click', async () => {
  const checkboxes = document.querySelectorAll('.row-cb:checked');
  const ids = Array.from(checkboxes).map(cb => Number(cb.value) || cb.value);
  for (let id of ids) {
    await dbDelete(id);
  }
  await refresh();
  showToast(`${ids.length} records deleted.`, false);
  closeBulkDel();
  document.getElementById('selectAll').checked = false;
});

function closeBulkDel() {
  document.getElementById('bulkDelOverlay').classList.remove('active');
}

// ================================================
// FORM HELPERS
// ================================================

function validateForm() {
  clearErrors();
  let ok = true;
  const block  = document.getElementById('fBlock2').value;
  const mode   = document.getElementById('fMode2').value;
  const cost   = document.getElementById('fCost').value;
  const weight = document.getElementById('fWeight').value;
  const status = document.querySelector('input[name="status"]:checked');

  if (!block)      { setErr('fBlock2', 'errBlock',  'Please select a warehouse block.'); ok = false; }
  if (!mode)       { setErr('fMode2',  'errMode',   'Please select a shipment mode.'); ok = false; }
  if (!cost || cost <= 0) { setErr('fCost', 'errCost', 'Enter a valid cost (> 0).'); ok = false; }
  if (!weight || weight <= 0) { setErr('fWeight', 'errWeight', 'Enter a valid weight (> 0).'); ok = false; }
  if (!status)     { document.getElementById('errStatus').textContent = 'Please select a status.'; ok = false; }
  return ok;
}

function setErr(fieldId, errId, msg) {
  document.getElementById(fieldId).classList.add('invalid');
  document.getElementById(errId).textContent = msg;
}

function clearErrors() {
  ['fBlock2','fMode2','fCost','fWeight'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('invalid');
  });
  ['errBlock','errMode','errCost','errWeight','errStatus'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

function clearForm() {
  document.getElementById('shipForm').reset();
  clearErrors();
}

function closeForm() {
  document.getElementById('formOverlay').classList.remove('active');
  clearForm();
  state.editingId = null;
}

// ================================================
// RESET TO DEFAULT
// ================================================
function resetToDefault() {
  if (confirm('Reset semua data ke CSV awal?')) {
    dbSave(INITIAL_DATA);
    refresh();
    showToast('Data direset ke kondisi awal.');
  }
}

// ================================================
// REFRESH
// ================================================

async function refresh() {
  state.all = await dbLoad();
  applyFilters();
  renderStats();
  renderCharts();
  renderRecentTable();
}

// ================================================
// IMPORT CSV
// ================================================
document.getElementById('csvFileInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    const text = evt.target.result;
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length < 2) return showToast('Invalid CSV file', true);

    const headers = lines[0].split(',');
    let imported = 0;
    let data = dbLoad();
    let nextId = dbNextId(data);

    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(',');
      if (row.length < 5) continue;
      const block = row[1] ? row[1].trim() : 'A';
      const mode = row[2] ? row[2].trim() : 'Flight';
      const cost = parseInt(row[3]) || 0;
      const weight = parseInt(row[4]) || 0;
      const onTime = parseInt(row[5]) === 1 ? 1 : 0;

      data.push({
        id: nextId++,
        warehouseBlock: block,
        modeOfShipment: mode,
        costOfProduct: cost,
        weightGms: weight,
        reachedOnTime: onTime
      });
      imported++;
    }

    dbSave(data);
    refresh();
    showToast(`${imported} records imported!`, false);
    e.target.value = ''; 
  };
  reader.readAsText(file);
});

// ================================================
// EXPORT CSV
// ================================================

function exportCSV() {
  const headers = ['ID','Warehouse_Block','Mode_of_Shipment','Cost_of_Product','Weight_gms','Reached_on_Time'];
  const rows    = state.all.map(d =>
    [d.id, d.warehouseBlock, d.modeOfShipment, d.costOfProduct, d.weightGms, d.reachedOnTime].join(',')
  );
  const csv  = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'Warehouse_Data_Export.csv'; a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exported successfully!');
}

// ================================================
// IMPORT JSON
// ================================================
document.getElementById('jsonFileInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const importedData = JSON.parse(evt.target.result);
      if (!Array.isArray(importedData)) throw new Error("Format invalid");
      
      let data = dbLoad();
      let nextId = dbNextId(data);
      let count = 0;

      importedData.forEach(row => {
        data.push({
          id: nextId++,
          warehouseBlock: row.warehouseBlock || 'A',
          modeOfShipment: row.modeOfShipment || 'Flight',
          costOfProduct: Number(row.costOfProduct) || 0,
          weightGms: Number(row.weightGms) || 0,
          reachedOnTime: Number(row.reachedOnTime) === 1 ? 1 : 0
        });
        count++;
      });

      dbSave(data);
      refresh();
      showToast(`${count} JSON records imported!`, false);
    } catch (err) {
      showToast('Invalid JSON file format', true);
    }
    e.target.value = ''; 
  };
  reader.readAsText(file);
});

// ================================================
// EXPORT JSON
// ================================================
function exportJSON() {
  const data = state.all;
  if (!data.length) return showToast('Tidak ada data untuk diexport', true);

  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `wms_export_${new Date().getTime()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON exported successfully!');
}

// ================================================
// TOAST
// ================================================

function showToast(msg, isError = false) {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.classList.toggle('error', isError);
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ================================================
// EVENT BINDINGS
// ================================================

function bindEvents() {
  document.getElementById('addBtn').addEventListener('click', () => openForm());

  document.getElementById('shipForm').addEventListener('submit', handleFormSubmit);

  document.getElementById('closeForm').addEventListener('click', closeForm);
  document.getElementById('cancelForm').addEventListener('click', closeForm);
  document.getElementById('closeDelete').addEventListener('click', closeDelete);
  document.getElementById('cancelDelete').addEventListener('click', closeDelete);
  document.getElementById('confirmDelete').addEventListener('click', confirmDelete);

  document.getElementById('formOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeForm();
  });
  document.getElementById('delOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeDelete();
  });

  // Search
  document.getElementById('searchInput').addEventListener('input', e => {
    state.search = e.target.value.trim();
    document.getElementById('clearSearch').style.display = state.search ? 'block' : 'none';
    applyFilters();
  });
  document.getElementById('clearSearch').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    state.search = '';
    document.getElementById('clearSearch').style.display = 'none';
    applyFilters();
  });

  // Filter Event Listeners
  const fIds = ['fBlock','fMode','fStatus'];
  fIds.forEach(id => document.getElementById(id).addEventListener('change', e => {
    state[id] = e.target.value; state.page = 1; applyFilters();
  }));

  ['fMinCost', 'fMaxCost'].forEach(id => document.getElementById(id).addEventListener('input', e => {
    state[id] = e.target.value ? Number(e.target.value) : ''; state.page = 1; applyFilters();
  }));

  document.getElementById('resetFilters').addEventListener('click', () => {
    state.search = state.fBlock = state.fMode = state.fStatus = state.fMinCost = state.fMaxCost = '';
    document.getElementById('searchInput').value = '';
    fIds.forEach(id => document.getElementById(id).value = '');
    document.getElementById('fMinCost').value = '';
    document.getElementById('fMaxCost').value = '';
    document.getElementById('clearSearch').style.display = 'none';
    state.page = 1; applyFilters();
  });

  // Per page
  document.getElementById('perPage').addEventListener('change', e => {
    state.perPage = Number(e.target.value);
    state.page = 1;
    renderTable();
  });

  // Sort
  document.querySelectorAll('th.sort').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.col;
      if (state.sortCol === col) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortCol = col; state.sortDir = 'asc';
      }
      document.querySelectorAll('th.sort').forEach(t => t.classList.remove('asc','desc'));
      th.classList.add(state.sortDir);
      applyFilters();
    });
  });

  // Sidebar toggle
  const sbToggle = document.getElementById('sbToggle');
  const sidebar  = document.getElementById('sidebar');
  const main     = document.querySelector('.admin-main');
  if (sbToggle) {
    sbToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      main.classList.toggle('expanded');
    });
  }

  // Export & Reset
  document.getElementById('exportBtn') && document.getElementById('exportBtn').addEventListener('click', exportCSV);
  document.getElementById('resetDataBtn').addEventListener('click', resetToDefault);

  // Keyboard ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeForm();
      closeDelete();
      closeDetail();
      closeBulkDel();
      document.getElementById('settingsOverlay').classList.remove('active');
    }
  });

  // Table Checkbox interactions
  const tBody = document.getElementById('tBody');
  if (tBody) {
    tBody.addEventListener('change', e => {
      if (e.target.classList.contains('row-cb')) renderTable();
    });
  }

  const selectAll = document.getElementById('selectAll');
  if (selectAll) {
    selectAll.addEventListener('change', e => {
      document.querySelectorAll('.row-cb').forEach(cb => {
        cb.checked = e.target.checked;
      });
      renderTable();
    });
  }

  // Settings button
  const sBtn = document.getElementById('settingsBtn');
  if (sBtn) sBtn.addEventListener('click', openSettings);
  
  const csBtn = document.getElementById('closeSettings');
  if (csBtn) csBtn.addEventListener('click', closeSettings);
  
  const cnsBtn = document.getElementById('cancelSettings');
  if (cnsBtn) cnsBtn.addEventListener('click', closeSettings);

  const sOverlay = document.getElementById('settingsOverlay');
  if (sOverlay) {
    sOverlay.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeSettings();
    });
  }

  // Atlas mode toggle
  const aToggle = document.getElementById('atlasToggle');
  if (aToggle) aToggle.addEventListener('change', onToggleChange);

  // App ID live preview
  const cAppId = document.getElementById('cfgAppId');
  if (cAppId) cAppId.addEventListener('input', updateEndpointPreview);

  // Show/hide API key
  const tApiKey = document.getElementById('toggleApiKey');
  if (tApiKey) {
    tApiKey.addEventListener('click', () => {
      const inp = document.getElementById('cfgApiKey');
      const ico = document.querySelector('#toggleApiKey i');
      if (inp.type === 'password') { inp.type = 'text'; ico.className = 'fas fa-eye-slash'; }
      else                         { inp.type = 'password'; ico.className = 'fas fa-eye'; }
    });
  }

  // Test connection
  const tConnBtn = document.getElementById('testConnBtn');
  if (tConnBtn) tConnBtn.addEventListener('click', testConnection);

  // Save settings
  document.getElementById('saveSettings').addEventListener('click', saveSettings);

  // Detail Modal
  document.getElementById('closeDetail').addEventListener('click', closeDetail);
  document.getElementById('cancelDetail').addEventListener('click', closeDetail);
  document.getElementById('detailEditBtn').addEventListener('click', () => {
    if (viewingId) {
      closeDetail();
      openForm(viewingId);
    }
  });
  document.getElementById('detailOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeDetail();
  });
}

// ================================================
// SETTINGS PANEL
// ================================================

function openSettings() {
  // Populate fields from saved config
  document.getElementById('atlasToggle').checked = ATLAS_CFG.enabled;
  document.getElementById('cfgAppId').value      = ATLAS_CFG.appId;
  document.getElementById('cfgApiKey').value     = ATLAS_CFG.apiKey;
  document.getElementById('cfgDatabase').value   = ATLAS_CFG.database;
  document.getElementById('cfgCollection').value = ATLAS_CFG.collection;
  document.getElementById('cfgCluster').value    = ATLAS_CFG.cluster;
  document.getElementById('testResult').className = 'test-result';
  document.getElementById('testResult').textContent = '';

  onToggleChange();
  updateEndpointPreview();
  document.getElementById('settingsOverlay').classList.add('active');
}

function closeSettings() {
  document.getElementById('settingsOverlay').classList.remove('active');
}

function onToggleChange() {
  const checked = document.getElementById('atlasToggle').checked;
  const fields  = document.getElementById('atlasFields');
  const card    = document.querySelector('.mode-toggle-card');
  const icon    = document.getElementById('modeIcon');
  const label   = document.getElementById('modeLabel');
  const desc    = document.getElementById('modeDesc');

  if (checked) {
    fields.classList.add('visible');
    card.classList.add('atlas-active');
    icon.classList.add('atlas');
    icon.innerHTML = '<i class="fas fa-leaf"></i>';
    label.textContent = 'MongoDB Atlas Mode';
    desc.textContent  = 'Data tersimpan di MongoDB Atlas cluster';
  } else {
    fields.classList.remove('visible');
    card.classList.remove('atlas-active');
    icon.classList.remove('atlas');
    icon.innerHTML = '<i class="fas fa-hard-drive"></i>';
    label.textContent = 'Local Storage Mode';
    desc.textContent  = 'Data disimpan di browser (localStorage)';
  }
}

function updateEndpointPreview() {
  const appId = document.getElementById('cfgAppId').value.trim() || '<span class="ep-ph">YOUR_APP_ID</span>';
  document.getElementById('epUrl').innerHTML =
    `https://data.mongodb-api.com/app/${appId}/endpoint/data/v1/action/find`;
}

async function testConnection() {
  const appId  = document.getElementById('cfgAppId').value.trim();
  const apiKey = document.getElementById('cfgApiKey').value.trim();
  const db     = document.getElementById('cfgDatabase').value.trim();
  const coll   = document.getElementById('cfgCollection').value.trim();
  const cluster = document.getElementById('cfgCluster').value.trim() || 'Cluster0';

  const result = document.getElementById('testResult');
  const btn    = document.getElementById('testConnBtn');
  const lbl    = document.getElementById('testLabel');
  const ico    = document.getElementById('testIco');

  if (!appId || !apiKey || !db || !coll) {
    result.className = 'test-result fail';
    result.innerHTML = '<i class="fas fa-triangle-exclamation"></i> Isi semua field terlebih dahulu.';
    return;
  }

  btn.classList.add('testing');
  lbl.textContent = 'Connecting…';
  ico.className   = 'fas fa-circle-notch fa-spin';
  result.className = 'test-result';
  result.textContent = '';

  try {
    const res = await fetch(
      `https://data.mongodb-api.com/app/${appId}/endpoint/data/v1/action/find`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
        body: JSON.stringify({ dataSource: cluster, database: db, collection: coll, limit: 1 })
      }
    );
    const data = await res.json();
    if (res.ok && (data.documents !== undefined)) {
      result.className = 'test-result success';
      result.innerHTML = `<i class="fas fa-circle-check"></i> Koneksi berhasil! Ditemukan ${data.documents.length} dokumen.`;
      updateNavStatus('atlas');
    } else {
      const errMsg = data.error || data.message || 'Unknown error';
      result.className = 'test-result fail';
      result.innerHTML = `<i class="fas fa-circle-xmark"></i> Gagal: ${errMsg}`;
      updateNavStatus('error');
    }
  } catch (err) {
    result.className = 'test-result fail';
    result.innerHTML = `<i class="fas fa-circle-xmark"></i> Network error: ${err.message}`;
    updateNavStatus('error');
  } finally {
    btn.classList.remove('testing');
    lbl.textContent = 'Test Connection';
    ico.className   = 'fas fa-plug';
  }
}

function saveSettings() {
  const cfg = {
    enabled:    document.getElementById('atlasToggle').checked,
    appId:      document.getElementById('cfgAppId').value.trim(),
    apiKey:     document.getElementById('cfgApiKey').value.trim(),
    database:   document.getElementById('cfgDatabase').value.trim() || 'warehouse_db',
    collection: document.getElementById('cfgCollection').value.trim() || 'shipments',
    cluster:    document.getElementById('cfgCluster').value.trim() || 'Cluster0',
  };
  saveCfg(cfg);
  updateNavStatus(cfg.enabled && cfg.appId && cfg.apiKey ? 'atlas' : 'local');
  closeSettings();
  showToast(cfg.enabled ? 'Atlas config saved! Switch to Atlas mode aktif.' : 'Config saved. Mode: Local Storage.');
}

function updateNavStatus(mode) {
  const el  = document.getElementById('connStatus');
  const lbl = document.getElementById('connLabel');
  if (!el) return;
  el.className = 'conn-pill ' + mode;
  if (mode === 'atlas') lbl.textContent = 'MongoDB Atlas';
  else if (mode === 'error') lbl.textContent = 'Error';
  else lbl.textContent = 'Local Storage';
}

// ================================================
// START
// ================================================
document.addEventListener('DOMContentLoaded', () => {
  init();
  // Set initial nav status
  updateNavStatus(isAtlasMode() ? 'atlas' : 'local');
});
