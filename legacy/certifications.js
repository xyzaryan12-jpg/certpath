// certifications.js
let currentFilter = 'all';
let currentCertId = null;
let editingCertId = null;

document.addEventListener('DOMContentLoaded', () => {
  // Check URL param for direct cert open
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (id) { openDetail(id); } else { renderGrid(); }
});

// ===== FILTER =====
function setFilter(f, btn) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderGrid();
}

// ===== GRID =====
function renderGrid() {
  let certs = Certs.getAll();
  if (currentFilter !== 'all') certs = certs.filter(c => c.status === currentFilter);
  const el = document.getElementById('certGrid');
  if (!certs.length) {
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">◈</div><div class="empty-title">No certifications found</div><div class="empty-desc">Try a different filter or add a new certification.</div></div>`;
    return;
  }
  el.innerHTML = certs.map(c => gridCardHTML(c)).join('');
}

function gridCardHTML(cert) {
  const stats = Certs.getStats(cert.id);
  const days = daysUntil(cert.examDate);
  const color = cert.color || COLORS[0];
  const initials = cert.name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase();
  let daysBadge = '';
  if (days !== null) {
    if (days > 0) daysBadge = `<span class="badge badge-amber">⏱ ${days}d left</span>`;
    else if (days === 0) daysBadge = `<span class="badge badge-red">Exam today!</span>`;
    else daysBadge = `<span class="badge badge-gray">Exam passed</span>`;
  }
  return `
  <div class="cert-card" onclick="openDetail('${cert.id}')">
    <div class="cert-card-top">
      <div class="cert-avatar" style="background:${color.bg};color:${color.text};border:1px solid ${color.border}">${initials}</div>
      <div class="cert-info">
        <div class="cert-name">${cert.name}</div>
        <div class="cert-provider">${cert.provider || 'No provider'}</div>
        <div class="cert-badges">${statusBadge(cert.status)} ${daysBadge}</div>
      </div>
    </div>
    <div class="cert-progress-wrap">
      <div class="cert-progress-label">
        <span>Topics</span><span>${stats.topicDone}/${stats.topicTotal} (${stats.topicPercent}%)</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${stats.topicPercent}%;background:${color.text}"></div></div>
    </div>
    <div class="cert-footer">
      <span class="cert-footer-text">${stats.milestoneTotal} milestones · ${stats.milestoneDone} done</span>
      <div class="cert-actions-row" onclick="event.stopPropagation()">
        <button class="btn-icon" title="Edit" onclick="openEditModal('${cert.id}')">✎</button>
        <button class="btn-icon" title="Delete" onclick="deleteCert('${cert.id}')">✕</button>
      </div>
    </div>
  </div>`;
}

// ===== DETAIL =====
function openDetail(id) {
  currentCertId = id;
  document.getElementById('listView').style.display = 'none';
  document.getElementById('detailView').style.display = 'block';
  renderDetail();
  history.replaceState(null, '', '?id=' + id);
}

function closeDetail() {
  currentCertId = null;
  document.getElementById('listView').style.display = 'block';
  document.getElementById('detailView').style.display = 'none';
  history.replaceState(null, '', 'certifications.html');
  renderGrid();
}

