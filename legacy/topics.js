// topics.js
let topicFilter = 'all';
let editingTopicId = null;

document.addEventListener('DOMContentLoaded', () => {
  populateCertFilter();
  renderStats();
  renderTopics();
});

function populateCertFilter() {
  const certs = Certs.getAll();
  const sel = document.getElementById('certFilter');
  sel.innerHTML = '<option value="all">All Certifications</option>' +
    certs.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  // also in modal
  const mSel = document.getElementById('fCertId');
  if (mSel) mSel.innerHTML = certs.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function setFilter(f, btn) {
  topicFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTopics();
}

function renderStats() {
  const all = Topics.getAll();
  const done = all.filter(t => t.done).length;
  const hard = all.filter(t => t.difficulty === 'hard' && !t.done).length;
  document.getElementById('topicStats').innerHTML = `
    <div class="stat-card purple"><div class="stat-num">${all.length}</div><div class="stat-label">Total Topics</div></div>
    <div class="stat-card green"><div class="stat-num">${done}</div><div class="stat-label">Completed</div></div>
    <div class="stat-card blue"><div class="stat-num">${all.length - done}</div><div class="stat-label">Remaining</div></div>
    <div class="stat-card red"><div class="stat-num">${hard}</div><div class="stat-label">Hard Remaining</div></div>`;
}

function renderTopics() {
  let topics = Topics.getAll();
  const certSel = document.getElementById('certFilter').value;
  const search = document.getElementById('searchInput').value.trim().toLowerCase();

  if (certSel !== 'all') topics = topics.filter(t => t.certId === certSel);
  if (topicFilter === 'done') topics = topics.filter(t => t.done);
  else if (topicFilter === 'pending') topics = topics.filter(t => !t.done);
  else if (['easy','medium','hard'].includes(topicFilter)) topics = topics.filter(t => t.difficulty === topicFilter);
  if (search) topics = topics.filter(t => t.name.toLowerCase().includes(search));

  const el = document.getElementById('topicGrid');
  if (!topics.length) {
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">◉</div><div class="empty-title">No topics found</div><div class="empty-desc">Try a different filter or add new topics.</div></div>`;
    return;
  }
  el.innerHTML = topics.map(t => topicCardHTML(t)).join('');
}

function topicCardHTML(t) {
  const cert = Certs.getById(t.certId);
  const color = cert?.color || COLORS[0];
  return `
  <div class="topic-item" id="topic-${t.id}" style="transition:opacity 0.2s">
    <input type="checkbox" class="topic-check" ${t.done ? 'checked' : ''} onchange="toggleTopic('${t.id}')">
    <div class="topic-body" style="flex:1">
      <div class="topic-name ${t.done ? 'completed' : ''}">${t.name}</div>
      <div class="topic-meta" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
        ${difficultyBadge(t.difficulty)}
        ${cert ? `<span class="badge" style="background:${color.bg};color:${color.text}">${cert.name}</span>` : ''}
      </div>
      ${t.notes ? `<div style="font-size:12px;color:var(--text3);margin-top:6px;line-height:1.5">${t.notes}</div>` : ''}
      ${t.done && t.completedAt ? `<div style="font-size:11px;color:var(--green);margin-top:4px">✓ Done ${timeAgo(t.completedAt)}</div>` : ''}
    </div>
    <div style="display:flex;flex-direction:column;gap:4px">
      <button class="btn-icon" title="Edit" onclick="openEditModal('${t.id}')">✎</button>
      <button class="btn-icon" title="Delete" onclick="deleteTopic('${t.id}')">✕</button>
    </div>
  </div>`;
}

function toggleTopic(id) {
  Topics.toggle(id);
  renderStats();
  renderTopics();
  showToast('Topic updated!', 'success');
}

function openAddModal() {
  editingTopicId = null;
  document.getElementById('topicModalTitle').textContent = 'Add Topic';
  document.getElementById('fTopicName').value = '';
  document.getElementById('fTopicNotes').value = '';
  document.getElementById('fDifficulty').value = 'medium';
  const certs = Certs.getAll();
  document.getElementById('fCertId').innerHTML = certs.length
    ? certs.map(c => `<option value="${c.id}">${c.name}</option>`).join('')
    : '<option value="">No certifications — add one first</option>';
  document.getElementById('topicModal').classList.add('open');
}

function openEditModal(id) {
  const t = Topics.getById(id);
  if (!t) return;
  editingTopicId = id;
  document.getElementById('topicModalTitle').textContent = 'Edit Topic';
  document.getElementById('fTopicName').value = t.name;
  document.getElementById('fTopicNotes').value = t.notes;
  document.getElementById('fDifficulty').value = t.difficulty;
  const certs = Certs.getAll();
  document.getElementById('fCertId').innerHTML = certs.map(c => `<option value="${c.id}" ${c.id===t.certId?'selected':''}>${c.name}</option>`).join('');
  document.getElementById('topicModal').classList.add('open');
}

function closeModal() { document.getElementById('topicModal').classList.remove('open'); }

function saveTopic() {
  const name = document.getElementById('fTopicName').value.trim();
  const certId = document.getElementById('fCertId').value;
  if (!name) { showToast('Topic name is required', 'error'); return; }
  if (!certId) { showToast('Please select a certification', 'error'); return; }
  const data = { certId, name, difficulty: document.getElementById('fDifficulty').value, notes: document.getElementById('fTopicNotes').value };
  if (editingTopicId) { Topics.update(editingTopicId, data); showToast('Topic updated!'); }
  else { Topics.add(data); showToast('Topic added!'); }
  closeModal();
  populateCertFilter();
  renderStats();
  renderTopics();
}

function deleteTopic(id) {
  showConfirm('Delete this topic?', () => {
    Topics.delete(id);
    renderStats();
    renderTopics();
    showToast('Topic deleted', 'info');
  });
}

document.getElementById('topicModal').addEventListener('click', e => { if (e.target.id === 'topicModal') closeModal(); });