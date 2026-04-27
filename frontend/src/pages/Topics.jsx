import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [certs, setCerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [certFilter, setCertFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { api } = useAuth();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [tRes, cRes] = await Promise.all([
      api.get('/topics'),
      api.get('/certifications'),
    ]);
    setTopics(tRes.data); setCerts(cRes.data);
  };

  let filtered = topics;
  if (certFilter !== 'all') filtered = filtered.filter(t => (t.certId?._id || t.certId) === certFilter);
  if (filter === 'done') filtered = filtered.filter(t => t.done);
  else if (filter === 'pending') filtered = filtered.filter(t => !t.done);
  else if (['easy','medium','hard'].includes(filter)) filtered = filtered.filter(t => t.difficulty === filter);
  if (search) filtered = filtered.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    all: topics.length, done: topics.filter(t => t.done).length,
    remaining: topics.filter(t => !t.done).length, hard: topics.filter(t => t.difficulty === 'hard' && !t.done).length
  };

  const saveTopic = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd);
    if (editing) await api.patch(`/topics/${editing}`, data);
    else await api.post('/topics', data);
    setModalOpen(false); setEditing(null); fetchData();
  };

  const toggleTopic = async (id, done) => {
    await api.patch(`/topics/${id}`, { done: !done });
    fetchData();
  };

  const deleteTopic = async (id) => {
    if (!confirm('Delete?')) return;
    await api.delete(`/topics/${id}`);
    fetchData();
  };

  return (
    <main className="main-content">
      <div className="page-hero">
        <div><h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700 }}>Topics</h1><p style={{ color: 'var(--text2)', fontSize: '14px' }}>Track study topics</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Topic</button>
      </div>
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card purple"><div className="stat-num">{stats.all}</div><div className="stat-label">Total</div></div>
        <div className="stat-card green"><div className="stat-num">{stats.done}</div><div className="stat-label">Completed</div></div>
        <div className="stat-card blue"><div className="stat-num">{stats.remaining}</div><div className="stat-label">Remaining</div></div>
        <div className="stat-card red"><div className="stat-num">{stats.hard}</div><div className="stat-label">Hard Remaining</div></div>
      </div>
      <div className="filter-bar">
        {['all','done','pending','easy','medium','hard'].map(f => (
          <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
        <select className="form-input" style={{ width: 'auto', marginLeft: 'auto' }} value={certFilter} onChange={e => setCertFilter(e.target.value)}>
          <option value="all">All Certs</option>
          {certs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input className="form-input" style={{ width: '200px' }} placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="topic-grid">{filtered.map(t => (
        <div key={t._id} className="topic-item">
          <input type="checkbox" className="topic-check" checked={t.done} onChange={() => toggleTopic(t._id, t.done)} />
          <div className="topic-body" style={{ flex: 1 }}>
            <div className={`topic-name ${t.done ? 'completed' : ''}`}>{t.name}</div>
            <div className="topic-meta">{diffBadge(t.difficulty)} {certBadge(t.certId, certs)}</div>
            {t.notes ? <div style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '6px' }}>{t.notes}</div> : null}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <button className="btn-icon" onClick={() => { setEditing(t._id); setModalOpen(true); }}>&#9998;</button>
            <button className="btn-icon" onClick={() => deleteTopic(t._id)}>&#10005;</button>
          </div>
        </div>
      ))}</div>

      {modalOpen && (
        <div className="modal-overlay open" onClick={e => { if (e.target.classList.contains('modal-overlay')) setModalOpen(false); }}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">{editing ? 'Edit' : 'Add'} Topic</div><button className="modal-close" onClick={() => setModalOpen(false)}>&#10005;</button></div>
            <form onSubmit={saveTopic}>
              <div className="form-grid cols-1">
                <div className="form-group"><label className="form-label">Name *</label><input name="name" className="form-input" defaultValue={editing ? topics.find(t => t._id === editing)?.name : ''} required /></div>
                <div className="form-group"><label className="form-label">Certification *</label><select name="certId" className="form-input" defaultValue={editing ? (topics.find(t => t._id === editing)?.certId?._id || topics.find(t => t._id === editing)?.certId) : ''} required>{certs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Difficulty</label><select name="difficulty" className="form-input" defaultValue={editing ? topics.find(t => t._id === editing)?.difficulty : 'medium'}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
                <div className="form-group"><label className="form-label">Notes</label><textarea name="notes" className="form-input" defaultValue={editing ? topics.find(t => t._id === editing)?.notes : ''}></textarea></div>
              </div>
              <div className="form-actions"><button type="submit" className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function diffBadge(d) {
  const map = { easy: 'badge-green', medium: 'badge-amber', hard: 'badge-red' };
  return <span className={`badge ${map[d] || 'badge-gray'}`}>{d || 'medium'}</span>;
}

function certBadge(certId, certs) {
  const c = certs.find(x => x._id === (certId?._id || certId));
  if (!c) return null;
  const col = c.color || { bg: 'rgba(124,106,247,0.15)', text: '#a099ff' };
  return <span className="badge" style={{ background: col.bg, color: col.text }}>{c.name}</span>;
}

