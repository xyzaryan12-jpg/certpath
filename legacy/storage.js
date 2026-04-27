// ===== CertPath Storage Layer =====
// All data lives in localStorage under these keys:
//   certpath_certs       — array of cert objects
//   certpath_topics      — array of topic objects
//   certpath_milestones  — array of milestone objects

const KEYS = {
  certs: 'certpath_certs',
  topics: 'certpath_topics',
  milestones: 'certpath_milestones',
};

// ---- Utilities ----
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function now() {
  return new Date().toISOString();
}
function today() {
  return new Date().toISOString().slice(0, 10);
}

// ---- Raw load/save ----
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}
function save(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

// ========== CERTIFICATIONS ==========
const Certs = {
  getAll() { return load(KEYS.certs); },
  getById(id) { return this.getAll().find(c => c.id === id) || null; },

  add({ name, provider, examDate, status, notes, color }) {
    const all = this.getAll();
    const cert = {
      id: uid(),
      name: name.trim(),
      provider: (provider || '').trim(),
      examDate: examDate || '',
      status: status || 'not_started',
      notes: (notes || '').trim(),
      color: color || randomColor(),
      createdAt: now(),
      updatedAt: now(),
    };
    all.push(cert);
    save(KEYS.certs, all);
    return cert;
  },

  update(id, fields) {
    const all = this.getAll();
    const idx = all.findIndex(c => c.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...fields, updatedAt: now() };
    save(KEYS.certs, all);
    return all[idx];
  },

  delete(id) {
    save(KEYS.certs, this.getAll().filter(c => c.id !== id));
    // cascade delete topics + milestones
    Topics.deleteByCert(id);
    Milestones.deleteByCert(id);
  },

  getStats(id) {
    const topics = Topics.getByCert(id);
    const milestones = Milestones.getByCert(id);
    const done = topics.filter(t => t.done).length;
    const total = topics.length;
    return {
      topicTotal: total,
      topicDone: done,
      topicPercent: total ? Math.round((done / total) * 100) : 0,
      milestoneTotal: milestones.length,
      milestoneDone: milestones.filter(m => m.done).length,
    };
  },
};

// ========== TOPICS ==========
const Topics = {
  getAll() { return load(KEYS.topics); },
  getByCert(certId) { return this.getAll().filter(t => t.certId === certId); },
  getById(id) { return this.getAll().find(t => t.id === id) || null; },

  add({ certId, name, notes, difficulty }) {
    const all = this.getAll();
    const topic = {
      id: uid(),
      certId,
      name: name.trim(),
      notes: (notes || '').trim(),
      difficulty: difficulty || 'medium',
      done: false,
      completedAt: null,
      createdAt: now(),
    };
    all.push(topic);
    save(KEYS.topics, all);
    return topic;
  },

  toggle(id) {
    const all = this.getAll();
    const t = all.find(t => t.id === id);
    if (!t) return null;
    t.done = !t.done;
    t.completedAt = t.done ? now() : null;
    save(KEYS.topics, all);
    return t;
  },

  update(id, fields) {
    const all = this.getAll();
    const idx = all.findIndex(t => t.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...fields };
    save(KEYS.topics, all);
    return all[idx];
  },

  delete(id) {
    save(KEYS.topics, this.getAll().filter(t => t.id !== id));
  },

  deleteByCert(certId) {
    save(KEYS.topics, this.getAll().filter(t => t.certId !== certId));
  },
};

// ========== MILESTONES ==========
const Milestones = {
  getAll() { return load(KEYS.milestones); },
  getByCert(certId) { return this.getAll().filter(m => m.certId === certId); },
  getById(id) { return this.getAll().find(m => m.id === id) || null; },

  add({ certId, title, targetDate, notes }) {
    const all = this.getAll();
    const ms = {
      id: uid(),
      certId,
      title: title.trim(),
      targetDate: targetDate || '',
      notes: (notes || '').trim(),
      done: false,
      completedAt: null,
      createdAt: now(),
    };
    all.push(ms);
    save(KEYS.milestones, all);
    return ms;
  },

  toggle(id) {
    const all = this.getAll();
    const m = all.find(m => m.id === id);
    if (!m) return null;
    m.done = !m.done;
    m.completedAt = m.done ? now() : null;
    save(KEYS.milestones, all);
    return m;
  },

  update(id, fields) {
    const all = this.getAll();
    const idx = all.findIndex(m => m.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...fields };
    save(KEYS.milestones, all);
    return all[idx];
  },

  delete(id) {
    save(KEYS.milestones, this.getAll().filter(m => m.id !== id));
  },

  deleteByCert(certId) {
    save(KEYS.milestones, this.getAll().filter(m => m.certId !== certId));
  },

  getUpcoming(limit = 5) {
    const td = today();
    return this.getAll()
      .filter(m => !m.done && m.targetDate >= td)
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
      .slice(0, limit);
  },
};

// ========== HELPERS ==========
const COLORS = [
  { bg: 'rgba(124,106,247,0.15)', text: '#a099ff', border: 'rgba(124,106,247,0.3)' },
  { bg: 'rgba(34,201,122,0.12)', text: '#22c97a', border: 'rgba(34,201,122,0.25)' },
  { bg: 'rgba(240,168,50,0.12)', text: '#f0a832', border: 'rgba(240,168,50,0.25)' },
  { bg: 'rgba(77,166,255,0.12)', text: '#4da6ff', border: 'rgba(77,166,255,0.25)' },
  { bg: 'rgba(45,212,191,0.12)', text: '#2dd4bf', border: 'rgba(45,212,191,0.25)' },
  { bg: 'rgba(240,86,86,0.12)', text: '#f05656', border: 'rgba(240,86,86,0.25)' },
];
let colorIdx = 0;
function randomColor() {
  const c = COLORS[colorIdx % COLORS.length];
  colorIdx++;
  return c;
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date(today());
  return Math.ceil(diff / 86400000);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function timeAgo(isoStr) {
  if (!isoStr) return '';
  const diff = Date.now() - new Date(isoStr);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return formatDate(isoStr.slice(0, 10));
}

function statusBadge(status) {
  const map = {
    not_started: ['badge-gray', 'Not started'],
    in_progress: ['badge-blue', 'In progress'],
    completed: ['badge-green', 'Completed'],
    on_hold: ['badge-amber', 'On hold'],
  };
  const [cls, label] = map[status] || map.not_started;
  return `<span class="badge ${cls}">${label}</span>`;
}

function difficultyBadge(d) {
  const map = {
    easy: 'badge-green',
    medium: 'badge-amber',
    hard: 'badge-red',
  };
  return `<span class="badge ${map[d] || 'badge-gray'}">${d || 'medium'}</span>`;
}

function getCertById(id) { return Certs.getById(id); }

// ========== TOAST ==========
function showToast(msg, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.innerHTML = `<span>${icons[type] || '•'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; toast.style.transition = '0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ========== CONFIRM ==========
function showConfirm(msg, onConfirm) {
  let overlay = document.getElementById('globalConfirm');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'globalConfirm';
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = `
      <div class="confirm-box">
        <div class="confirm-title">Confirm</div>
        <div class="confirm-msg" id="confirmMsg"></div>
        <div class="confirm-actions">
          <button class="btn btn-ghost btn-sm" id="confirmCancel">Cancel</button>
          <button class="btn btn-danger btn-sm" id="confirmOk">Delete</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    document.getElementById('confirmCancel').onclick = () => overlay.classList.remove('open');
  }
  document.getElementById('confirmMsg').textContent = msg;
  overlay.classList.add('open');
  document.getElementById('confirmOk').onclick = () => {
    overlay.classList.remove('open');
    onConfirm();
  };
}

// ========== SEED DATA ==========
function seedIfEmpty() {
  if (Certs.getAll().length > 0) return;
  const c1 = Certs.add({ name: 'AWS Solutions Architect', provider: 'Amazon', examDate: '2026-07-15', status: 'in_progress', notes: 'Associate level, focus on architecture best practices.', color: COLORS[0] });
  const c2 = Certs.add({ name: 'PMP Certification', provider: 'PMI', examDate: '2026-08-30', status: 'in_progress', notes: 'Project Management Professional — 35 contact hours required.', color: COLORS[2] });
  const c3 = Certs.add({ name: 'Google Data Analytics', provider: 'Google', examDate: '', status: 'not_started', notes: '', color: COLORS[1] });

  ['IAM & Security', 'EC2 & Compute', 'S3 & Storage', 'VPC & Networking', 'Lambda & Serverless', 'RDS & Databases'].forEach((n, i) => {
    const t = Topics.add({ certId: c1.id, name: n, difficulty: ['medium','easy','medium','hard','hard','medium'][i] });
    if (i < 2) Topics.toggle(t.id);
  });
  ['Project Initiation', 'Planning Processes', 'Risk Management', 'Stakeholder Management'].forEach((n, i) => {
    const t = Topics.add({ certId: c2.id, name: n, difficulty: ['easy','medium','hard','medium'][i] });
    if (i < 2) Topics.toggle(t.id);
  });
  ['Foundations of Data', 'SQL for Analytics', 'Data Visualization'].forEach(n => {
    Topics.add({ certId: c3.id, name: n, difficulty: 'medium' });
  });

  const ms1 = Milestones.add({ certId: c1.id, title: 'Complete AWS Basics module', targetDate: '2026-03-10', notes: '' });
  Milestones.toggle(ms1.id);
  const ms2 = Milestones.add({ certId: c1.id, title: 'Practice exam 1 — target 72%', targetDate: '2026-04-01', notes: '' });
  Milestones.toggle(ms2.id);
  Milestones.add({ certId: c1.id, title: 'Practice exam 2 — target 80%', targetDate: '2026-06-15', notes: '' });
  Milestones.add({ certId: c1.id, title: 'Final review + exam booking', targetDate: '2026-07-10', notes: '' });
  const ms3 = Milestones.add({ certId: c2.id, title: 'PMBOK chapters 1–5', targetDate: '2026-02-15', notes: '' });
  Milestones.toggle(ms3.id);
  Milestones.add({ certId: c2.id, title: 'Mock exam attempt 1', targetDate: '2026-06-01', notes: '' });
}

// ========== NAV HAMBURGER ==========
document.addEventListener('DOMContentLoaded', () => {
  seedIfEmpty();
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (ham && menu) {
    ham.addEventListener('click', () => menu.classList.toggle('open'));
    document.addEventListener('click', e => {
      if (!ham.contains(e.target) && !menu.contains(e.target)) menu.classList.remove('open');
    });
  }
});