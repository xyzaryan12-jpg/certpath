import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const COLORS = [
  { bg: 'rgba(124,106,247,0.15)', text: '#a099ff', border: 'rgba(124,106,247,0.3)' },
  { bg: 'rgba(34,201,122,0.12)', text: '#22c97a', border: 'rgba(34,201,122,0.25)' },
  { bg: 'rgba(240,168,50,0.12)', text: '#f0a832', border: 'rgba(240,168,50,0.25)' },
  { bg: 'rgba(77,166,255,0.12)', text: '#4da6ff', border: 'rgba(77,166,255,0.25)' },
  { bg: 'rgba(45,212,191,0.12)', text: '#2dd4bf', border: 'rgba(45,212,191,0.25)' },
  { bg: 'rgba(240,86,86,0.12)', text: '#f05656', border: 'rgba(240,86,86,0.25)' },
];

export default function Certifications() {
  const [certs, setCerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { api } = useAuth();

  useEffect(() => { fetchCerts(); }, []);

  const fetchCerts = async () => {
    const res = await api.get('/certifications');
    setCerts(res.data);
  };

  const filtered = filter === 'all' ? certs : certs.filter(c => c.status === filter);

  const saveCert = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd);
    data.color = COLORS[parseInt(data.color) || 0];
    if (editing) await api.patch(`/certifications/${editing}`, data);
    else await api.post('/certifications', data);
    setModalOpen(false); setEditing(null); fetchCerts();
  };

  const deleteCert = async (id) => {
    if (!confirm('Delete this certification?')) return;
    await api.delete(`/certifications/${id}`);
    fetchCerts();
  };

  return (
    <main className="main-content">
      <div className="page-hero">
        <div className="hero-text"><h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700 }}>Certifications</h1><p style={{ color: 'var(--text2)', fontSize: '14px' }}>Manage all certifications</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Certification</button>
      </div>
      <div className="filter-bar">
        {['all','in_progress','not_started','completed','on_hold'].map(f => (
          <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f.replace('_', ' ')}</button>
        ))}
      </div>
      <div className="cert-cards">{filtered.map(c => <CertCard key={c._id} cert={c} onEdit={() => { setEditing(c._id); setModalOpen(true); }} onDelete={() => deleteCert(c._id)} />)}</div>

      {modalOpen && (
        <div className="modal-overlay open" onClick={e => { if (e.target.classList.contains('modal-overlay')) setModalOpen(false); }}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">{editing ? 'Edit' : 'Add'} Certification</div><button className="modal-close" onClick={() => setModalOpen(false)}>&#10005;</button></div>
            <form onSubmit={saveCert}>
              <div className="form-grid">
                <div className="form-group full"><label className="form-label">Name *</label><input name="name" className="form-input" defaultValue={editing ? certs.find(c => c._id === editing)?.name : ''} required /></div>
                <div className="form-group"><label className="form-label">Provider</label><input name="provider" className="form-input" defaultValue={editing ? certs.find(c => c._id === editing)?.provider : ''} /></div>
                <div className="form-group"><label className="form-label">Status</label><select name="status" className="form-input" defaultValue={editing ? certs.find(c => c._id === editing)?.status : 'not_started'}><option value="not_started">Not Started</option><option value="in_progress">In Progress</option><option value="completed">Completed</option><option value="on_hold">On Hold</option></select></div>
                <div className="form-group"><label className="form-label">Exam Date</label><input name="examDate" type="date" className="form-input" defaultValue={editing ? certs.find(c => c._id === editing)?.examDate?.slice(0,10) : ''} /></div>
                <div className="form-group"><label className="form-label">Color</label><select name="color" className="form-input" defaultValue="0"><option value="0">Purple</option><option value="1">Green</option><option value="2">Amber</option><option value="3">Blue</option><option value="4">Teal</option><option value="5">Red</option></select></div>
                <div className="form-group full"><label className="form-label">Notes</label><textarea name="notes" className="form-input" defaultValue={editing ? certs.find(c => c._id === editing)?.notes : ''}></textarea></div>
              </div>
              <div className="form-actions"><button type="submit" className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button></div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function CertCard({ cert, onEdit, onDelete }) {
  const color = cert.color || COLORS[0];
  const initials = cert.name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const days = cert.examDate ? Math.ceil((new Date(cert.examDate) - new Date()) / 86400000) : null;
  let daysBadge = '';
  if (days !== null) {
    if (days > 0) daysBadge = <span className="badge badge-amber">&#9201; {days}d left</span>;
    else if (days === 0) daysBadge = <span className="badge badge-red">Exam today!</span>;
    else daysBadge = <span className="badge badge-gray">Exam passed</span>;
  }
  const map = { not_started: ['badge-gray','Not started'], in_progress: ['badge-blue','In progress'], completed: ['badge-green','Completed'], on_hold: ['badge-amber','On hold'] };
  const [cls, label] = map[cert.status] || map.not_started;
  return (
    <div className="cert-card">
      <div className="cert-card-top">
        <div className="cert-avatar" style={{ background: color.bg, color: color.text, border: `1px solid ${color.border || 'rgba(124,106,247,0.3)'}` }}>{initials}</div>
        <div className="cert-info">
          <div className="cert-name">{cert.name}</div>
          <div className="cert-provider">{cert.provider || 'No provider'}</div>
          <div className="cert-badges"><span className={`badge ${cls}`}>{label}</span> {daysBadge}</div>
        </div>
      </div>
      <div className="cert-footer">
        <span className="cert-footer-text">{cert.examDate ? new Date(cert.examDate).toLocaleDateString() : 'No exam date'}</span>
        <div className="cert-actions-row" style={{ display: 'flex', gap: '6px' }}>
          <button className="btn-icon" onClick={onEdit}>&#9998;</button>
          <button className="btn-icon" onClick={onDelete}>&#10005;</button>
        </div>
      </div>
    </div>
  );
}

