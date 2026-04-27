// dashboard.js
document.addEventListener('DOMContentLoaded', () => {
  renderStats();
  renderActiveCerts();
  renderUpcomingMilestones();
  renderRecentTopics();
});

function renderStats() {
  const certs = Certs.getAll();
  const topics = Topics.getAll();
  const milestones = Milestones.getAll();
  const inProg = certs.filter(c => c.status === 'in_progress').length;
  const completed = certs.filter(c => c.status === 'completed').length;
  const topicsDone = topics.filter(t => t.done).length;
  const msDone = milestones.filter(m => m.done).length;

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card purple">
      <div class="stat-num">${certs.length}</div>
      <div class="stat-label">Total Certifications</div>
      <div class="stat-icon">◈</div>
    </div>
    <div class="stat-card blue">
      <div class="stat-num">${inProg}</div>
      <div class="stat-label">In Progress</div>
      <div class="stat-icon">⟳</div>
    </div>
    <div class="stat-card green">
      <div class="stat-num">${completed}</div>
      <div class="stat-label">Completed</div>
      <div class="stat-icon">✓</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-num">${topicsDone}</div>
      <div class="stat-label">Topics Done</div>
      <div class="stat-icon">◉</div>
    </div>
    <div class="stat-card teal">
      <div class="stat-num">${msDone}</div>
      <div class="stat-label">Milestones Hit</div>
      <div class="stat-icon">⚑</div>
    </div>`;
}

function renderActiveCerts() {
  const certs = Certs.getAll().filter(c => c.status === 'in_progress' || c.status === 'not_started');
  const el = document.getElementById('activeCerts');
  if (!certs.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">◈</div><div class="empty-title">No active certifications</div><div class="empty-desc"><a href="pages/certifications.html" style="color:var(--accent2)">Add your first certification →</a></div></div>`;
    return;
  }
  el.innerHTML = certs.slice(0, 6).map(c => certCardHTML(c)).join('');
}

function certCardHTML(cert) {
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
  <div class="cert-card" onclick="location.href='pages/certifications.html?id=${cert.id}'">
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
        <span>Topics progress</span>
        <span>${stats.topicDone}/${stats.topicTotal}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${stats.topicPercent}%;background:${color.text}"></div>
      </div>
    </div>
    <div class="cert-footer">
      <span class="cert-footer-text">${stats.milestoneTotal} milestones · ${stats.milestoneDone} done</span>
      <span style="font-size:12px;color:var(--accent2)">View →</span>
    </div>
  </div>`;
}

function renderUpcomingMilestones() {
  const milestones = Milestones.getUpcoming(5);
  const el = document.getElementById('upcomingMilestones');
  if (!milestones.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">⚑</div><div class="empty-title">No upcoming milestones</div><div class="empty-desc"><a href="pages/milestones.html" style="color:var(--accent2)">Add milestones →</a></div></div>`;
    return;
  }
  el.innerHTML = milestones.map(m => {
    const cert = Certs.getById(m.certId);
    const days = daysUntil(m.targetDate);
    return `
    <div class="milestone-item">
      <div class="ms-dot pending"></div>
      <div class="ms-body">
        <div class="ms-title">${m.title}</div>
        <div class="ms-meta">
          <span>${cert ? cert.name : 'Unknown'}</span>
          <span>${formatDate(m.targetDate)}</span>
          ${days !== null ? `<span style="color:var(--amber)">${days}d away</span>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderRecentTopics() {
  const topics = Topics.getAll()
    .filter(t => t.done && t.completedAt)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 8);
  const el = document.getElementById('recentTopics');
  if (!topics.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">◉</div><div class="empty-title">No completed topics yet</div><div class="empty-desc"><a href="pages/topics.html" style="color:var(--accent2)">Start tracking topics →</a></div></div>`;
    return;
  }
  el.innerHTML = topics.map(t => {
    const cert = Certs.getById(t.certId);
    return `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div class="activity-text">${t.name}</div>
      <div class="activity-cert">${cert ? cert.name : ''}</div>
      <div class="activity-time">${timeAgo(t.completedAt)}</div>
    </div>`;
  }).join('');
}