function renderDetail() {
  const cert = Certs.getById(currentCertId);
  if (!cert) { closeDetail(); return; }
  const color = cert.color || COLORS[0];
  const initials = cert.name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const stats = Certs.getStats(cert.id);
  const days = daysUntil(cert.examDate);

  document.getElementById('detailBreadcrumb').textContent = cert.name;

  // Sidebar
  let daysBadgeHtml = '';
  if (days !== null) {
    if (days > 0) daysBadgeHtml = `<span class="badge badge-amber">⏱ ${days} days to exam</span>`;
    else if (days === 0) daysBadgeHtml = `<span class="badge badge-red">Exam today!</span>`;
    else daysBadgeHtml = `<span class="badge badge-gray">Exam passed</span>`;
  }
  document.getElementById('detailSidebar').innerHTML = `
    <div class="detail-card">
      <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;margin-bottom:1.25rem">
        <div class="cert-avatar" style="width:60px;height:60px;font-size:18px;background:${color.bg};color:${color.text};border:1px solid ${color.border}">${initials}</div>
        <div>
          <div style="font-family:var(--font-head);font-size:18px;font-weight:700;color:var(--text)">${cert.name}</div>
          <div style="font-size:13px;color:var(--text2);margin-top:2px">${cert.provider || ''}</div>
          <div style="margin-top:8px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${statusBadge(cert.status)} ${daysBadgeHtml}</div>
        </div>
      </div>
      <div class="info-row"><span class="info-key">Exam date</span><span class="info-val">${formatDate(cert.examDate)}</span></div>
      <div class="info-row"><span class="info-key">Topics done</span><span class="info-val">${stats.topicDone} / ${stats.topicTotal}</span></div>
      <div class="info-row"><span class="info-key">Progress</span><span class="info-val">${stats.topicPercent}%</span></div>
      <div class="info-row"><span class="info-key">Milestones</span><span class="info-val">${stats.milestoneDone} / ${stats.milestoneTotal}</span></div>
      <div class="info-row"><span class="info-key">Added</span><span class="info-val">${formatDate(cert.createdAt.slice(0,10))}</span></div>
    </div>
    <div class="detail-card">
      <h3>Progress</h3>
      <div style="margin-bottom:10px">
        <div class="cert-progress-label" style="font-size:13px;color:var(--text2);display:flex;justify-content:space-between;margin-bottom:6px"><span>Topics</span><span>${stats.topicPercent}%</span></div>
        <div class="progress-bar" style="height:8px"><div class="progress-fill" style="width:${stats.topicPercent}%;background:${color.text}"></div></div>
      </div>
      ${cert.notes ? `<div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)"><div style="font-size:12px;color:var(--text3);text-transform:uppercase;letter-spacing:0.4px;margin-bottom:6px">Notes</div><div style="font-size:14px;color:var(--text2);line-height:1.6">${cert.notes}</div></div>` : ''}
    </div>`;

  // Main
  const topics = Topics.getByCert(cert.id);
  const milestones = Milestones.getByCert(cert.id);
  const topicsHTML = topics.length
    ? `<div class="topic-grid">${topics.map(t => topicItemHTML(t)).join('')}</div>`
    : `<div class="empty-state"><div class="empty-icon">◉</div><div class="empty-title">No topics yet</div><div class="empty-desc">Add topics to track what you need to study.</div></div>`;

  const msHTML = milestones.length
    ? `<div class="milestone-list">${milestones.map(m => msItemHTML(m)).join('')}</div>`
    : `<div class="empty-state"><div class="empty-icon">⚑</div><div class="empty-title">No milestones yet</div></div>`;

  document.getElementById('detailMain').innerHTML = `
    <div class="section-block">
      <div class="section-header">
        <h2 class="section-title">Topics <span style="color:var(--text3);font-size:13px;font-weight:400">(${topics.filter(t=>t.done).length}/${topics.length} done)</span></h2>
        <button class="btn btn-secondary btn-sm" onclick="openTopicModal()">+ Add Topic</button>
      </div>
      ${topicsHTML}
    </div>
    <div class="section-block">
      <div class="section-header">
        <h2 class="section-title">Milestones <span style="color:var(--text3);font-size:13px;font-weight:400">(${milestones.filter(m=>m.done).length}/${milestones.length} done)</span></h2>
        <button class="btn btn-secondary btn-sm" onclick="openMsModal()">+ Add Milestone</button>
      </div>
      ${msHTML}
    </div>`;
}

function topicItemHTML(t) {
  return `
  <div class="topic-item" id="topic-${t.id}">
    <input type="checkbox" class="topic-check" ${t.done ? 'checked' : ''} onchange="toggleTopic('${t.id}')">
    <div class="topic-body">
      <div class="topic-name ${t.done ? 'completed' : ''}">${t.name}</div>
      <div class="topic-meta">${difficultyBadge(t.difficulty)} ${t.done ? `<span style="color:var(--green);font-size:11px">Done ${timeAgo(t.completedAt)}</span>` : ''}</div>
      ${t.notes ? `<div style="font-size:12px;color:var(--text3);margin-top:4px">${t.notes}</div>` : ''}
    </div>
    <button class="btn-icon" title="Delete" onclick="deleteTopic('${t.id}')">✕</button>
  </div>`;
}

function msItemHTML(m) {
  const days = daysUntil(m.targetDate);
  return `
  <div class="milestone-item" id="ms-${m.id}">
    <div class="ms-dot ${m.done ? 'done' : 'pending'}"></div>
    <div class="ms-body">
      <div class="ms-title ${m.done ? 'done-text' : ''}">${m.title}</div>
      <div class="ms-meta">
        ${m.targetDate ? `<span>${formatDate(m.targetDate)}</span>` : ''}
        ${!m.done && days !== null && days >= 0 ? `<span style="color:var(--amber)">${days}d away</span>` : ''}
        ${m.done ? `<span style="color:var(--green)">Completed ${timeAgo(m.completedAt)}</span>` : ''}
        ${m.notes ? `<span>${m.notes}</span>` : ''}
      </div>
    </div>
    <input type="checkbox" class="topic-check" ${m.done ? 'checked' : ''} onchange="toggleMilestone('${m.id}')">
    <button class="btn-icon" title="Delete" onclick="deleteMilestoneItem('${m.id}')">✕</button>
  </div>`;
}

// ===== TOGGLE =====
function toggleTopic(id) {
  Topics.toggle(id);
  showToast('Topic updated!', 'success');
  renderDetail();
}
function toggleMilestone(id) {
  Milestones.toggle(id);
  showToast('Milestone updated!', 'success');
  renderDetail();
}

// ===== CERT MODAL =====
function openAddModal() {
  editingCertId = null;
  document.getElementById('modalTitle').textContent = 'Add Certification';
  document.getElementById('fName').value = '';
  document.getElementById('fProvider').value = '';
  document.getElementById('fStatus').value = 'not_started';
  document.getElementById('fExamDate').value = '';
  document.getElementById('fNotes').value = '';
  document.getElementById('fColor').value = '0';
  document.getElementById('certModal').classList.add('open');
}
function openEditModal(id) {
  const certId = id || currentCertId;
  const cert = Certs.getById(certId);
  if (!cert) return;
  editingCertId = certId;
  document.getElementById('modalTitle').textContent = 'Edit Certification';
  document.getElementById('fName').value = cert.name;
  document.getElementById('fProvider').value = cert.provider;
  document.getElementById('fStatus').value = cert.status;
  document.getElementById('fExamDate').value = cert.examDate;
  document.getElementById('fNotes').value = cert.notes;
  const colorIdx = COLORS.findIndex(c => c.text === cert.color?.text);
  document.getElementById('fColor').value = colorIdx >= 0 ? colorIdx : '0';
  document.getElementById('certModal').classList.add('open');
}
function closeModal() { document.getElementById('certModal').classList.remove('open'); }
function saveCert() {
  const name = document.getElementById('fName').value.trim();
  if (!name) { showToast('Certification name is required', 'error'); return; }
  const colorIdx = parseInt(document.getElementById('fColor').value);
  const data = {
    name, provider: document.getElementById('fProvider').value,
    status: document.getElementById('fStatus').value,
    examDate: document.getElementById('fExamDate').value,
    notes: document.getElementById('fNotes').value,
    color: COLORS[colorIdx] || COLORS[0],
  };
  if (editingCertId) { Certs.update(editingCertId, data); showToast('Certification updated!'); }
  else { Certs.add(data); showToast('Certification added!'); }
  closeModal();
  currentCertId ? renderDetail() : renderGrid();
}

// ===== TOPIC MODAL =====
function openTopicModal() { document.getElementById('tName').value=''; document.getElementById('tNotes').value=''; document.getElementById('tDifficulty').value='medium'; document.getElementById('topicModal').classList.add('open'); }
function closeTopicModal() { document.getElementById('topicModal').classList.remove('open'); }
function saveTopic() {
  const name = document.getElementById('tName').value.trim();
  if (!name) { showToast('Topic name is required', 'error'); return; }
  Topics.add({ certId: currentCertId, name, difficulty: document.getElementById('tDifficulty').value, notes: document.getElementById('tNotes').value });
  showToast('Topic added!');
  closeTopicModal();
  renderDetail();
}

// ===== MILESTONE MODAL =====
function openMsModal() { document.getElementById('msTitle').value=''; document.getElementById('msTargetDate').value=''; document.getElementById('msNotes').value=''; document.getElementById('msModal').classList.add('open'); }
function closeMsModal() { document.getElementById('msModal').classList.remove('open'); }
function saveMilestone() {
  const title = document.getElementById('msTitle').value.trim();
  if (!title) { showToast('Milestone title is required', 'error'); return; }
  Milestones.add({ certId: currentCertId, title, targetDate: document.getElementById('msTargetDate').value, notes: document.getElementById('msNotes').value });
  showToast('Milestone added!');
  closeMsModal();
  renderDetail();
}

// ===== DELETE =====
function deleteCert(id) {
  showConfirm('Delete this certification? All topics and milestones will be removed.', () => {
    Certs.delete(id);
    showToast('Certification deleted', 'info');
    renderGrid();
  });
}
function deleteCurrent() { deleteCert(currentCertId); closeDetail(); }
function deleteTopic(id) {
  showConfirm('Delete this topic?', () => {
    Topics.delete(id);
    showToast('Topic deleted', 'info');
    renderDetail();
  });
}
function deleteMilestoneItem(id) {
  showConfirm('Delete this milestone?', () => {
    Milestones.delete(id);
    showToast('Milestone deleted', 'info');
    renderDetail();
  });
}

// Close modals on overlay click
['certModal','topicModal','msModal'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => { if (e.target.id === id) document.getElementById(id).classList.remove('open'); });
});