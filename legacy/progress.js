// progress.js
document.addEventListener('DOMContentLoaded', () => {
  renderStats();
  renderCertBars();
  renderCharts();
  renderTimeline();
});

function renderStats() {
  const certs = Certs.getAll();
  const topics = Topics.getAll();
  const ms = Milestones.getAll();
  const topicDone = topics.filter(t => t.done).length;
  const msDone = ms.filter(m => m.done).length;
  const overall = topics.length ? Math.round((topicDone / topics.length) * 100) : 0;
  document.getElementById('progressStats').innerHTML = `
    <div class="stat-card purple">
      <div class="stat-num">${certs.length}</div>
      <div class="stat-label">Certifications</div>
    </div>
    <div class="stat-card green">
      <div class="stat-num">${overall}%</div>
      <div class="stat-label">Overall Progress</div>
    </div>
    <div class="stat-card blue">
      <div class="stat-num">${topicDone}/${topics.length}</div>
      <div class="stat-label">Topics Done</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-num">${msDone}/${ms.length}</div>
      <div class="stat-label">Milestones Hit</div>
    </div>
    <div class="stat-card teal">
      <div class="stat-num">${certs.filter(c=>c.status==='completed').length}</div>
      <div class="stat-label">Certs Earned</div>
    </div>`;
}

function renderCertBars() {
  const certs = Certs.getAll();
  const el = document.getElementById('certProgressBars');
  if (!certs.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">◈</div><div class="empty-title">No certifications yet</div></div>`;
    return;
  }
  el.innerHTML = `<div class="big-progress">${certs.map(c => {
    const stats = Certs.getStats(c.id);
    const color = c.color || COLORS[0];
    const days = daysUntil(c.examDate);
    let dayStr = c.examDate ? (days > 0 ? `${days}d to exam` : days === 0 ? 'Exam today' : 'Past') : '';
    return `
    <div class="big-prog-item">
      <div class="big-prog-label">
        <span style="display:flex;align-items:center;gap:8px">
          <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${color.text}"></span>
          <strong style="color:var(--text);font-weight:500">${c.name}</strong>
          ${statusBadge(c.status)}
          ${dayStr ? `<span style="font-size:11px;color:var(--text3)">${dayStr}</span>` : ''}
        </span>
        <span style="font-weight:500;color:var(--text)">${stats.topicPercent}%</span>
      </div>
      <div class="big-progress-bar">
        <div class="big-progress-fill" style="width:${stats.topicPercent}%;background:${color.text}"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text3);margin-top:4px">
        <span>${stats.topicDone}/${stats.topicTotal} topics · ${stats.milestoneDone}/${stats.milestoneTotal} milestones</span>
        <a href="certifications.html?id=${c.id}" style="color:var(--accent2)">View →</a>
      </div>
    </div>`;
  }).join('<div style="height:1px;background:var(--border);margin:12px 0"></div>')}`;
}

