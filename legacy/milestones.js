// milestones.js
let msFilter = 'all';
let editingMsId = null;

document.addEventListener('DOMContentLoaded', () => {
  populateCertFilter();
  renderStats();
  renderMilestones();
});

function populateCertFilter() {
  const certs = Certs.getAll();
  const sel = document.getElementById('certFilter');
  sel.innerHTML = '<option value="all">All Certifications</option>' +
    certs.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  const mSel = document.getElementById('fCertId');
  if (mSel) mSel.innerHTML = certs.length
    ? certs.map(c => `<option value="${c.id}">${c.name}</option>`).join('')
    : '<option value="">No certifications</option>';
}

function setFilter(f, btn) {
  msFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMilestones();
}

function renderStats() {
  const all = Milestones.getAll();
  const done = all.filter(m => m.done).length;
  const td = today();
  const upcoming = all.filter(m => !m.done && m.targetDate && m.targetDate >= td && daysUntil(m.targetDate) <= 7).length;
  const overdue = all.filter(m => !m.done && m.targetDate && m.targetDate < td).length;
  document.getElementById('msStats').innerHTML = `
    <div class="stat-card purple"><div class="stat-num">${all.length}</div><div class="stat-label">Total</div></div>
    <div class="stat-card green"><div class="stat-num">${done}</div><div class="stat-label">Completed</div></div>
    <div class="stat-card amber"><div class="stat-num">${upcoming}</div><div class="stat-label">Due in 7 days</div></div>
    <div class="stat-card red"><div class="stat-num">${overdue}</div><div class="stat-label">Overdue</div></div>`;
}

function renderMilestones() {
  let milestones = Milestones.getAll();
  const certSel = document.getElementById('certFilter').value;
  const td = today();

  if (certSel !== 'all') milestones = milestones.filter(m => m.certId === certSel);
  if (msFilter === 'done') milestones = milestones.filter(m => m.done);
  else if (msFilter === 'pending') milestones = milestones.filter(m => !m.done);
  else if (msFilter === 'upcoming') milestones = milestones.filter(m => !m.done && m.targetDate && m.targetDate >= td && daysUntil(m.targetDate) <= 7);
  else if (msFilter === 'overdue') milestones = milestones.filter(m => !m.done && m.targetDate && m.targetDate < td);

  // Sort: pending by date asc, then done by completedAt desc
  milestones.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (!a.done && a.targetDate && b.targetDate) return a.targetDate.localeCompare(b.targetDate);
    return 0;
  });

  const el = document.getElementById('milestoneTimeline');
  if (!milestones.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">⚑</div><div class="empty-title">No milestones found</div><div class="empty-desc">Add milestones to track your study progress.</div></div>`;
    return;
  }

  // Group by cert for display
  if (certSel === 'all') {
    const byCert = {};
    milestones.forEach(m => {
      if (!byCert[m.certId]) byCert[m.certId] = [];
      byCert[m.certId].push(m);
    });
    el.innerHTML = Object.entries(byCert).map(([certId, items]) => {
      const cert = Certs.getById(certId);
      const color = cert?.color || COLORS[0];
      return `
      <div class="section-block">
        <div class="section-header">
          <h2 class="section-title">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color.text};margin-right:8px"></span>
            ${cert ? cert.name : 'Unknown'}
          </h2>
          <span style="font-size:12px;color:var(--text3)">${items.filter(m=>m.done).length}/${items.length} done</span>
        </div>
        <div class="milestone-list">${items.map(m => msItemHTML(m)).join('')}</div>
      </div>`;
    }).join('');
  } else {
    el.innerHTML = `<div class="milestone-list">${milestones.map(m => msItemHTML(m)).join('')}</div>`;
  }
}

function msItemHTML(m) {
  const cert = Certs.getById(m.certId);
  const color = cert?.color || COLORS[0];
  const days = daysUntil(m.targetDate);
  let urgency = '';
  if (!m.done && m.targetDate) {
    if (days < 0) urgency = `<span style="color:var(--red);font-weight:500">Overdue by ${Math.abs(days)}d</span>`;
    else if (days === 0) urgency = `<span style="color:var(--red)">Due today!</span>`;
    else if (days <= 3) urgency = `<span style="color:var(--red)">${days}d left</span>`;
    else if (days <= 7) urgency = `<span style="color:var(--amber)">${days}d left</span>`;
    else urgency = `<span style="color:var(--text3)">${days}d away</span>`;
  }
  return `
  <div class="milestone-item" id="ms-${m.id}">
    <div class="ms-dot ${m.done ? 'done' : 'pending'}"></div>
    <div class="ms-body">
      <div class="ms-title ${m.done ? 'done-text' : ''}">${m.title}</div>
      <div class="ms-meta">
        ${m.targetDate ? `<span>${formatDate(m.targetDate)}</span>` : ''}
        ${urgency}
        ${m.done ? `<span style="color:var(--green)">✓ Completed ${timeAgo(m.completedAt)}</span>` : ''}
        ${m.notes ? `<span style="color:var(--text3)">${m.notes}</span>` : ''}
      </div>
    </div>
    <div style="display:flex;gap:6px;align-items:center;flex-shrink:0">
      <input type="checkbox" class="topic-check" ${m.done ? 'checked' : ''} onchange="toggleMs('${m.id}')">
      <button class="btn-icon" title="Edit" onclick="openEditModal('${m.id}')">✎</button>
      <button class="btn-icon" title="Delete" onclick="deleteMs('${m.id}')">✕</button>
    </div>
  </div>`;
}

function toggleMs(id) {
  Milestones.toggle(id);
  renderStats();
  renderMilestones();
  showToast('Milestone updated!', 'success');
}

function openAddModal() {
  editingMsId = null;
  document.getElementById('msModalTitle').textContent = 'Add Milestone';
  document.getElementById('fTitle').value = '';
  document.getElementById('fTargetDate').value = '';
  document.getElementById('fNotes').value = '';
  populateCertFilter();
  document.getElementById('msModal').classList.add('open');
}

function openEditModal(id) {
  const m = Milestones.getById(id);
  if (!m) return;
  editingMsId = id;
  document.getElementById('msModalTitle').textContent = 'Edit Milestone';
  document.getElementById('fTitle').value = m.title;
  document.getElementById('fTargetDate').value = m.targetDate;
  document.getElementById('fNotes').value = m.notes;
  const certs = Certs.getAll();
  document.getElementById('fCertId').innerHTML = certs.map(c => `<option value="${c.id}" ${c.id===m.certId?'selected':''}>${c.name}</option>`).join('');
  document.getElementById('msModal').classList.add('open');
}

function closeModal() { document.getElementById('msModal').classList.remove('open'); }

function saveMs() {
  const title = document.getElementById('fTitle').value.trim();
  const certId = document.getElementById('fCertId').value;
  if (!title) { showToast('Title is required', 'error'); return; }
  if (!certId) { showToast('Please select a certification', 'error'); return; }
  const data = { certId, title, targetDate: document.getElementById('fTargetDate').value, notes: document.getElementById('fNotes').value };
  if (editingMsId) { Milestones.update(editingMsId, data); showToast('Milestone updated!'); }
  else { Milestones.add(data); showToast('Milestone added!'); }
  closeModal();
  renderStats();
  renderMilestones();
}

function deleteMs(id) {
  showConfirm('Delete this milestone?', () => {
    Milestones.delete(id);
    renderStats();
    renderMilestones();
    showToast('Milestone deleted', 'info');
  });
}

document.getElementById('msModal').addEventListener('click', e => { if (e.target.id === 'msModal') closeModal(); });