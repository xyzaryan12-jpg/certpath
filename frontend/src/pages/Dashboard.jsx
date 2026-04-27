import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [data, setData] = useState({ certs: [], topics: [], milestones: [] });
  const [loading, setLoading] = useState(true);
  const { api } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, tRes, mRes] = await Promise.all([
        api.get('/certifications'),
        api.get('/topics'),
        api.get('/milestones'),
      ]);
      setData({ certs: cRes.data, topics: tRes.data, milestones: mRes.data });
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const stats = {
    total: data.certs.length,
    inProgress: data.certs.filter(c => c.status === 'in_progress').length,
    completed: data.certs.filter(c => c.status === 'completed').length,
    topicsDone: data.topics.filter(t => t.done).length,
    msDone: data.milestones.filter(m => m.done).length,
  };

  const activeCerts = data.certs.filter(c => c.status === 'in_progress' || c.status === 'not_started').slice(0, 6);
  const upcomingMs = data.milestones
    .filter(m => !m.done && m.targetDate && new Date(m.targetDate) >= new Date())
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    .slice(0, 5);
  const recentTopics = data.topics
    .filter(t => t.done && t.completedAt)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 8);

  if (loading) return <div style={{ color: 'var(--text2)', textAlign: 'center', padding: '4rem' }}>Loading...</div>;

  return (
    <main className="main-content">
      <div className="page-hero">
        <div className="hero-text">
          <h1 className="hero-title">Your learning <em>journey</em></h1>
          <p className="hero-sub">Track every certification, milestone, and topic in one place.</p>
        </div>
        <Link to="/certifications" className="btn-hero">+ Add Certification</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card purple"><div className="stat-num">{stats.total}</div><div className="stat-label">Total Certifications</div><div className="stat-icon">&#9670;</div></div>
        <div className="stat-card blue"><div className="stat-num">{stats.inProgress}</div><div className="stat-label">In Progress</div><div className="stat-icon">&#8635;</div></div>
        <div className="stat-card green"><div className="stat-num">{stats.completed}</div><div className="stat-label">Completed</div><div className="stat-icon">&#10003;</div></div>
        <div className="stat-card amber"><div className="stat-num">{stats.topicsDone}</div><div className="stat-label">Topics Done</div><div className="stat-icon">&#9673;</div></div>
        <div className="stat-card teal"><div className="stat-num">{stats.msDone}</div><div className="stat-label">Milestones Hit</div><div className="stat-icon">&#9873;</div></div>
      </div>

      <section className="section-block">
        <div className="section-header"><h2 className="section-title">Active preparations</h2><Link to="/certifications" className="link-more">View all &rarr;</Link></div>
        <div className="cert-cards">{activeCerts.map(c => <CertCard key={c._id} cert={c} topics={data.topics.filter(t => t.certId === c._id || t.certId?._id === c._id)} milestones={data.milestones.filter(m => m.certId === c._id || m.certId?._id === c._id)} />)}</div>
      </section>

      <section className="section-block">
        <div className="section-header"><h2 className="section-title">Upcoming milestones</h2><Link to="/milestones" className="link-more">View all &rarr;</Link></div>
        <div className="milestone-list">{upcomingMs.map(m => <MsItem key={m._id} m={m} cert={data.certs.find(c => c._id === (m.certId?._id || m.certId))} />)}</div>
      </section>

      <section className="section-block">
        <div className="section-header"><h2 className="section-title">Recently completed topics</h2><Link to="/topics" className="link-more">View all &rarr;</Link></div>
        <div className="activity-list">{recentTopics.map(t => <TopicItem key={t._id} t={t} cert={data.certs.find(c => c._id === (t.certId?._id || t.certId))} />)}</div>
      </section>
    </main>
  );
}

function CertCard({ cert, topics, milestones }) {
  const done = topics.filter(t => t.done).length;
  const total = topics.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const msDone = milestones.filter(m => m.done).length;
  const days = cert.examDate ? Math.ceil((new Date(cert.examDate) - new Date()) / 86400000) : null;
  let daysBadge = '';
  if (days !== null) {
    if (days > 0) daysBadge = <span className="badge badge-amber">&#9201; {days}d left</span>;
    else if (days === 0) daysBadge = <span className="badge badge-red">Exam today!</span>;
    else daysBadge = <span className="badge badge-gray">Exam passed</span>;
  }
  const color = cert.color || { bg: 'rgba(124,106,247,0.15)', text: '#a099ff' };
  const initials = cert.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return (
    <div className="cert-card" onClick={() => location.href = `/certifications?id=${cert._id}`}>
      <div className="cert-card-top">
        <div className="cert-avatar" style={{ background: color.bg, color: color.text, border: `1px solid ${color.border || 'rgba(124,106,247,0.3)'}` }}>{initials}</div>
        <div className="cert-info">
          <div className="cert-name">{cert.name}</div>
          <div className="cert-provider">{cert.provider || 'No provider'}</div>
          <div className="cert-badges"><StatusBadge status={cert.status} /> {daysBadge}</div>
        </div>
      </div>
      <div className="cert-progress-wrap">
        <div className="cert-progress-label"><span>Topics progress</span><span>{done}/{total}</span></div>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%`, background: color.text }}></div></div>
      </div>
      <div className="cert-footer">
        <span className="cert-footer-text">{milestones.length} milestones &middot; {msDone} done</span>
        <span style={{ fontSize: '12px', color: 'var(--accent2)' }}>View &rarr;</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = { not_started: ['badge-gray', 'Not started'], in_progress: ['badge-blue', 'In progress'], completed: ['badge-green', 'Completed'], on_hold: ['badge-amber', 'On hold'] };
  const [cls, label] = map[status] || map.not_started;
  return <span className={`badge ${cls}`}>{label}</span>;
}

function MsItem({ m, cert }) {
  const days = m.targetDate ? Math.ceil((new Date(m.targetDate) - new Date()) / 86400000) : null;
  return (
    <div className="milestone-item">
      <div className="ms-dot pending"></div>
      <div className="ms-body">
        <div className="ms-title">{m.title}</div>
        <div className="ms-meta">
          <span>{cert?.name || 'Unknown'}</span>
          <span>{m.targetDate ? new Date(m.targetDate).toLocaleDateString() : ''}</span>
          {days !== null && days >= 0 ? <span style={{ color: 'var(--amber)' }}>{days}d away</span> : null}
        </div>
      </div>
    </div>
  );
}

function TopicItem({ t, cert }) {
  const ago = t.completedAt ? timeAgo(t.completedAt) : '';
  return (
    <div className="activity-item">
      <div className="activity-dot"></div>
      <div className="activity-text">{t.name}</div>
      <div className="activity-cert">{cert?.name || ''}</div>
      <div className="activity-time">{ago}</div>
    </div>
  );
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}