let diffChart, statusChart;
function renderCharts() {
  const topics = Topics.getAll();
  const certs = Certs.getAll();

  // Difficulty chart
  const easy = topics.filter(t => t.difficulty === 'easy');
  const medium = topics.filter(t => t.difficulty === 'medium');
  const hard = topics.filter(t => t.difficulty === 'hard');
  const chartDefaults = {
    plugins: { legend: { labels: { color: '#9898a8', font: { family: 'DM Sans', size: 12 } } } },
    scales: {
      x: { ticks: { color: '#9898a8' }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: { ticks: { color: '#9898a8' }, grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true }
    }
  };

  if (diffChart) diffChart.destroy();
  diffChart = new Chart(document.getElementById('diffChart'), {
    type: 'bar',
    data: {
      labels: ['Easy', 'Medium', 'Hard'],
      datasets: [
        { label: 'Done', data: [easy.filter(t=>t.done).length, medium.filter(t=>t.done).length, hard.filter(t=>t.done).length], backgroundColor: 'rgba(34,201,122,0.7)', borderRadius: 4 },
        { label: 'Remaining', data: [easy.filter(t=>!t.done).length, medium.filter(t=>!t.done).length, hard.filter(t=>!t.done).length], backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4 },
      ]
    },
    options: { ...chartDefaults, responsive: true }
  });

  // Status donut
  const statuses = { not_started: 0, in_progress: 0, completed: 0, on_hold: 0 };
  certs.forEach(c => { if (statuses[c.status] !== undefined) statuses[c.status]++; });
  if (statusChart) statusChart.destroy();
  statusChart = new Chart(document.getElementById('statusChart'), {
    type: 'doughnut',
    data: {
      labels: ['Not started', 'In progress', 'Completed', 'On hold'],
      datasets: [{
        data: Object.values(statuses),
        backgroundColor: ['rgba(255,255,255,0.1)', 'rgba(77,166,255,0.7)', 'rgba(34,201,122,0.7)', 'rgba(240,168,50,0.7)'],
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#9898a8', font: { family: 'DM Sans', size: 12 }, padding: 12 } }
      }
    }
  });
}

function renderTimeline() {
  const milestones = Milestones.getAll().sort((a, b) => {
    const da = a.targetDate || a.createdAt.slice(0,10);
    const db = b.targetDate || b.createdAt.slice(0,10);
    return da.localeCompare(db);
  });
  const el = document.getElementById('msTimeline');
  if (!milestones.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">⚑</div><div class="empty-title">No milestones yet</div></div>`;
    return;
  }
  el.innerHTML = `
  <div style="position:relative;padding-left:24px">
    <div style="position:absolute;left:6px;top:0;bottom:0;width:1px;background:var(--border)"></div>
    ${milestones.map(m => {
      const cert = Certs.getById(m.certId);
      const color = cert?.color || COLORS[0];
      const days = daysUntil(m.targetDate);
      return `
      <div style="position:relative;margin-bottom:16px">
        <div style="position:absolute;left:-20px;top:4px;width:12px;height:12px;border-radius:50%;background:${m.done ? color.text : 'var(--bg4)'};border:2px solid ${m.done ? color.text : 'var(--border2)'}"></div>
        <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--r);padding:10px 14px;transition:border-color 0.2s" onmouseover="this.style.borderColor='var(--border2)'" onmouseout="this.style.borderColor='var(--border)'">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="font-size:14px;font-weight:500;color:${m.done ? 'var(--text2)' : 'var(--text)'};${m.done ? 'text-decoration:line-through' : ''}">${m.title}</span>
            ${cert ? `<span class="badge" style="background:${color.bg};color:${color.text};font-size:10px">${cert.name}</span>` : ''}
            ${m.done ? `<span class="badge badge-green">✓ Done</span>` : days !== null && days < 0 ? `<span class="badge badge-red">Overdue</span>` : ''}
          </div>
          <div style="font-size:12px;color:var(--text3);margin-top:4px">
            ${m.targetDate ? formatDate(m.targetDate) : ''}
            ${m.done && m.completedAt ? ` · Completed ${timeAgo(m.completedAt)}` : ''}
          </div>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

// ===== EXPORT / IMPORT =====
function exportData() {
  const data = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    certifications: Certs.getAll(),
    topics: Topics.getAll(),
    milestones: Milestones.getAll(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `certpath-backup-${today()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Data exported successfully!', 'success');
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.certifications || !data.topics || !data.milestones) throw new Error('Invalid format');
      showConfirm('This will replace ALL existing data. Continue?', () => {
        localStorage.setItem('certpath_certs', JSON.stringify(data.certifications));
        localStorage.setItem('certpath_topics', JSON.stringify(data.topics));
        localStorage.setItem('certpath_milestones', JSON.stringify(data.milestones));
        showToast('Data imported successfully!', 'success');
        setTimeout(() => location.reload(), 800);
      });
    } catch {
      showToast('Invalid file format', 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearAllData() {
  showConfirm('This will permanently delete ALL your data. This cannot be undone!', () => {
    localStorage.removeItem('certpath_certs');
    localStorage.removeItem('certpath_topics');
    localStorage.removeItem('certpath_milestones');
    showToast('All data cleared', 'info');
    setTimeout(() => location.reload(), 800);
  });
}