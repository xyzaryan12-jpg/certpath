import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Milestones() {
  const [milestones, setMilestones] = useState([]);
  const [certs, setCerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [certFilter, setCertFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { api } = useAuth();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [mRes, cRes] = await Promise.all([
      api.get('/milestones'),
      api.get('/certifications'),
    ]);
    setMilestones(mRes.data); setCerts(cRes.data);
  };

  let filtered = milestones;
  if (certFilter !== 'all') filtered = filtered.filter(m => (m.certId?._id || m.certId) === certFilter);
  const td = new Date().toISOString().slice(0,10);
  if (filter === 'done') filtered = filtered.filter(m => m.done);
  else if (filter === 'pending') filtered = filtered.filter(m => !m.done);
  else if (filter === 'upcoming') filtered = filtered.filter(m => !m.done && m.targetDate && m.targetDate >= td && Math.ceil((new Date(m.targetDate)-new Date())/86400000) <= 7);
  else if (filter === 'overdue') filtered = filtered.filter(m => !m.done && m.targetDate && m.targetDate < td);

  filtered.sort((a,b) => { if (a.done !== b.done) return a.done ? 1 : -1; if (!a.done && a.targetDate && b.targetDate) return a.targetDate.localeCompare(b.targetDate); return 0; });

  const stats = {
    all: milestones.length, done: milestones.filter(m => m.done).length,
    upcoming: milestones.filter(m => !m.done && m.targetDate && m.targetDate >= td && Math.ceil((new Date(m.targetDate)-new Date())/86400000) <= 7).length,
    overdue: milestones.filter(m => !m.done && m.targetDate && m.targetDate < td).length
  };

  const saveMs = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd);
    if (editing) await api.patch(`/milestones/${editing}`, data);
    else await api.post('/milestones', data);
    setModalOpen(false); setEditing(null); fetchData();
  };

  const toggleMs = async (id, done) => {
    await api.patch(`/milestones/${id}`, { done: !done });
    fetchData();
  };

  const deleteMs = async (id) => {
    if (!confirm('Delete?')) return;
    await api.delete(`/milestones/${id}`);
    fetchData();
  };

  return (
    <main className="main-content">
      <div className="page-hero">
        <div><h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700 }}>Milestones</h1><p style={{ color: 'var(--text2)', fontSize: '14px' }}>Track key milestones</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Milestone</button>
      </div>
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card purple"><div className="stat-num">{stats.all}</div><div className="stat-label">Total</div></div>
        <div className="stat-card green"><div className="stat-num">{stats.done}</div><div className="stat-label">Completed</div></div>
        <div className="stat-card amber"><div className="stat-num">{stats.upcoming}</div><div className="stat-label">Due in 7d</div></div>
        <div className="stat-card red"><div className="stat-num">{stats.overdue}</div><div className="stat-label">Overdue</div></div>
      </div>
      <div className="filter-bar">
        {['all','done','pending','upcoming','overdue'].map(f => (
          <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
        <select className="form-input" style={{ width: 'auto', marginLeft: 'auto' }} value={certFilter} onChange={e => setCertFilter(e.target.value)}>
          <option value="all">All Certs</option>
          {certs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>
      <div className="milestone-list">{filtered.map(m => {
        const c = certs.find(x => x._id === (m.certId?._id || m.certId));
        const days = m.targetDate ? Math.ceil((new Date(m.targetDate) - new Date()) / 86400000) : null;
        let urgency = '';
        if (!m.done && m.targetDate) {
          if (days < 0) urgency = <span style={{ color: 'var(--red)', fontWeight: 500 }}>Overdue by {Math.abs(days)}d</span>;
          else if (days === 0) urgency = <span style={{ color: 'var(--red)' }}>Due today!</span>;
          else if (days <= 3) urgency = <span style={{ color: 'var(--red)' }}>{days}d left</span>;
          else if (days <= 7) urgency = <span style={{ color: 'var(--amber)' }}>{days}d left</span>;
          else urgency = <span style={{ color: 'var(--text3)' }}>{days}d away</span>;
        }
        return (
          <div key={m._id} className="milestone-item">
            <div className={`ms-dot ${m.done ? 'done' : 'pending'}`}></div>
            <div className="ms-body">
              <div className={`ms-title ${m.done ? 'done-text' : ''}`}>{m.title}</div>
              <div className="ms-meta">
                {m.targetDate ? <span>{new Date(m.targetDate).toLocaleDateString()}</span> : null}
                {urgency}
                {m.done ? <span style={{ color: 'var(--green)' }}>&#10003; Done</span> : null}
                {m.notes ? <span style={{ color: 'var(--text3)' }}>{m.notes}</span> : null}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <input type="checkbox" className="topic-check" checked={m.done} onChange={() => toggleMs(m._id, m.done)} />
              <button className="btn-icon" onClick={() => { setEditing(m._id); setModalOpen(true); }}>&#9998;</button>
              <button className="btn-icon" onClick={() => deleteMs(m._id)}>&#10005;</button>
            </div>
          </div>
        );
      })}</div>

      {modalOpen && (
        <div className="modal-overlay open" onClick={e => { if (e.target.classList.contains('modal-overlay')) setModalOpen(false); }}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">{editing ? 'Edit' : 'Add'} Milestone</div><button className="modal-close" onClick={() => setModalOpen(false)}>&#10005;</button></div>
            <form onSubmit={saveMs}>
              <div className="form-grid cols-1">
                <div className="form-group"><label className="form-label">Title *</label><input name="title" className="form-input" defaultValue={editing ? milestones.find(m => m._id === editing)?.title : ''} required /></div>
                <div className="form-group"><label className="form-label">Certification *</label><select name="certId" className="form-input" defaultValue={editing ? (milestones.find(m => m._id === editing)?.certId?._id || milestones.find(m => m._id === editing)?.certId) : ''} required>{certs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Target Date</label><input name="targetDate" type="date" className="form-input" defaultValue={editing ? milestones.find(m => m._id === editing)?.targetDate?.slice(0,10) : ''} /></div>
                <div className="form-group"><label className="form-label">Notes</label><textarea name="notes" className="form-input" defaultValue={editing ? milestones.find(m => m._id === editing)?.notes : ''}></textarea></div>
              </div>
              <div className="form-actions"><button type="submit" className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

